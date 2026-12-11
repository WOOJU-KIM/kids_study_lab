"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import HighScoreBoard, { saveHighScore } from "../../../components/HighScoreBoard";
import { customAlert } from "../../../utils/customAlert";

type GameState = "READY" | "FETCHING" | "PLAYING" | "GAMEOVER";

export default function SentencePracticePage() {
  const [gameState, setGameState] = useState<GameState>("READY");
  const [sentences, setSentences] = useState<string[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [inputText, setInputText] = useState("");
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(90); // 문장이니까 90초
  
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
  }, [gameState, isSuccess, currentIndex]);

  const startGame = async () => {
    setGameState("FETCHING");
    try {
      const res = await fetch("/api/sentences", { method: "POST" });
      const data = await res.json();
      
      if (data.sentences && data.sentences.length > 0) {
        setSentences(data.sentences);
        setScore(0);
        setCombo(1);
        setTimeLeft(90);
        setCurrentIndex(0);
        setGameState("PLAYING");
      } else {
        customAlert("AI가 문장을 만들지 못했어요. API 키를 확인해주세요!");
        setGameState("READY");
      }
    } catch (e) {
      customAlert("네트워크 에러가 발생했어요!");
      setGameState("READY");
    }
  };

  const handleGameOver = () => {
    setGameState("GAMEOVER");
    saveHighScore("sentences", score);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (isSuccess || gameState !== "PLAYING") return;
    setInputText(e.target.value);
    setIsError(false); 
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (isSuccess || gameState !== "PLAYING") return;

    if (e.key === "Enter") {
      e.preventDefault(); 
      checkAnswer();
    } else if (e.key === " ") {
      // 띄어쓰기를 입력했을 때, 이미 문장이 완성된 상태라면 엔터처럼 제출 처리!
      const currentSentence = sentences[currentIndex];
      const userSentence = inputText.trim();
      if (userSentence === currentSentence) {
        e.preventDefault();
        checkAnswer();
      }
    }
  };

  const checkAnswer = () => {
    const currentSentence = sentences[currentIndex];
    const userSentence = inputText.trim();

    if (userSentence === currentSentence) {
      setIsSuccess(true);
      if (inputRef.current) inputRef.current.blur();
      
      // 긴 문장이므로 기본 점수를 높게 줄 수 있지만, 콤보는 그대로 적용
      setScore((prev) => prev + combo * 2);
      
      setTimeout(() => {
        setIsSuccess(false);
        setInputText("");
        setCombo((prev) => prev + 1); 
        setCurrentIndex((prev) => Math.min(prev + 1, sentences.length - 1));
      }, 1000);
    } else {
      setIsError(true);
      setCombo(1); 
      // 긴 문장이므로 틀렸다고 입력창을 다 비우지는 않음! (아이들 배려)
    }
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row items-center justify-center gap-6 p-4 md:p-6 bg-gradient-to-b from-purple-100 to-pink-100 overflow-hidden">
      
      <div className="hidden md:block w-72 shrink-0">
        <HighScoreBoard gameKey="sentences" />
      </div>

      <div className="flex flex-col w-full max-w-4xl">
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
            <div className="text-8xl mb-6">📝</div>
            <h2 className="text-3xl font-black text-purple-600 mb-2">90초 문장 쓰기</h2>
            <p className="text-gray-500 mb-8 font-medium">띄어쓰기를 지켜서 긴 문장을 써봐요!<br/>틀려도 괜찮아요, 이어서 쓰면 된답니다.</p>
            <button 
              onClick={startGame}
              className="bg-purple-400 hover:bg-purple-500 text-white text-3xl font-black px-12 py-5 rounded-full shadow-lg transform hover:-translate-y-1 transition-all active:scale-95 mb-6"
            >
              ▶️ 게임 시작
            </button>
            <div className="block md:hidden w-full">
              <HighScoreBoard gameKey="sentences" />
            </div>
          </div>
        )}

        {gameState === "FETCHING" && (
          <div className="flex flex-col items-center justify-center h-full text-center mt-10 animate-pulse">
            <div className="text-8xl mb-6 animate-spin">🤖</div>
            <h2 className="text-3xl font-black text-purple-600 mb-2">문장 만드는 중..</h2>
            <p className="text-gray-500 font-medium">똑똑이 AI가 띄어쓰기 연습용 문장을<br/>열심히 짓고 있어요!</p>
          </div>
        )}

        {gameState === "PLAYING" && (
          <>
            <div className="w-full flex justify-between items-end mb-4 border-b-2 border-gray-100 pb-4">
              <div className="text-xl font-bold text-gray-500">
                진행: {currentIndex + 1}/{sentences.length}
              </div>
              <div className={`text-4xl font-black ${timeLeft <= 10 ? 'text-red-500 animate-bounce' : 'text-purple-500'}`}>
                ⏳ {timeLeft}초
              </div>
            </div>
            
            {/* 긴 문장 출력을 위한 사이즈 최적화 */}
            <div className="text-3xl md:text-5xl lg:text-5xl font-black text-purple-600 mb-2 tracking-wide text-center word-break-keep-all mt-4 px-4 leading-relaxed">
              {sentences[currentIndex]}
            </div>
            <div className="text-gray-400 font-bold mb-6 text-sm">(다 치고 엔터나 스페이스바를 누르세요!)</div>

            <div className="h-10 mb-4 flex items-center justify-center w-full">
              {isSuccess && (
                <span className="text-2xl text-orange-500 font-extrabold animate-bounce inline-block">
                  🎉 정답! (+{combo * 2}점)
                </span>
              )}
              {isError && (
                <span className="text-xl text-red-500 font-extrabold animate-shake inline-block bg-red-50 px-4 py-1 rounded-full">
                  ⚠️ 오타가 있거나 띄어쓰기가 틀렸어요! 다시 확인해봐요.
                </span>
              )}
            </div>

            <input
              ref={inputRef}
              type="text"
              value={inputText}
              onChange={handleChange}
              onKeyDown={handleKeyDown}
              placeholder="위 문장을 똑같이 써보세요!"
              className={`w-full text-center text-3xl md:text-4xl font-bold text-gray-800 bg-gray-100 border-4 rounded-3xl p-4 md:p-6 focus:outline-none transition-colors placeholder:text-xl ${isError ? 'border-red-400 bg-red-50' : 'border-gray-200 focus:border-purple-400'}`}
              autoFocus
              autoComplete="off"
              spellCheck="false"
            />
            
            <div className="mt-6 w-full flex justify-between items-center px-4">
              <div className="text-3xl font-black text-orange-400">
                점수 {score}점
              </div>
            </div>
          </>
        )}

        {gameState === "GAMEOVER" && (
          <div className="flex flex-col items-center justify-center h-full text-center mt-6">
            <div className="text-8xl mb-6 animate-bounce">⏱️</div>
            <h2 className="text-4xl font-black text-orange-500 mb-2">시간 종료!</h2>
            <p className="text-2xl text-gray-700 font-bold mb-6">내 점수는 <span className="text-purple-500">{score}점</span> 이에요!</p>
            
            <button 
              onClick={startGame}
              className="bg-green-400 hover:bg-green-500 text-white text-2xl font-black px-10 py-4 rounded-full shadow-lg transform hover:-translate-y-1 transition-all active:scale-95 mb-6"
            >
              🔄 다시 하기
            </button>
            <div className="block md:hidden w-full">
              <HighScoreBoard gameKey="sentences" />
            </div>
          </div>
        )}
      </main>
      </div>

    </div>
  );
}
