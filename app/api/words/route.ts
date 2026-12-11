import { GoogleGenAI } from "@google/genai";
import { NextResponse } from "next/server";

// Fallback words if Gemini API is unavailable or fails
const FALLBACK_WORDS = [
  "사과", "나무", "포도", "우유", "모자", "나비", "바나나", "의자", "기차", "구두",
  "수박", "가방", "기린", "연필", "지우개", "자동차", "경찰관", "호랑이", "거울", "책상",
  "떡볶이", "볶음밥", "텔레비전", "헬리콥터", "아이스크림", "다람쥐", "물고기", "도서관", "장난감", "컴퓨터",
  "무지개", "자전거", "놀이터", "미끄럼틀", "피아노", "소방차", "크레파스", "스케치북", "유치원", "태권도"
];

export async function POST(req: Request) {
  try {
    if (!process.env.GEMINI_API_KEY) {
      console.warn("No API key. Using fallback words.");
      return NextResponse.json({ words: FALLBACK_WORDS });
    }

    const client = new GoogleGenAI({});
    
    const prompt = `어린이 타자 연습용 단어 40개를 만들어줘. 
조건1: 1~15번은 '받침이 거의 없는' 아주 쉬운 2글자 명사
조건2: 16~30번은 기본 받침이 들어간 2~3글자 명사
조건3: 31~40번은 3~5글자의 약간 복잡한 명사
조건4: 결과는 오직 단어들만 쉼표(,)로 구분해서 한 줄로 출력해. 부연설명이나 번호 표기 절대 금지.`;

    const interaction = await client.interactions.create({
      model: "gemini-2.5-flash", 
      input: prompt,
    });
    
    const text = interaction.output_text || "";
    const words = text.split(",").map(w => w.trim()).filter(w => w.length > 0);
    
    if (words.length < 25) {
      return NextResponse.json({ words: FALLBACK_WORDS });
    }
    
    return NextResponse.json({ words });
  } catch (error) {
    console.error("Gemini API Error:", error);
    return NextResponse.json({ words: FALLBACK_WORDS });
  }
}
