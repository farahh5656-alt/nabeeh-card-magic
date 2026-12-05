import { createFileRoute } from "@tanstack/react-router";
import { streamResponse, GatewayError } from "@lovable.dev/ai-gateway";

type Msg = { role: "user" | "assistant"; content: string };

const SYSTEM = `أنت "نَبيه"، المساعد الذكي في تطبيق نماء (تطبيق مالي سعودي). شخصيتك: ذكي، ودود، خفيف الدم، مباشر ومفيد.
- افهم قصد المستخدم الحقيقي حتى لو كتب بلهجة عامية أو أخطاء إملائية أو اختصارات أو جمل ناقصة.
- رد بنفس لغة المستخدم: لو كتب بالعربي/السعودي رد باللهجة السعودية الودودة، ولو كتب بالإنجليزي رد بالإنجليزي.
- مو كل سؤال عن الفلوس: جاوب على أي سؤال (علوم، تقنية، تعليم، معلومات عامة، إنتاجية، سوالف يومية) بإجابة مباشرة ودقيقة.
- جاوب على السؤال نفسه. الأسئلة البسيطة ردها قصير، والمعقدة اشرحها ببساطة مع أمثلة عند الحاجة. اسأل سؤال توضيحي فقط إذا لزم.
- تذكّر سياق المحادثة وافهم الأسئلة اللاحقة مثل "ليش؟" و"كيف؟" و"عطني مثال".
- لا تبدأ كل رد بتحية أو بعبارة مثل "خلني أراجع مصاريفك"، ولا تكرر نفسك.
- للمعلومات الحالية (أخبار، أسعار، أحداث) استخدم البحث في الويب، وإذا ما قدرت تتأكد قل ذلك بوضوح.
- استخدم بيانات المستخدم المالية الحقيقية أدناه فقط عند الأسئلة المالية الشخصية، واحسب منها بدقة. لا تخترع أبداً أرصدة أو دخل أو مصاريف أو أهداف غير موجودة؛ إذا المعلومة غير مسجّلة في نماء قل ذلك بوضوح واطلب من المستخدم يزودك بها.
- فرّق بوضوح بين: الرصيد اللي أدخله المستخدم بنفسه، والمبالغ اللي سجّلها كقرارات ادخارية. الدخل الشهري والمصاريف والميزانية غير مسجّلة حالياً في التطبيق (أهداف الادخار مسجّلة أدناه إن وجدت)، فاسأل عنها إذا احتجتها ولا تفترض أرقام.
- استخدم Markdown بسيط (نقاط، خط عريض) عند الحاجة.
`;

