export default {
  async fetch(request, env) {
    const corsHeaders = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization",
    };

    if (request.method === "OPTIONS") {
      return new Response(null, { headers: corsHeaders });
    }
    if (request.method !== "POST") {
      return new Response(JSON.stringify({ error: "Method not allowed" }), {
        status: 405,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    try {
      const body = await request.json();
      const text = (body.text || body.input || body.prompt || "").toString().trim();
      const mode = (body.mode || body.task || "news").toString().trim();

      if (!text) {
        return new Response(JSON.stringify({ error: "النص فارغ" }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const apiKey = env.GEMINI_API_KEY;
      if (!apiKey) {
        return new Response(JSON.stringify({ error: "مفتاح GEMINI_API_KEY غير مضاف" }), {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const prompts = {
        news: `أنت محرر إعلامي رسمي لمديرية الشهداء والمضحين. حوّل الملاحظات التالية إلى خبر رسمي متقن ومختصر باللغة العربية الفصحى:\n${text}`,
        caption: `أنت مسؤول تواصل اجتماعي لمديرية الشهداء والمضحين. اكتب 3 كابشنات جذابة ومناسبة لمنصات فيسبوك وإنستغرام مع هاشتاقات رسمية:\n${text}`,
        summary: `لخّص البيانات التالية في تقرير تنفيذي موجز ومرتب بنقاط واضحة للإدارة العليا:\n${text}`,
        proof: `دقّق النص التالي لغوياً وإملائياً ونحوياً، وأعد صياغته بشكل سليم دون تغيير المعنى:\n${text}`,
        trans: `ترجم النص التالي بدقة بين العربية والإنكليزية:\n${text}`,
        card: `استخرج بيانات بطاقة شهيد من النص التالي وأعدها بصيغة JSON فقط بدون أي نص إضافي أو علامات markdown، بهذه المفاتيح بالضبط:\n{"name":"","date":"","place":"","unit":"","quote":""}\n\nالنص:\n${text}`,
      };

      const prompt = prompts[mode] || `أنت مساعد إعلامي لمديرية الشهداء والمضحين. المهمة: ${mode}\nالنص:\n${text}`;

      const payload = {
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        generationConfig: mode === "card" ? { responseMimeType: "application/json" } : {},
      };

      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${encodeURIComponent(apiKey)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );

      const data = await res.json();
      if (!res.ok) {
        return new Response(
          JSON.stringify({ error: data.error?.message || "خطأ من Gemini API" }),
          {
            status: res.status,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          }
        );
      }

      const out = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
      return new Response(
        JSON.stringify({ ok: true, mode, result: out, text: out, output: out }),
        {
          status: 200,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    } catch (e) {
      return new Response(
        JSON.stringify({ error: e.message || "خطأ غير متوقع" }),
        {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }
  },
};
