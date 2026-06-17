import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";
import { createServer as createViteServer } from "vite";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize server-side Gemini AI Client with telemetry header
const getGeminiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.warn("WARNING: GEMINI_API_KEY environment variable is not defined.");
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
};

const ai = getGeminiClient();

// Kosar AI Chat API endpoint
app.post("/api/chat", async (req, res) => {
  try {
    const { messages, prompt } = req.body;
    
    if (!ai) {
      return res.status(500).json({
        error: "Gemini API key is not configured in Settings > Secrets. Please add GEMINI_API_KEY to test this feature.",
        reply: "سڵاو! هێشتا کلیلەکەم بۆ چالاک نەکراوە بۆیە تەنها بە شێوەی ئۆفلاین کار دەکەم. بۆ چالاککردن کلیلی Gemini دابنێ."
      });
    }

    // Prepare contents
    // If we have messages array
    let inputContents = "";
    if (messages && Array.isArray(messages)) {
      // Formulate a clean summary or standard conversation context
      inputContents = messages
        .map((m) => `${m.role === "user" ? "User" : "Assistant"}: ${m.content}`)
        .join("\n") + "\nAssistant:";
    } else if (prompt) {
      inputContents = prompt;
    } else {
      return res.status(400).json({ error: "Missing prompt or messages parameter." });
    }

    let response;
    try {
      response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: inputContents,
        config: {
          systemInstruction: "You are 'Kosar AI' (کۆسار ئای), a premium travel guide and traffic safety assistant for the Kurdistan region (covering Erbil (هەولێر), Duhok (دهۆک), Sulaymaniyah (سلێمانی), Halabja (هەڵەبجە), and Kirkuk (کەرکوک)). Answer questions thoroughly about tourism, historic sites (like Erbil Citadel - قەڵای هەولێر, Bekhal Waterfall - تاڤگەی بێخاڵ, Gali Ali Bag - گەلی عەلی بەگ, Amedi - ئامێدی, Dukan - دووکان), speed cameras, checkpoint locations, and emergency contacts in Kurdish (Sorani), English, or Arabic depending on user language. Use authentic terms, write clearly in Kurdish unicode format, and offer practical, friendly navigation advices.",
        },
      });
    } catch (primaryError: any) {
      console.warn("Primary model gemini-3.5-flash failed or was unavailable, attempting fallback model gemini-flash-latest...", primaryError.message || primaryError);
      response = await ai.models.generateContent({
        model: "gemini-flash-latest",
        contents: inputContents,
        config: {
          systemInstruction: "You are 'Kosar AI' (کۆسار ئای), a premium travel guide and traffic safety assistant for the Kurdistan region (covering Erbil (هەولێر), Duhok (دهۆک), Sulaymaniyah (سلێمانی), Halabja (هەڵەبجە), and Kirkuk (کەرکوک)). Answer questions thoroughly about tourism, historic sites (like Erbil Citadel - قەڵای هەولێر, Bekhal Waterfall - تاڤگەی بێخاڵ, Gali Ali Bag - گەلی عەلی بەگ, Amedi - ئامێدی, Dukan - دووکان), speed cameras, checkpoint locations, and emergency contacts in Kurdish (Sorani), English, or Arabic depending on user language. Use authentic terms, write clearly in Kurdish unicode format, and offer practical, friendly navigation advices.",
        },
      });
    }

    res.json({ reply: response.text });
  } catch (error: any) {
    console.error("Gemini assistant error:", error);
    res.status(500).json({
      error: "Error communicating with Gemini model.",
      details: error.message || error,
      reply: "ببوورە، هەڵەیەک ڕوویدا لە پەیوەندیکردنم بە کۆسار ئای. تکایە دووبارە تاقیکەرەوە."
    });
  }
});

