import OpenAI from "openai";

// Using Replit's AI Integrations service for OpenAI-compatible API access
// No API key required - charges are billed to your Replit credits
const openai = new OpenAI({
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
});

export interface PhotoAnalysisResult {
  aesthetics: string[];
  mood: string;
  style: string;
  colorPalette: string[];
  description: string;
}

export async function analyzePhoto(imageBase64: string): Promise<PhotoAnalysisResult> {
  // Handle both raw base64 and data URL formats
  let imageUrl = imageBase64;
  if (!imageBase64.startsWith("data:")) {
    imageUrl = `data:image/jpeg;base64,${imageBase64}`;
  }

  const response = await openai.chat.completions.create({
    model: "gpt-4o",
    messages: [
      {
        role: "system",
        content: `あなたはカフェや旅行スポットの美的センスを分析するエキスパートです。
写真を分析し、以下の情報をJSON形式で返してください：

1. aesthetics: 以下から該当するもの全てを配列で（複数可）
   - korean: 韓国風、白基調、ミニマル
   - moody: ムーディー、暗め、落ち着いた
   - bright: 明るい、開放的
   - minimal: ミニマル、シンプル
   - botanical: ボタニカル、植物多め
   - industrial: インダストリアル、工場風
   - vintage: ヴィンテージ、レトロ
   - pastel: パステル、淡い色
   - zen: 和風、禅

2. mood: 雰囲気を1文で（日本語）
3. style: インテリアスタイルを1文で（日本語）
4. colorPalette: メインカラー4色をHEXコードで
5. description: この空間の特徴を2-3文で（日本語）

JSON形式のみで回答してください。`
      },
      {
        role: "user",
        content: [
          {
            type: "image_url",
            image_url: {
              url: imageUrl,
            },
          },
          {
            type: "text",
            text: "この写真の美的センスを分析してください。",
          },
        ],
      },
    ],
    max_tokens: 500,
    response_format: { type: "json_object" },
  });

  const content = response.choices[0].message.content;
  if (!content) {
    throw new Error("No response from AI");
  }

  return JSON.parse(content) as PhotoAnalysisResult;
}

export interface ChatContext {
  userAesthetics?: string[];
  recentSpots?: string[];
}

export async function getChatResponse(
  message: string,
  history: { role: "user" | "assistant"; content: string }[],
  context?: ChatContext
): Promise<string> {
  const systemPrompt = `あなたは「Snaptrip」というアプリのAIアシスタントです。
ユーザーにカフェや旅行スポットをおすすめする役割です。

特徴：
- フレンドリーで親しみやすい話し方
- Z世代向けのカジュアルな日本語
- インスタ映え、写真映えを重視
- 具体的なスポット名とその特徴を提案

美的カテゴリ：
- korean: 韓国風カフェ（白基調、ミニマル）
- moody: ムーディーな雰囲気（暗め、落ち着いた）
- bright: 明るく開放的
- botanical: ボタニカル（植物たくさん）
- industrial: インダストリアル
- vintage: ヴィンテージ・レトロ
- pastel: パステルカラー
- zen: 和風・禅

${context?.userAesthetics ? `ユーザーの好み: ${context.userAesthetics.join(", ")}` : ""}

回答は簡潔に、2-3文程度で。スポットを提案する時は、名前、場所、特徴を含めてください。`;

  const messages: OpenAI.ChatCompletionMessageParam[] = [
    { role: "system", content: systemPrompt },
    ...history.map(h => ({ 
      role: h.role as "user" | "assistant", 
      content: h.content 
    })),
    { role: "user", content: message },
  ];

  const response = await openai.chat.completions.create({
    model: "gpt-4o",
    messages,
    max_tokens: 500,
  });

  return response.choices[0].message.content || "申し訳ありません、応答を生成できませんでした。";
}

export async function getRecommendations(
  aesthetics: string[],
  spots: { name: string; aesthetics: string[]; location: string }[]
): Promise<{ name: string; location: string; reason: string }[]> {
  const response = await openai.chat.completions.create({
    model: "gpt-4o",
    messages: [
      {
        role: "system",
        content: `ユーザーの好みに基づいてスポットをおすすめしてください。
JSON形式で、各スポットに短い理由（reason）を付けて返してください。
形式: [{"name": "...", "location": "...", "reason": "..."}]`
      },
      {
        role: "user",
        content: `ユーザーの好み: ${aesthetics.join(", ")}

利用可能なスポット:
${spots.map(s => `- ${s.name}（${s.location}）: ${s.aesthetics.join(", ")}`).join("\n")}

上位3つをおすすめしてください。`
      }
    ],
    max_tokens: 300,
    response_format: { type: "json_object" },
  });

  const content = response.choices[0].message.content;
  if (!content) return [];
  
  try {
    const parsed = JSON.parse(content);
    return parsed.recommendations || parsed;
  } catch {
    return [];
  }
}
