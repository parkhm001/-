import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const app = express();
const PORT = 3000;
const KOBIS_API_KEY = process.env.KOBIS_API_KEY || "a4acd89d5ad511aa34f3546ef6ae7080";

// Initialize Gemini client according to guidelines
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

app.use(express.json());

// API: Daily Box Office proxy
app.get("/api/boxoffice", async (req, res) => {
  const { date } = req.query;
  if (!date || typeof date !== "string") {
    return res.status(400).json({ error: "date parameter is required (YYYYMMDD format)" });
  }

  try {
    const url = `http://kobis.or.kr/kobisopenapi/webservice/rest/boxoffice/searchDailyBoxOfficeList.json?key=${KOBIS_API_KEY}&targetDt=${date}`;
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`KOBIS Box Office API returned status: ${response.status}`);
    }
    const data = await response.json();
    res.json(data);
  } catch (error: any) {
    console.error("Error fetching daily box office:", error);
    res.status(500).json({ error: error.message || "Failed to fetch daily box office" });
  }
});

// API: Movie Info details proxy
app.get("/api/movie", async (req, res) => {
  const { movieCd } = req.query;
  if (!movieCd || typeof movieCd !== "string") {
    return res.status(400).json({ error: "movieCd parameter is required" });
  }

  try {
    const url = `http://www.kobis.or.kr/kobisopenapi/webservice/rest/movie/searchMovieInfo.json?key=${KOBIS_API_KEY}&movieCd=${movieCd}`;
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`KOBIS Movie Info API returned status: ${response.status}`);
    }
    const data = await response.json();
    res.json(data);
  } catch (error: any) {
    console.error("Error fetching movie details:", error);
    res.status(500).json({ error: error.message || "Failed to fetch movie details" });
  }
});

// API: Generate Detailed Critic Review using Gemini AI
app.post("/api/review/generate", async (req, res) => {
  const { movieNm, simpleReview, genres, directors, actors } = req.body;

  if (!movieNm || !simpleReview) {
    return res.status(400).json({ error: "movieNm and simpleReview parameters are required" });
  }

  // Handle missing API Key gracefully
  if (!process.env.GEMINI_API_KEY) {
    return res.status(500).json({
      error: "상세 감상평 작성을 위한 인공지능 API Key (GEMINI_API_KEY)가 서버 환경에 설정되어 있지 않습니다.",
    });
  }

  const genresStr = Array.isArray(genres) ? genres.join(", ") : "장르 정보 없음";
  const directorsStr = Array.isArray(directors) ? directors.join(", ") : "감독 정보 없음";
  const actorsStr = Array.isArray(actors) ? actors.join(", ") : "배우 정보 없음";

  const prompt = `You are a professional movie critic and reviewer. Write a detailed, impressive, and structured movie review in Korean based on the following movie facts and a user's simple impression. Use rich, vivid, and elegant vocabulary.

[Movie Information]
- Title: ${movieNm}
- Directors: ${directorsStr}
- Genres: ${genresStr}
- Key Cast: ${actorsStr}

[User's Simple Impression / Mindset]
"${simpleReview}"

Instructions:
1. Translate or extrapolate from the user's simple impression into an elegant, comprehensive 3-paragraph or 4-paragraph review in Korean.
2. Structure your response with a captivating title (review headline) and bulleted highlight summaries if appropriate, then the deep paragraphs.
3. Keep the tone natural, eloquent, and aligned with whether the user loved, disliked, or felt emotional about the movie. For example, if the simple review is highly energetic and positive, make the written critique energetic, passionate, and vivid. If disappointed or deep, mirror that vibe.
4. Try to analyze how the described directors, genres, and actors contribute to the experience, combined with the user's focus point.
5. Do not output anything other than the review content in markdown format. Do not preface it with "여기 감상평입니다" or "Here is the review". Just output the review.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
    });

    const text = response.text || "감상평 작성에 실패했습니다.";
    res.json({ review: text });
  } catch (error: any) {
    console.error("Gemini Generation Error:", error);
    res.status(500).json({ error: error.message || "Failed to generate review draft using Gemini AI" });
  }
});

// Vite middleware development setup or production fallback
async function setupExpress() {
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
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

setupExpress().catch((err) => {
  console.error("Failed to start server:", err);
});