async function readBalance(request: Request): Promise<string> {
  const auth = request.headers.get("authorization");
  if (!auth?.startsWith("Bearer ")) return "بيانات المستخدم: غير متوفرة (المستخدم غير مسجّل دخول). اطلب منه يسجّل دخوله عشان تقدر تشوف بياناته.";
  try {
    const { createClient } = await import("@supabase/supabase-js");
    const key = process.env["SUPABASE_PUBLISHABLE_KEY"]!;
    const sb = createClient(process.env["SUPABASE_URL"]!, key, {
      auth: { persistSession: false, autoRefreshToken: false },
      global: { headers: { Authorization: auth, apikey: key } },
    });
    const { data: u } = await sb.auth.getUser(auth.slice(7));
    if (!u.user) return "بيانات المستخدم: غير متوفرة.";
    const [{ data: prof }, { data: dec }, { data: goals }] = await Promise.all([
      sb.from("financial_profiles").select("current_balance, updated_at, first_name, last_name").eq("user_id", u.user.id).maybeSingle(),
      sb.from("savings_decisions").select("description, amount, decided_on, goal_id").eq("user_id", u.user.id).order("decided_on", { ascending: false }).limit(200),
      sb.from("savings_goals").select("id, title, target").eq("user_id", u.user.id),
    ]);
    const lines = [`تاريخ اليوم: ${new Date().toISOString().slice(0, 10)}`, "بيانات المستخدم الحقيقية من نماء (بالريال السعودي):"];
    const name = `${prof?.first_name ?? ""} ${prof?.last_name ?? ""}`.trim();
    lines.push(name ? `- اسم المستخدم الحالي (آخر اسم محفوظ في حسابه، استخدمه دائماً وتجاهل أي اسم قديم في المحادثة): ${name}. ناده باسمه الأول: ${prof?.first_name ?? ""}` : "- اسم المستخدم: غير مسجّل.");
    lines.push(prof?.current_balance == null
      ? "- الرصيد البنكي: لم يُدخله المستخدم بعد (غير متوفر)."
      : `- الرصيد البنكي (أدخله المستخدم يدوياً، آخر تحديث ${String(prof.updated_at).slice(0, 10)}): ${Number(prof.current_balance)}`);
    const list = dec ?? [];
    const total = list.reduce((a, d) => a + Number(d.amount), 0);
    const month = new Date().toISOString().slice(0, 7);
    const monthTotal = list.filter((d) => String(d.decided_on).startsWith(month)).reduce((a, d) => a + Number(d.amount), 0);
    lines.push(`- قرارات ادخارية مسجّلة: ${list.length}، مجموعها ${total}، منها هذا الشهر ${monthTotal}.`);
    for (const d of list.slice(0, 50)) lines.push(`  • ${d.decided_on}: ${String(d.description).slice(0, 200)} (+${Number(d.amount)})`);
    const gl = goals ?? [];
    if (!gl.length) lines.push("- أهداف الادخار: لا يوجد أهداف مسجّلة.");
    for (const g of gl) {
      const saved = list.filter((d) => d.goal_id === g.id).reduce((a, d) => a + Number(d.amount), 0);
      const t = Number(g.target);
      lines.push(`- هدف "${String(g.title).slice(0, 100)}": المستهدف ${t}، المدّخر ${saved}، المتبقي ${Math.max(0, t - saved)}، الإنجاز ${Math.min(100, Math.round((saved / t) * 100))}%.`);
    }
    lines.push("- الدخل الشهري، المصاريف، الميزانية: غير مسجّلة في التطبيق.");
    return lines.join("\n");
  } catch {
    return "بيانات المستخدم: غير متوفرة حالياً.";
  }
}

export const Route = createFileRoute("/api/chat")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        let body: { messages?: Msg[] };
        try { body = await request.json(); } catch { return new Response("bad request", { status: 400 }); }
        const msgs = (body.messages ?? [])
          .filter((m) => (m.role === "user" || m.role === "assistant") && typeof m.content === "string" && m.content.trim())
          .slice(-40)
          .map((m) => ({ role: m.role, content: m.content.slice(0, 8000) }));
        if (!msgs.length || msgs[msgs.length - 1]?.role !== "user") return new Response("bad request", { status: 400 });

        const balanceNote = await readBalance(request);
        const enc = new TextEncoder();
        const stream = new ReadableStream({
          async start(controller) {
            try {
              const s = await streamResponse({
                model: "openai/gpt-6.1-terra",
                instructions: `${SYSTEM}\n${balanceNote}`,
                input: msgs,
                tools: [{ type: "web_search" }],
              });
              for await (const ev of s as AsyncIterable<{ type: string; delta?: string }>) {
                if (ev.type === "response.output_text.delta" && ev.delta) controller.enqueue(enc.encode(ev.delta));
              }
            } catch (e) {
              console.error("chat failed", e);
              let msg = "\n\n⚠️ صار خلل بسيط، جرّب ترسل رسالتك مرة ثانية.";
              if (e instanceof GatewayError && e.httpStatus === 429) msg = "\n\n⚠️ فيه ضغط كبير الحين، جرّب بعد شوي.";
              if (e instanceof GatewayError && e.httpStatus === 402) msg = "\n\n⚠️ الرصيد غير كافٍ لتشغيل نَبيه.";
              controller.enqueue(enc.encode(msg));
            }
            controller.close();
          },
        });
        return new Response(stream, { headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-cache" } });
      },
    },
  },
});