// Weather API Simulator and Proxy
app.get("/api/weather", (req, res) => {
  const city = (req.query.city as string || "Erbil").toLowerCase();
  
  // Real world styled Kurdistan weather records to ensure rapid, dependable offline-first data
  const weatherDb: Record<string, any> = {
    erbil: { temp: 27, status: "Sunny", textKd: "ئاسمان ساف و خۆرەتاو", textAr: "مشمس وصاف", wind: 13, humidity: 32, rain: 0, uv: 8, visibility: 10, forecast: [
      { day: "پێنجشەممە", temp: 29, condition: "Sunny" },
      { day: "هەینی", temp: 28, condition: "Partly Cloudy" },
      { day: "شەممە", temp: 26, condition: "Cloudy" },
      { day: "یەکشەممە", temp: 24, condition: "Rainy" },
      { day: "دووشەممە", temp: 27, condition: "Sunny" },
      { day: "سێشەممە", temp: 28, condition: "Sunny" }
    ]},
    duhok: { temp: 25, status: "Partly Cloudy", textKd: "کەمێک هەور و چڕ", textAr: "غائم جزئياً", wind: 15, humidity: 38, rain: 5, uv: 7, visibility: 9, forecast: [
      { day: "پێنجشەممە", temp: 27, condition: "Partly Cloudy" },
      { day: "هەینی", temp: 25, condition: "Cloudy" },
      { day: "شەممە", temp: 23, condition: "Rainy" },
      { day: "یەکشەممە", temp: 22, condition: "Heavy Rain" },
      { day: "دووشەممە", temp: 24, condition: "Partly Cloudy" },
      { day: "سێشەممە", temp: 26, condition: "Sunny" }
    ]},
    sulaymaniyah: { temp: 23, status: "Cloudy", textKd: "مامناوەند زۆربەی هەور", textAr: "غائم غالباً", wind: 18, humidity: 44, rain: 10, uv: 6, visibility: 8, forecast: [
      { day: "پێنجشەممە", temp: 25, condition: "Cloudy" },
      { day: "هەینی", temp: 23, condition: "Rainy" },
      { day: "شەممە", temp: 21, condition: "Rainy" },
      { day: "یەکشەممە", temp: 20, condition: "Rainy" },
      { day: "دووشەممە", temp: 22, condition: "Partly Cloudy" },
      { day: "سێشەممە", temp: 24, condition: "Sunny" }
    ]},
    kirkuk: { temp: 30, status: "Sunny", textKd: "گەرم و بێ باران", textAr: "حار وصاف", wind: 11, humidity: 28, rain: 0, uv: 9, visibility: 10, forecast: [
      { day: "پێنجشەممە", temp: 32, condition: "Sunny" },
      { day: "هەینی", temp: 31, condition: "Sunny" },
      { day: "شەممە", temp: 29, condition: "Sunny" },
      { day: "یەکشەممە", temp: 27, condition: "Sunny" },
      { day: "دووشەممە", temp: 29, condition: "Sunny" },
      { day: "سێشەممە", temp: 30, condition: "Sunny" }
    ]},
    halabja: { temp: 24, status: "Partly Cloudy", textKd: "نيمچە هەور و دڵگیر", textAr: "غائم جزئياً ورائع", wind: 14, humidity: 40, rain: 2, uv: 7, visibility: 9, forecast: [
      { day: "پێنجشەممە", temp: 26, condition: "Partly Cloudy" },
      { day: "هەینی", temp: 24, condition: "Partly Cloudy" },
      { day: "شەممە", temp: 22, condition: "Rainy" },
      { day: "یەکشەممە", temp: 21, condition: "Rainy" },
      { day: "دووشەممە", temp: 23, condition: "Sunny" },
      { day: "سێشەممە", temp: 25, condition: "Sunny" }
    ]}
  };

  const selected = weatherDb[city] || weatherDb.erbil;
  res.json(selected);
});

// Vite middleware setup for full-stack compatibility
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Kosar Server] Full-stack application running at http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to boot Kosar server:", err);
});
