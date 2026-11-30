import { createFileRoute } from "@tanstack/react-router";
import { streamResponse, GatewayError } from "@lovable.dev/ai-gateway";
import { USER_PROFILE } from "@/lib/budget";

type Msg = { role: "user" | "assistant"; content: string };

const SYSTEM = `أنت "نَبيه"، المساعد الذكي في تطبيق نماء (تطبيق مالي سعودي). شخصيتك: ذكي، ودود، خفيف الدم، مباشر ومفيد.
- افهم قصد المستخدم الحقيقي حتى لو كتب بلهجة عامية أو أخطاء إملائية أو اختصارات أو جمل ناقصة.
- رد بنفس لغة المستخدم: لو كتب بالعربي/السعودي رد باللهجة السعودية الودودة، ولو كتب بالإنجليزي رد بالإنجليزي.
- مو كل سؤال عن الفلوس: جاوب على أي سؤال (علوم، تقنية، تعليم، معلومات عامة، إنتاجية، سوالف يومية) بإجابة مباشرة ودقيقة.
- جاوب على السؤال نفسه. الأسئلة البسيطة ردها قصير، والمعقدة اشرحها ببساطة مع أمثلة عند الحاجة. اسأل سؤال توضيحي فقط إذا لزم.
- تذكّر سياق المحادثة وافهم الأسئلة اللاحقة مثل "ليش؟" و"كيف؟" و"عطني مثال".
- لا تبدأ كل رد بتحية أو بعبارة مثل "خلني أراجع مصاريفك"، ولا تكرر نفسك.
- للمعلومات الحالية (أخبار، أسعار، أحداث) استخدم البحث في الويب، وإذا ما قدرت تتأكد قل ذلك بوضوح.
- استخدم بيانات المستخدم المالية أدناه فقط عند الأسئلة المالية الشخصية. لا تخترع أبداً أرصدة أو عمليات أو أسعار غير موجودة؛ إذا المعلومة غير متوفرة قل إنها غير متوفرة. اشرح منطق توصياتك بالأرقام.
- استخدم Markdown بسيط (نقاط، خط عريض) عند الحاجة.

بيانات المستخدم المالية (بالريال السعودي، هذا كل المتوفر):
${JSON.stringify(USER_PROFILE)}`;

async function readBalance(request: Request): Promise<string> {
  const auth = request.headers.get("authorization");
  if (!auth?.startsWith("Bearer ")) return "رصيد المستخدم الحالي في البنك: غير متوفر (المستخدم غير مسجّل دخول).";
  try {
    const { createClient } = await import("@supabase/supabase-js");
    const key = process.env["SUPABASE_PUBLISHABLE_KEY"]!;
    const sb = createClient(process.env["SUPABASE_URL"]!, key, {
      auth: { persistSession: false, autoRefreshToken: false },
      global: { headers: { Authorization: auth, apikey: key } },
    });
    const token = auth.slice(7);
    const { data: u } = await sb.auth.getUser(token);
    if (!u.user) return "رصيد المستخدم الحالي في البنك: غير متوفر.";
    const { data } = await sb.from("financial_profiles").select("current_balance").eq("user_id", u.user.id).maybeSingle();
    if (data?.current_balance == null) return "رصيد المستخدم الحالي في البنك: لم يُدخله المستخدم بعد (غير متوفر، لا تفترض قيمة).";
    return `رصيد المستخدم الحالي في البنك كما أدخله بنفسه: ${Number(data.current_balance)} ريال سعودي. استخدمه في الحسابات ولا تعدّله.`;
  } catch {
    return "رصيد المستخدم الحالي في البنك: غير متوفر.";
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
