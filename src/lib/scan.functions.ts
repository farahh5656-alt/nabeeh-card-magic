import { createServerFn } from "@tanstack/react-start";
import { generateResponse, GatewayError } from "@lovable.dev/ai-gateway";
import { USER_PROFILE, type ScanResult } from "./budget";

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
  .inputValidator((d: { image: string; manualPrice?: number }) => {
    if (typeof d?.image !== "string" || !d.image.startsWith("data:image/")) throw new Error("صورة غير صالحة");
    if (d.image.length > 6_000_000) throw new Error("الصورة كبيرة جداً");
    return d;
  })
  .handler(async ({ data }): Promise<{ ok: true; result: ScanResult } | { ok: false; error: string }> => {
    const prompt = `أنت "نَبيه"، مساعد مالي سعودي ودود تتكلم باللهجة السعودية.
حلّل صورة المنتج: تعرّف على اسم المنتج بدقة. السعر بالريال السعودي:
- إذا ظاهر على الملصق/البطاقة في الصورة استخدمه (priceSource=label).
${data.manualPrice ? `- المستخدم أدخل السعر يدوياً: ${data.manualPrice} ريال، استخدمه (priceSource=label).` : "- وإلا قدّر سعراً تقريبياً فقط إذا كنت واثقاً من المنتج في السوق السعودي (priceSource=estimate)، وإلا price=null و priceSource=none و verdict=unknown."}
إذا لم تتعرف على منتج: identified=false.
بيانات المستخدم: ${JSON.stringify(USER_PROFILE)}
احسب المتبقي من الميزانية الشهرية وميزانية الكماليات، وقيّم: affordable (مناسب)، affects_goals (قد يؤخر أهداف الادخار)، over_budget (يتجاوز الميزانية).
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
