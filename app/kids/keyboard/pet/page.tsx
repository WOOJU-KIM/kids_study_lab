"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import HighScoreBoard, { saveHighScore } from "../../../components/HighScoreBoard";

const BASICS_LIST = [
  "ㄱ", "ㄴ", "ㄷ", "ㄹ", "ㅁ", "ㅂ", "ㅅ", "ㅇ", "ㅈ", "ㅊ", "ㅋ", "ㅌ", "ㅍ", "ㅎ",
  "ㅏ", "ㅑ", "ㅓ", "ㅕ", "ㅗ", "ㅛ", "ㅜ", "ㅠ", "ㅡ", "ㅣ"
];

const KEY_MAP: Record<string, string> = {
  KeyQ: 'ㅂ', KeyW: 'ㅈ', KeyE: 'ㄷ', KeyR: 'ㄱ', KeyT: 'ㅅ', KeyY: 'ㅛ', KeyU: 'ㅕ', KeyI: 'ㅑ', KeyO: 'ㅐ', KeyP: 'ㅔ',
  KeyA: 'ㅁ', KeyS: 'ㄴ', KeyD: 'ㅇ', KeyF: 'ㄹ', KeyG: 'ㅎ', KeyH: 'ㅗ', KeyJ: 'ㅓ', KeyK: 'ㅏ', KeyL: 'ㅣ',
  KeyZ: 'ㅋ', KeyX: 'ㅌ', KeyC: 'ㅊ', KeyV: 'ㅍ', KeyB: 'ㅠ', KeyN: 'ㅜ', KeyM: 'ㅡ'
};

const FOODS = ["🍎", "🥕", "🥩", "🥦", "🍓", "🍉"];

