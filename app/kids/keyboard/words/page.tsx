"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import HighScoreBoard, { saveHighScore } from "../../../components/HighScoreBoard";
import { customAlert } from "../../../utils/customAlert";

type GameState = "READY" | "FETCHING" | "PLAYING" | "GAMEOVER";

export default function WordPracticePage() {
  const [gameState, setGameState] = useState<GameState>("READY");
  const [words, setWords] = useState<string[]>([]);
  const [currentWordIndex, setCurrentWordIndex] = useState(0);
  const [inputText, setInputText] = useState("");
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(60);
  
  const [isSuccess, setIsSuccess] = useState(false);
  const [isError, setIsError] = useState(false);
  const [combo, setCombo] = useState(1); 
  
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (gameState === "PLAYING" && timeLeft > 0) {
      timer = setTimeout(() => setTimeLeft((prev) => prev - 1), 1000);
    } else if (gameState === "PLAYING" && timeLeft === 0) {
      handleGameOver();
    }
    return () => clearTimeout(timer);
  }, [gameState, timeLeft]);

  useEffect(() => {
    if (gameState === "PLAYING" && !isSuccess && inputRef.current) {
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [gameState, isSuccess, currentWordIndex]);

  const startGame = async () => {
    setGameState("FETCHING");
    try {
      const res = await fetch("/api/words", { method: "POST" });
      const data = await res.json();
      
      if (data.words && data.words.length > 0) {
        setWords(data.words);
        setScore(0);
        setCombo(1);
        setTimeLeft(60);
        setCurrentWordIndex(0);
        setGameState("PLAYING");
      } else {
        customAlert("AI가 단어를 만들지 못했어요. API 키를 확인해주세요!");
        setGameState("READY");
      }
    } catch (e) {
      customAlert("네트워크 에러가 발생했어요!");
      setGameState("READY");
    }
  };

  const handleGameOver = () => {
    setGameState("GAMEOVER");
    saveHighScore("words", score);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (isSuccess || gameState !== "PLAYING") return;
    setInputText(e.target.value);
    setIsError(false); 
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (isSuccess || gameState !== "PLAYING") return;

    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault(); 
      checkAnswer();
    }
  };

  const checkAnswer = () => {
    const currentWord = words[currentWordIndex];
    const userWord = inputText.trim();

    if (userWord === currentWord) {
      setIsSuccess(true);
      if (inputRef.current) inputRef.current.blur();
      
      setScore((prev) => prev + combo);
      
      setTimeout(() => {
        setIsSuccess(false);
        setInputText("");
        setCombo((prev) => prev + 1); 
        setCurrentWordIndex((prev) => Math.min(prev + 1, words.length - 1));
      }, 800);
    } else {
      setIsError(true);
      setCombo(1); 
      setInputText(""); 
    }
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row items-center justify-center gap-6 p-4 md:p-6 bg-gradient-to-b from-green-100 to-blue-100 overflow-hidden">
      
      <div className="hidden md:block w-72 shrink-0">
        <HighScoreBoard gameKey="words" />
      </div>

      <div className="flex flex-col w-full max-w-2xl">
        <div className="w-full flex justify-between items-center mb-6">
          <Link 
            href="/kids/keyboard"
            className="text-gray-500 hover:text-gray-700 font-bold bg-white/60 px-3 md:px-4 py-2 rounded-full transition-colors shadow-sm"
          >
            ⬅️ 목록으로
          </Link>
          {gameState === "PLAYING" && (
            <div className="bg-yellow-400 text-yellow-900 font-black text-lg md:text-xl px-6 py-2 rounded-full shadow-md flex items-center gap-2">
              🔥 {combo} 콤보 중!
            </div>
          )}
        </div>

      <main className="relative flex flex-col items-center w-full bg-white rounded-[3rem] shadow-2xl p-6 md:p-10 border-8 border-white/50 min-h-[450px]">
        
        {gameState === "READY" && (
          <div className="flex flex-col items-center justify-center h-full text-center mt-6">
            <div className="text-8xl mb-6">⏱️</div>
            <h2 className="text-3xl font-black text-sky-600 mb-2">60초 타자 대결!</h2>
            <p className="text-gray-500 mb-8 font-medium">연속으로 맞히면 보너스 점수가 쭉쭉!<br/>틀리면 보너스가 초기화돼요.</p>
            <button 
              onClick={startGame}
              className="bg-sky-400 hover:bg-sky-500 text-white text-3xl font-black px-12 py-5 rounded-full shadow-lg transform hover:-translate-y-1 transition-all active:scale-95 mb-6"
            >
              ▶️ 게임 시작
            </button>
            <div className="block md:hidden w-full">
              <HighScoreBoard gameKey="words" />
            </div>
          </div>
        )}

        {gameState === "FETCHING" && (
          <div className="flex flex-col items-center justify-center h-full text-center mt-10 animate-pulse">
            <div className="text-8xl mb-6 animate-spin">🤖</div>
            <h2 className="text-3xl font-black text-sky-600 mb-2">로딩 중...</h2>
            <p className="text-gray-500 font-medium">제미나이 AI가 재미있는 단어를<br/>열심히 짓고 있어요!</p>
          </div>
        )}

        {gameState === "PLAYING" && (
          <>
            <div className="w-full flex justify-between items-end mb-4 border-b-2 border-gray-100 pb-4">
              <div className="text-xl font-bold text-gray-500">
                진행: {currentWordIndex + 1}/{words.length}
              </div>
              <div className={`text-4xl font-black ${timeLeft <= 10 ? 'text-red-500 animate-bounce' : 'text-sky-500'}`}>
                ⏳ {timeLeft}초
              </div>
            </div>
            
            <div className="text-6xl md:text-7xl lg:text-8xl font-black text-sky-600 mb-2 tracking-widest text-center word-break-keep-all mt-4">
              {words[currentWordIndex]}
            </div>
            <div className="text-gray-400 font-bold mb-6">(다 치고 스페이스바 또는 엔터!)</div>

            <div className="h-10 mb-4 flex items-center justify-center w-full">
              {isSuccess && (
                <span className="text-2xl text-orange-500 font-extrabold animate-bounce inline-block">
                  🎉 정답! (+{combo}점)
                </span>
              )}
              {isError && (
                <span className="text-2xl text-red-500 font-extrabold animate-shake inline-block">
                  ❌ 앗! 오타가 났어요! 콤보 초기화 ㅠㅠ
                </span>
              )}
            </div>

            <input
              ref={inputRef}
              type="text"
              value={inputText}
              onChange={handleChange}
              onKeyDown={handleKeyDown}
              placeholder="단어 치고 엔터!"
              className={`w-full text-center text-4xl md:text-5xl font-bold text-gray-800 bg-gray-100 border-4 rounded-3xl p-4 md:p-6 focus:outline-none transition-colors placeholder:text-2xl ${isError ? 'border-red-400 bg-red-50' : 'border-gray-200 focus:border-sky-400'}`}
              autoFocus
              autoComplete="off"
              spellCheck="false"
            />
            
            <div className="mt-6 w-full flex justify-between items-center px-4">
              <div className="text-3xl font-black text-orange-400">
                ⭐ {score}점
              </div>
            </div>
          </>
        )}

        {gameState === "GAMEOVER" && (
          <div className="flex flex-col items-center justify-center h-full text-center mt-6">
            <div className="text-8xl mb-6 animate-bounce">🎊</div>
            <h2 className="text-4xl font-black text-orange-500 mb-2">시간 종료!</h2>
            <p className="text-2xl text-gray-700 font-bold mb-6">내 점수는 <span className="text-sky-500">{score}점</span> 이에요!</p>
            
            <button 
              onClick={startGame}
              className="bg-green-400 hover:bg-green-500 text-white text-2xl font-black px-10 py-4 rounded-full shadow-lg transform hover:-translate-y-1 transition-all active:scale-95 mb-6"
            >
              🔄 다시 하기
            </button>
            <div className="block md:hidden w-full">
              <HighScoreBoard gameKey="words" />
            </div>
          </div>
        )}
      </main>
      </div>

    </div>
  );
}
