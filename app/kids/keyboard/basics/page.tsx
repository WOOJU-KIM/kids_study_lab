"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import HighScoreBoard, { saveHighScore } from "../../../components/HighScoreBoard";

// 연습할 자음과 모음 배열 (키보드에 있는 기본 글자들)
const BASICS_LIST = [
  "ㄱ", "ㄴ", "ㄷ", "ㄹ", "ㅁ", "ㅂ", "ㅅ", "ㅇ", "ㅈ", "ㅊ", "ㅋ", "ㅌ", "ㅍ", "ㅎ",
  "ㅏ", "ㅑ", "ㅓ", "ㅕ", "ㅗ", "ㅛ", "ㅜ", "ㅠ", "ㅡ", "ㅣ"
];

function shuffleArray(array: string[]) {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

export default function BasicsPracticePage() {
  const [letters, setLetters] = useState<string[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [inputText, setInputText] = useState("");
  
  const [isError, setIsError] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  const [startTime, setStartTime] = useState<number | null>(null);
  const [endTime, setEndTime] = useState<number | null>(null);

  const inputRef = useRef<HTMLInputElement>(null);

  // 30개의 글자를 뽑아서 줄 세웁니다.
  useEffect(() => {
    const combined = [...shuffleArray(BASICS_LIST), ...shuffleArray(BASICS_LIST)];
    setLetters(combined.slice(0, 30));
  }, []);

  useEffect(() => {
    if (!isFinished && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isFinished, currentIndex]);

  const KEY_MAP: Record<string, string> = {
    KeyQ: 'ㅂ', KeyW: 'ㅈ', KeyE: 'ㄷ', KeyR: 'ㄱ', KeyT: 'ㅅ', KeyY: 'ㅛ', KeyU: 'ㅕ', KeyI: 'ㅑ', KeyO: 'ㅐ', KeyP: 'ㅔ',
    KeyA: 'ㅁ', KeyS: 'ㄴ', KeyD: 'ㅇ', KeyF: 'ㄹ', KeyG: 'ㅎ', KeyH: 'ㅗ', KeyJ: 'ㅓ', KeyK: 'ㅏ', KeyL: 'ㅣ',
    KeyZ: 'ㅋ', KeyX: 'ㅌ', KeyC: 'ㅊ', KeyV: 'ㅍ', KeyB: 'ㅠ', KeyN: 'ㅜ', KeyM: 'ㅡ'
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (isFinished) return;
    
    if (currentIndex === 0 && !startTime) {
      setStartTime(Date.now());
    }

    const keyCode = e.code;
    const mappedChar = KEY_MAP[keyCode];
    if (!mappedChar) return;

    e.preventDefault();

    const targetLetter = letters[currentIndex];

    if (mappedChar === targetLetter) {
      if (currentIndex + 1 >= letters.length) {
        setIsFinished(true);
        const end = Date.now();
        setEndTime(end);
        
        // 걸린 시간 계산 및 저장 (낮은 숫자가 1등이 되도록 reverse=true 전달)
        const timeTaken = startTime ? Number(((end - startTime) / 1000).toFixed(1)) : 0;
        saveHighScore("basics", timeTaken, true);
        
      } else {
        setCurrentIndex((prev) => prev + 1);
      }
    } else {
      setIsError(true);
      setTimeout(() => setIsError(false), 300);
    }
  };

  // onChange는 이제 아무것도 하지 않습니다.
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    // e.preventDefault()로 인해 사실상 호출되지도 않지만 남겨둡니다.
  };

  const restartPractice = () => {
    const combined = [...shuffleArray(BASICS_LIST), ...shuffleArray(BASICS_LIST)];
    setLetters(combined.slice(0, 30));
    setCurrentIndex(0);
    setIsFinished(false);
    setStartTime(null);
    setEndTime(null);
    setInputText("");
  };

  if (letters.length === 0) return <div className="min-h-screen bg-green-50" />;

  // 걸린 시간 계산
  const timeTaken = startTime && endTime ? ((endTime - startTime) / 1000).toFixed(1) : 0;

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 md:p-6 bg-gradient-to-b from-emerald-100 to-green-200 overflow-hidden" onClick={() => inputRef.current?.focus()}>
      
      <div className="w-full max-w-4xl flex justify-between items-center mb-6">
        <Link 
          href="/kids/keyboard"
          className="text-gray-500 hover:text-gray-700 font-bold bg-white/60 px-3 md:px-4 py-2 rounded-full transition-colors shadow-sm"
        >
          ⬅️ 목록으로
        </Link>
        <div className="bg-green-500 text-white font-black text-lg md:text-xl px-6 py-2 rounded-full shadow-md">
          🐣 자음 모음 연속 치기
        </div>
      </div>

      <main className="relative flex flex-col items-center w-full max-w-4xl bg-white rounded-[3rem] shadow-2xl p-6 md:p-10 border-8 border-white/50 min-h-[400px]">
        
        {!isFinished ? (
          <>
            <div className="w-full text-center mb-6">
              <h2 className="text-3xl text-gray-700 font-black mb-2">
                불이 들어오는 자리를 찾아보세요!
              </h2>
              <div className="w-full max-w-lg mx-auto bg-gray-200 rounded-full h-4 mt-4 overflow-hidden border-2 border-gray-300">
                <div 
                  className="bg-green-500 h-full transition-all duration-300"
                  style={{ width: `${Math.round((currentIndex / letters.length) * 100)}%` }}
                ></div>
              </div>
              <p className="text-green-600 font-bold mt-2">{currentIndex} / {letters.length}</p>
            </div>
            
            {/* 가상 키보드 UI */}
            <div className="flex flex-col items-center justify-center gap-2 md:gap-3 mb-10 w-full max-w-3xl bg-gray-100/50 p-6 rounded-3xl border-2 border-gray-200 shadow-inner">
              {[
                ['ㅂ', 'ㅈ', 'ㄷ', 'ㄱ', 'ㅅ', 'ㅛ', 'ㅕ', 'ㅑ', 'ㅐ', 'ㅔ'],
                ['ㅁ', 'ㄴ', 'ㅇ', 'ㄹ', 'ㅎ', 'ㅗ', 'ㅓ', 'ㅏ', 'ㅣ'],
                ['ㅋ', 'ㅌ', 'ㅊ', 'ㅍ', 'ㅠ', 'ㅜ', 'ㅡ']
              ].map((row, rowIndex) => (
                <div key={rowIndex} className={`flex justify-center gap-1 md:gap-2 w-full ${rowIndex === 1 ? 'ml-4 md:ml-8' : ''} ${rowIndex === 2 ? 'ml-8 md:ml-16' : ''}`}>
                  {row.map(char => {
                    const isTarget = char === letters[currentIndex];
                    
                    return (
                      <div 
                        key={char}
                        className={`
                          flex items-center justify-center w-12 h-14 md:w-16 md:h-16 text-2xl md:text-3xl font-black rounded-lg md:rounded-xl border-b-4 transition-all duration-150
                          ${isTarget && !isError ? 'bg-sky-500 text-white border-sky-700 scale-125 shadow-xl ring-4 ring-sky-200 z-10 animate-bounce' : ''}
                          ${isTarget && isError ? 'bg-red-500 text-white border-red-700 scale-125 animate-shake shadow-xl z-10' : ''}
                          ${!isTarget ? 'bg-white text-gray-500 border-gray-300' : ''}
                        `}
                      >
                        {char}
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>

            {/* 입력창 (포커스용, 안 보이게 숨기되 공간은 차지하지 않음) */}
            <input
              ref={inputRef}
              type="text"
              value={inputText}
              onChange={handleChange}
              onKeyDown={handleKeyDown}
              className="absolute opacity-0 w-0 h-0"
              autoFocus
              autoComplete="off"
              spellCheck="false"
            />
          </>
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-center mt-10 w-full">
            <div className="text-8xl mb-6 animate-bounce">🎓</div>
            <h2 className="text-4xl font-black text-green-500 mb-2">훌륭해요!</h2>
            <p className="text-2xl text-gray-700 font-bold mb-8">
              30글자를 <span className="text-orange-500">{timeTaken}초</span> 만에 다 쳤어요!
            </p>

            <div className="flex gap-4 mb-8">
              <button 
                onClick={restartPractice}
                className="bg-sky-400 hover:bg-sky-500 text-white text-xl font-black px-8 py-4 rounded-full shadow-lg transform hover:-translate-y-1 transition-all"
              >
                🔄 다시 도전
              </button>
              <Link 
                href="/kids/keyboard"
                className="bg-green-400 hover:bg-green-500 text-white text-xl font-black px-8 py-4 rounded-full shadow-lg transform hover:-translate-y-1 transition-all"
              >
                ✅ 다음 단계로
              </Link>
            </div>
            
            <div className="w-full">
              <HighScoreBoard gameKey="basics" unit="초" />
            </div>
          </div>
        )}
      </main>

    </div>
  );
}