export default function PetGamePage() {
  const [targetLetter, setTargetLetter] = useState("ㄱ");
  const [score, setScore] = useState(0);
  const [feedEffect, setFeedEffect] = useState<{id: number, emoji: string} | null>(null);
  const [isError, setIsError] = useState(false);
  
  const [isFinished, setIsFinished] = useState(false);
  const [startTime, setStartTime] = useState<number | null>(null);
  const [clearTimeRecord, setClearTimeRecord] = useState<number>(0);
  const [nowTime, setNowTime] = useState<number>(0);

  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (startTime && !isFinished) {
      const timer = setInterval(() => setNowTime(Date.now()), 100);
      return () => clearInterval(timer);
    }
  }, [startTime, isFinished]);

  const getPetEmoji = () => {
    if (score < 50) return "🥚";       
    if (score < 150) return "🐣";      
    if (score < 300) return "🐥";      
    if (score < 500) return "🐓";      
    return "🦖";                       
  };

  const getPetName = () => {
    if (score < 50) return "조용한 알";
    if (score < 150) return "삐약이";
    if (score < 300) return "통통 삐약이";
    if (score < 500) return "수다쟁이 닭";
    return "전설의 드래곤";
  };

  const getNextGoal = () => {
    if (score < 50) return { target: 50, label: "삐약이" };
    if (score < 150) return { target: 150, label: "통통 삐약이" };
    if (score < 300) return { target: 300, label: "수다쟁이 닭" };
    if (score < 500) return { target: 500, label: "전설의 드래곤" };
    return { target: 500, label: "최종 진화" };
  };

  const pickNextLetter = () => {
    const random = BASICS_LIST[Math.floor(Math.random() * BASICS_LIST.length)];
    setTargetLetter(random);
  };

  useEffect(() => {
    pickNextLetter();
  }, []);

  useEffect(() => {
    const focusInput = () => inputRef.current?.focus();
    if (!isFinished) focusInput();
    window.addEventListener("click", focusInput);
    return () => window.removeEventListener("click", focusInput);
  }, [isFinished]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (isFinished) return;
    
    if (!startTime) {
      setStartTime(Date.now());
    }

    const mappedChar = KEY_MAP[e.code];
    if (!mappedChar) return;
    
    e.preventDefault();

    if (mappedChar === targetLetter) {
      const randomFood = FOODS[Math.floor(Math.random() * FOODS.length)];
      setFeedEffect({ id: Date.now(), emoji: randomFood });
      
      const newScore = score + 10;
      setScore(newScore);
      
      if (newScore >= 500) {
        setIsFinished(true);
        const end = Date.now();
        const timeTaken = startTime ? Number(((end - startTime) / 1000).toFixed(1)) : 0;
        setClearTimeRecord(timeTaken);
        // 공룡까지 걸린 시간을 저장 (낮은 시간이 1등)
        saveHighScore("pet", timeTaken, true);
      } else {
        pickNextLetter();
      }
      
      setTimeout(() => {
        setFeedEffect(null);
      }, 500);

    } else {
      setIsError(true);
      setTimeout(() => setIsError(false), 300);
    }
  };

  const goal = getNextGoal();
  const elapsed = startTime ? (isFinished ? clearTimeRecord : ((nowTime - startTime) / 1000).toFixed(1)) : "0.0";
  const petEmoji = getPetEmoji();

  return (
    <div className="min-h-screen flex flex-col md:flex-row items-center justify-center gap-6 p-4 md:p-6 bg-gradient-to-b from-amber-100 to-orange-100 overflow-hidden">
      
      {/* 랭킹 보드 (PC에서는 왼쪽, 모바일에서는 하단/가림) */}
      <div className="hidden md:block w-72 shrink-0">
        <HighScoreBoard gameKey="pet" unit="초" />
      </div>

      <div className="flex flex-col w-full max-w-4xl">
        <div className="w-full flex justify-between items-center mb-4 z-20">
          <Link 
            href="/kids/keyboard"
            className="text-gray-500 hover:text-gray-700 font-bold bg-white/60 px-3 md:px-4 py-2 rounded-full transition-colors shadow-sm shrink-0"
          >
            ⬅️ 훈련소로
          </Link>
          
          <div className="flex gap-2 md:gap-4 flex-wrap justify-end">
            <div className="bg-sky-500 text-white font-black text-base md:text-xl px-4 md:px-6 py-2 rounded-full shadow-md flex items-center gap-2">
              ⏳ {elapsed}초
            </div>
            
            {!isFinished && (
              <div className="bg-orange-500 text-white font-black text-base md:text-xl px-4 md:px-6 py-2 rounded-full shadow-md flex items-center gap-2">
                🥩 {score} / {goal.target} <span className="text-sm md:text-base bg-white/20 px-2 rounded-md">({goal.label})</span>
              </div>
            )}
          </div>
        </div>

      <main className="relative flex flex-col items-center justify-center w-full max-w-4xl bg-white rounded-[3rem] shadow-2xl p-6 border-8 border-orange-200 h-[70vh] md:h-[600px] overflow-hidden">
        
        {!isFinished ? (
          <>
            {/* 제목 */}
            <div className="w-full text-center mt-4 mb-4">
              <h2 className="text-3xl font-black text-orange-500 mb-2">타자 다마고치 🐾</h2>
              <p className="text-gray-500 font-medium text-lg">
                글자를 정확히 치면 먹이가 날아가요!<br/>
                많이 먹이면 <span className="font-bold text-pink-500">멋진 모습으로 진화</span>합니다!
              </p>
            </div>

            {/* 펫이 있는 공간 (잔디밭) */}
            <div className="relative w-full max-w-lg h-64 md:h-80 bg-green-100 rounded-3xl border-4 border-green-200 flex flex-col items-center justify-end pb-8 overflow-hidden">
              <div className="absolute top-4 left-4 text-4xl opacity-50">☁️</div>
              <div className="absolute top-10 right-10 text-5xl opacity-50">☁️</div>

              <div className="absolute top-4 bg-white/80 px-4 py-1 rounded-full font-bold text-gray-700 shadow-sm z-10 text-sm md:text-base">
                {getPetName()}
              </div>

              <div className={`text-8xl md:text-[120px] filter drop-shadow-xl z-10 transition-transform duration-300 ${feedEffect ? 'scale-125 -translate-y-4' : 'hover:animate-bounce'}`}>
                {petEmoji}
              </div>

              {feedEffect && (
                <div 
                  key={feedEffect.id}
                  className="absolute text-5xl z-20 animate-feed"
                  style={{
                    bottom: '20px',
                    animation: 'feed-fly 0.5s ease-out forwards'
                  }}
                >
                  {feedEffect.emoji}
                </div>
              )}
            </div>

            {/* 문제 제출 영역 */}
            <div className="flex flex-col items-center mt-8">
              <div className="text-gray-500 font-bold mb-2">다음 먹이를 줄 글자:</div>
              <div className={`flex items-center justify-center w-24 h-24 md:w-32 md:h-32 bg-sky-100 rounded-2xl border-4 ${isError ? 'border-red-400 animate-shake text-red-500 bg-red-50' : 'border-sky-300 text-sky-600'} text-6xl md:text-7xl font-black shadow-inner transition-all`}>
                {targetLetter}
              </div>
            </div>

            {/* 키보드 입력용 숨겨진 인풋 */}
            <input
              ref={inputRef}
              type="text"
              onKeyDown={handleKeyDown}
              className="w-10 h-10 opacity-0 absolute bottom-0"
              autoFocus
              autoComplete="off"
              spellCheck="false"
            />
          </>
        ) : (
          <div className="flex flex-col items-center justify-center w-full h-full text-center">
            <div className="text-[120px] mb-4 animate-bounce">🦖</div>
            <h2 className="text-4xl font-black text-orange-500 mb-2">전설의 드래곤 탄생!</h2>
            <p className="text-2xl text-gray-700 font-bold mb-8">
              알에서 드래곤까지 <span className="text-sky-500">{clearTimeRecord}초</span> 걸렸어요!
            </p>

            <button 
              onClick={() => {
                setScore(0);
                setStartTime(null);
                setClearTimeRecord(0);
                setIsFinished(false);
                pickNextLetter();
              }}
              className="bg-green-500 hover:bg-green-600 text-white text-2xl font-black px-10 py-4 rounded-full shadow-lg transform hover:scale-105 transition-all mb-4"
            >
              🔄 다시 키우기
            </button>

            {/* 모바일 화면용 랭킹 (PC는 왼쪽에 있으니 md:hidden) */}
            <div className="block md:hidden w-full max-w-sm mt-4">
              <HighScoreBoard gameKey="pet" unit="초" />
            </div>
          </div>
        )}

      </main>
      </div>
    </div>
  );
}
