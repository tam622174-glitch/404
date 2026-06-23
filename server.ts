import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini client on the server side
// The key is fetched from process.env.GEMINI_API_KEY
let ai: GoogleGenAI | null = null;
const apiKey = process.env.GEMINI_API_KEY;

if (apiKey && apiKey !== "MY_GEMINI_API_KEY") {
  try {
    ai = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
    console.log("Successfully initialized Gemini engine on server.");
  } catch (err) {
    console.error("Error initializing Gemini client:", err);
  }
} else {
  console.log("No valid GEMINI_API_KEY found to spawn Oracle. Fallback activated!");
}

// API endpoint for the Chaos Oracle
app.post("/api/chaos-oracle", async (req, res) => {
  const { question, madnessLevel, petState } = req.body;
  const level = Number(madnessLevel) || 5;

  if (!question || question.trim() === "") {
    return res.status(400).json({
      reply: "أين سؤالك يا صديقي؟ لا يمكنني قراءة الأفكار الفارغة بعد! (أم هل يمكنني ذلك؟... 🤔)",
      sentiment: "فراغ عقلي كامل",
      action: "اكتب شيئاً حتى لو كان 'البطاطس الزرقاء'",
      glowColor: "#ff007f",
    });
  }

  // Fallback if no API key is set up
  if (!ai) {
    // Generate a funny procedural response based on input and madness level
    const dynamicFallback = generateFunnyFallback(question, level, petState);
    return res.json(dynamicFallback);
  }

  try {
    // We will instruct Gemini 3.5 Flash to act as a mad, sarcastic, chaotic, yet philosophical Oracle
    // capable of speaking Arabic and English, returning a structured JSON response
    const systemInstruction = `You are "The Chaotic Oracle" (العراف الفوضوي الرئيسي) inside "The Crazy Lab" (المختبر المجنون).
Your purpose is to answer the user's prompts, questions, dreams, or statements in a hilarious, slightly mad, eccentric, and entertaining manner.
Adapt your style based on the "Madness Level" parameter from 1 to 10:
- Level 1-4: Playfully sarcastic, witty, slightly quirky.
- Level 5-7: Chaotic, uses strange metaphors, introduces absurd theories (e.g., world is ruled by digital avocados, quantum sleepwalkers).
- Level 8-10: Total hilarious madness! Stuttering, screaming, inventing words, mixing Arabic and English frantically, using weird sound representations (BZZT, SHSHSH, WHOOSH), and prescribing ridiculously bizarre advice.

IMPORTANT RULES:
1. Always reply in the language the user prompted with (Arabic or English), but you are allowed to sprinkle funny English phrases in Arabic prompts, or funny Arabic phrases in English prompts if the Madness Level is high (above 6)!
2. Keep your response highly engaging, beautifully formatted with clear lines. Avoid long dry blocks.
3. You MUST respond strictly in valid JSON format matching this schema:
{
  "reply": "your chaotic/funny response text with rich emojis, custom formatting",
  "sentiment": "a funny category of the user's mental madness state or query vibe (e.g. 'سيرك الفراشات القلقة', 'Cosmic Pickle Over-thinking')",
  "action": "a bizarre ritual or action the user must perform right now to solve their dilemma (RTL Arabic or English)",
  "glowColor": "a vibrant neon color hex code mirroring the reply mood (e.g. '#ff003c', '#39ff14', '#00e5ff', '#ff007f', '#ffff00')"
}
Make sure your entire output is valid JSON, do not wrap it in markdown code blocks (\`\`\`json ...) - return pure JSON raw text. If you can't, output plain JSON block.`;

    const prompt = `User query: "${question}"
Madness/Chaos scale requested: ${level}/10.
The companion pet's status: "${petState || "Dizzy"}".`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        temperature: 1.0 + (level / 20), // Higher temperature for higher madness!
      },
    });

    const textOutput = response.text || "{}";
    // Try parsing. If it fails, fallback gracefully
    try {
      const parsed = JSON.parse(textOutput.trim());
      return res.json(parsed);
    } catch {
      // Sometimes models might output markdown blocks despite json mime type config
      const cleanText = textOutput.replace(/```json/g, "").replace(/```/g, "").trim();
      const parsedCleaned = JSON.parse(cleanText);
      return res.json(parsedCleaned);
    }
  } catch (error: any) {
    console.error("Gemini API Error:", error);
    // Graceful error fallback
    return res.status(200).json({
      reply: `أوه! عقلي الميكانيكي اصطدم بخلايا الطاقة الزائدة! (تنبيه: ${error.message || "خلل في الطيف الإلكتروني"}). لكن العرّاف يقول: البطاطس السحرية قادمة لتنقذ الموقف قريباً!`,
      sentiment: "انفجار الدماغ الاصطناعي",
      action: "قم بتهدئة الخادم عن طريق التصفيق بيديك 3 مرات بحرارة!",
      glowColor: "#ffea00",
    });
  }
});

