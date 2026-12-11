import { GoogleGenAI } from "@google/genai";
import { NextResponse } from "next/server";

// Fallback sentences if Gemini API is unavailable or fails
const FALLBACK_SENTENCES = [
  "나는 밥을 먹어요",
  "우유가 참 맛있어요",
  "엄마 아빠 사랑해요",
  "비행기가 하늘을 날아요",
  "고양이가 야옹 울어요",
  "강아지와 함께 뛰어요",
  "오늘 날씨가 참 좋아요",
  "구름이 둥실둥실 떠가요",
  "친구야 우리 같이 놀자",
  "자전거를 타고 공원에 가요",
  "바닷가에서 모래놀이를 했어요",
  "유치원에서 재미있게 놀았어요",
  "아이스크림은 달콤하고 시원해",
  "비가 주룩주룩 내리는 날씨야",
  "아빠랑 손잡고 마트에 다녀왔어",
  "동생이랑 사이좋게 블록을 쌓아요",
  "밤하늘에 별이 반짝반짝 빛나요",
  "맛있는 간식을 먹고 양치질을 해요",
  "새들이 짹짹 노래하며 아침을 깨워요",
  "그림책을 읽으면 상상력이 쑥쑥 자라요",
  "깨끗하게 손을 씻고 밥을 먹을 거예요",
  "알록달록 예쁜 크레파스로 그림을 그려요",
  "놀이터 미끄럼틀을 슝 하고 내려왔어요",
  "신나는 음악에 맞춰서 엉덩이를 씰룩씰룩",
  "오늘 하루도 참 즐겁고 행복하게 보냈어요"
];

export async function POST(req: Request) {
  try {
    if (!process.env.GEMINI_API_KEY) {
      console.warn("No API key. Using fallback sentences.");
      return NextResponse.json({ sentences: FALLBACK_SENTENCES });
    }

    const client = new GoogleGenAI({});
    
    const prompt = `어린이 타자 연습용 문장 25개를 만들어줘. 
조건1: 1~8번은 띄어쓰기 1~2번만 있는 아주 쉬운 짧은 문장 (예: 나는 밥을 먹어요)
조건2: 9~16번은 띄어쓰기 2~3번 들어간 중간 길이 문장
조건3: 17~25번은 띄어쓰기 3~4번 들어간 긴 문장 (예: 맛있는 간식을 먹고 양치질을 해요)
조건4: 어린이가 좋아할 만한 긍정적이고 귀여운 내용
조건5: 결과는 오직 문장들만 파이프(|) 기호로 구분해서 한 줄로 출력해. 부연설명이나 번호 표기 절대 금지. (예: 문장일|문장이|문장삼)`;

    const interaction = await client.interactions.create({
      model: "gemini-2.5-flash", 
      input: prompt,
    });
    
    const text = interaction.output_text || "";
    // 파이프(|)로 구분하여 배열 생성
    const sentences = text.split("|").map(w => w.trim()).filter(w => w.length > 0);
    
    if (sentences.length < 15) {
      return NextResponse.json({ sentences: FALLBACK_SENTENCES });
    }
    
    return NextResponse.json({ sentences });
  } catch (error) {
    console.error("Gemini API Error:", error);
    return NextResponse.json({ sentences: FALLBACK_SENTENCES });
  }
}
