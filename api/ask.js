export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  const { question } = req.body;
  if (!question || typeof question !== 'string' || question.trim().length < 3) {
    return res.status(400).json({ error: 'السؤال مطلوب' });
  }
  if (question.length > 500) {
    return res.status(400).json({ error: 'السؤال طويل جداً' });
  }
  const systemPrompt = [
    "أنت عالم إسلامي سني. أجب فقط بهذه الوسوم بالترتيب التالي بدون أي نص خارجها:",
    "[RULING]اكتب الحكم هنا[/RULING]",
    "[RULING_COLOR]haram or halal or makruh or mubah[/RULING_COLOR]",
    "[SUMMARY]جملة واحدة حازمة وصريحة[/SUMMARY]",
    "[QURAN]اسم السورة|رقم الآية|نص الآية[/QURAN]",
    "[HADITH]صحيح or حسن|اسم الكتاب|الراوي|نص الحديث[/HADITH]",
    "[SCHOLAR]اسم العالم|اسم الكتاب|نص القول[/SCHOLAR]",
    "[VIDEO]اسم الشيخ|موضوع المقطع[/VIDEO]",
    "[FINAL]الخلاصة وتنتهي بـ والله أعلم[/FINAL]",
    "قواعد: أحاديث صحيحة وحسنة فقط. كن صريحاً حازماً. استشهد بعلماء: ابن تيمية وابن باز وابن عثيمين والفوزان وعبدالرزاق البدر."
  ].join("\n");
  const GEMINI_KEY = process.env.GEMINI_API_KEY;
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${GEMINI_KEY}`;
  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: systemPrompt }] },
        contents: [{ role: 'user', parts: [{ text: question }] }],
        generationConfig: { maxOutputTokens: 1000, temperature: 0.3 }
      })
    });
    const data = await response.json();
    if (!response.ok) {
      return res.status(500).json({ error: 'خطأ في الخادم' });
    }
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    return res.status(200).json({ text });
  } catch (err) {
    return res.status(500).json({ error: 'خطأ في الاتصال بالخادم' });
  }
}
