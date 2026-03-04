export const dynamic = "force-dynamic";

const OLLAMA_URL = process.env.OLLAMA_URL || "http://localhost:11434";
const OLLAMA_MODEL = process.env.OLLAMA_MODEL || "qwen3:30b";

const PROMPTS: Record<string, string> = {
  tts: `ユーザーが指定した言語で、TTS（音声合成）のデモに適した短い文章を1つ生成してください。
ニュースの一文、小説の一節、日常会話、詩の一行など、ランダムに選んでください。
30〜80文字程度の自然な文章を出力してください。文章のみ出力し、説明は不要です。`,
  clone: `ユーザーが指定した言語で、音声クローンのテストに適した短い文章を1つ生成してください。
感情を込めやすい表現を含む文章が望ましいです。
30〜80文字程度の自然な文章を出力してください。文章のみ出力し、説明は不要です。`,
  design: `Generate a short, natural-sounding English voice description for a TTS voice design system.
Describe a voice's characteristics: pitch, tone, age, gender, accent, speaking speed, emotional quality.
Output ONLY the description, no explanation. Example: "A warm, deep male voice with a gentle British accent, medium pace, calm and reassuring tone"`,
};

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const type = body.type || "tts";
  const language = body.language || "ja";

  const systemPrompt = PROMPTS[type] || PROMPTS.tts;
  const userMessage =
    type === "design"
      ? "Generate a random voice description"
      : `言語: ${language === "ja" ? "日本語" : language === "zh" ? "中国語" : language === "en" ? "英語" : language === "ko" ? "韓国語" : language}`;

  try {
    const ollamaRes = await fetch(`${OLLAMA_URL}/api/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: OLLAMA_MODEL,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userMessage },
        ],
        stream: false,
      }),
    });

    if (!ollamaRes.ok) {
      return Response.json(
        { error: `Ollama error: ${ollamaRes.status}` },
        { status: 502 },
      );
    }

    const data = await ollamaRes.json();
    let content = data.message?.content || "";

    // Remove thinking tags and clean up
    content = content.replace(/<think>[\s\S]*?<\/think>/g, "").trim();
    content = content.replace(/^["'「」『』]|["'「」『』]$/g, "").trim();

    return Response.json({ text: content });
  } catch (err) {
    return Response.json(
      {
        error: err instanceof Error ? err.message : "Ollama connection failed",
      },
      { status: 502 },
    );
  }
}