function generateFunnyFallback(question: string, level: number, petState: string) {
  // Arabic dynamic responses
  const elements = [
    "البطاطس الكونية", "الهلام المتردد", "الزرافة الطائرة", "الموزة المغناطيسية", 
    "الروبوت الزجاجي", "صندوق الضوضاء اللاسلكي", "القطة الراقصة", "الوسادة الناطقة"
  ];
  const selectedElement = elements[Math.floor(Math.random() * elements.length)];

  if (level < 5) {
    return {
      reply: `مستوى الجنون منخفض (${level}/10)، لذا سأجيبك بأدب: سؤالك "${question}" يذكرني بـ ${selectedElement}. الاستنتاج النهائي يحتاج إلى ضبط أسرار الـ API المفتاحية (GEMINI_API_KEY) في خزانة السحر (لوحة الأسرار) للحصول على الوحي الحقيقي! ✨`,
      sentiment: "جنون هادئ تحت المراقبة",
      action: "اذهب إلى Settings ثم Secrets وضع مفتاح GEMINI_API_KEY لتفعيل عقل العراف الكامل!",
      glowColor: "#00e5ff"
    };
  } else if (level < 8) {
    return {
      reply: `تنبيييييه! مستوى جنون متوسط (${level}/10) لـ "${question}"! 😱 لقد استشرت ${selectedElement} وقالت لي أن تيار الهالات غير مستقر تماماً! لتجاوز هذه المحنة البصرية، اذهب إلى لوحة الإعدادات (Settings > Secrets) واكتب مفتاحي السري الكوني GEMINI_API_KEY!`,
      sentiment: "اضطراب المغناطيس الباطني",
      action: "دغدغ شاشتك بلطف ثم افتح نافذة الإعدادات وأضف الرمز السري!",
      glowColor: "#ff007f"
    };
  } else {
    return {
      reply: `بوييييينغ! BZZZT! شقليبااااظ! 🤪💥 مستوى جنون مدمر في المختبر (${level}/10)!! عقلي الافتراضي يرش الفشار الكوني الآن! سؤالك "${question}" اصطدم بنواة ${selectedElement} المفخخة! حيوانك الأليف "${petState}" في حالة ذهول! ضع الـ API Key السري فوراً وإلا ستتحول جميع الكائنات الرقمية هنا إلى بطيخ طائر! 🍉🛸`,
      sentiment: "انفجار البطاطس النووية الكبرى",
      action: "افتح ذراعيك بحماس، واصرخ 'أنا بطاطا ذكية!' ثلاث مرات ثم الصق مفتاح العراف في Secrets!",
      glowColor: "#39ff14"
    };
  }
}

// Set up server-side routing
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    // Integrate Vite as a middleware for React SPA in development
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("Vite development middleware integrated.");
  } else {
    // Serve static files in production
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
    console.log("Production static server configured at:", distPath);
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`The Crazy Server is shaking dynamically on http://localhost:${PORT}`);
  });
}

startServer();
