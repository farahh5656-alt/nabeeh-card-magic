import { createServerFn } from "@tanstack/react-start";
import { generateResponse, GatewayError } from "@lovable.dev/ai-gateway";
import { type ScanResult } from "./budget";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const schema = {
  type: "object",
  additionalProperties: false,
  required: ["identified","productName","category","price","priceSource","verdict","budgetImpact","goalImpact","recommendation"],
  properties: {
    identified: { type: "boolean" },
    productName: { type: "string" },
    category: { type: "string", enum: ["need", "luxury"] },
    price: { type: ["number", "null"] },
    priceSource: { type: "string", enum: ["label", "estimate", "none"] },
    verdict: { type: "string", enum: ["affordable", "affects_goals", "over_budget", "unknown"] },
    budgetImpact: { type: "string" },
    goalImpact: { type: "string" },
    recommendation: { type: "string" },
  },
} as const;

export const analyzeProduct = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { image: string; manualPrice?: number }) => {
    if (typeof d?.image !== "string" || !d.image.startsWith("data:image/")) throw new Error("صورة غير صالحة");
    if (d.image.length > 6_000_000) throw new Error("الصورة كبيرة جداً");
    return d;
  })
  .handler(async ({ data, context }): Promise<{ ok: true; result: ScanResult } | { ok: false; error: string }> => {
    const sb = context.supabase;
    const [{ data: prof }, { data: goals }, { data: decs }] = await Promise.all([
      sb.from("financial_profiles").select("first_name, last_name, current_balance").eq("user_id", context.userId).maybeSingle(),
      sb.from("savings_goals").select("id, title, target").eq("user_id", context.userId),
      sb.from("savings_decisions").select("goal_id, amount").eq("user_id", context.userId),
    ]);
    const firstName = prof?.first_name?.trim() || "";
    const userData = {
      الاسم: firstName || "غير مسجّل",
      الرصيد_البنكي: prof?.current_balance == null ? "غير مسجّل" : Number(prof.current_balance),
      الأهداف: (goals ?? []).map((g) => {
        const saved = (decs ?? []).filter((d) => d.goal_id === g.id).reduce((a, d) => a + Number(d.amount), 0);
        return { الهدف: g.title, المستهدف: Number(g.target), المدّخر: saved };
      }),
      مجموع_القرارات_الادخارية: (decs ?? []).reduce((a, d) => a + Number(d.amount), 0),
      ملاحظة: "الدخل الشهري والميزانية والمصاريف غير مسجّلة؛ لا تخترعها.",
    };
    const prompt = `أنت "نَبيه"، مساعد مالي سعودي ودود تتكلم باللهجة السعودية.
حلّل صورة المنتج: تعرّف على اسم المنتج بدقة. السعر بالريال السعودي:
- إذا ظاهر على الملصق/البطاقة في الصورة استخدمه (priceSource=label).
${data.manualPrice ? `- المستخدم أدخل السعر يدوياً: ${data.manualPrice} ريال، استخدمه (priceSource=label).` : "- وإلا قدّر سعراً تقريبياً فقط إذا كنت واثقاً من المنتج في السوق السعودي (priceSource=estimate)، وإلا price=null و priceSource=none و verdict=unknown."}
إذا لم تتعرف على منتج: identified=false.
بيانات المستخدم الحقيقية: ${JSON.stringify(userData)}
${firstName ? `خاطب المستخدم باسمه "${firstName}" (مثلاً: يا ${firstName}) ولا تستخدم أي اسم آخر.` : "لا تستخدم أي اسم للمستخدم."}
قيّم بناءً على الرصيد والأهداف المتوفرة فقط (إذا البيانات ناقصة قل ذلك): affordable (مناسب)، affects_goals (قد يؤخر أهداف الادخار)، over_budget (يتجاوز الميزانية).
اكتب budgetImpact و goalImpact و recommendation بجمل قصيرة بالعربية واللهجة السعودية مع أرقام واضحة.`;
    try {
      const res = await generateResponse({
        model: "openai/gpt-6.1-terra",
        input: [{ role: "user", content: [
          { type: "input_text", text: prompt },
          { type: "input_image", image_url: data.image, detail: "auto" },
        ] }],
        text: { format: { type: "json_schema", name: "scan", schema, strict: true } },
      });
      let txt = "";
      for (const item of (res as any).output ?? []) {
        if (item.type === "message") for (const c of item.content ?? []) if (c.type === "output_text") txt += c.text;
      }
      return { ok: true, result: JSON.parse(txt) as ScanResult };
    } catch (e) {
      console.error("scan analyze failed", e);
      if (e instanceof GatewayError && e.httpStatus === 429) return { ok: false, error: "ضغط كبير الحين، جرّب بعد شوي." };
      if (e instanceof GatewayError && e.httpStatus === 402) return { ok: false, error: "الرصيد غير كافٍ لتشغيل التحليل." };
      return { ok: false, error: "ما قدرت أحلل الصورة، جرّب مرة ثانية." };
    }
  });
