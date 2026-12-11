"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import HighScoreBoard, { saveHighScore } from "../../../components/HighScoreBoard";

type GameState = "READY" | "PLAYING" | "GAMEOVER";

const TYPING_TEXTS: Record<string, string[]> = {
  "애국가": [
    "동해 물과 백두산이 마르고 닳도록",
    "하느님이 보우하사 우리나라 만세",
    "무궁화 삼천리 화려 강산",
    "대한 사람 대한으로 길이 보전하세",
    "남산 위에 저 소나무 철갑을 두른 듯",
    "바람 서리 불변함은 우리 기상일세",
    "가을 하늘 공활한데 높고 구름 없이",
    "밝은 달은 우리 가슴 일편단심일세",
    "이 기상과 이 맘으로 충성을 다하여",
    "괴로우나 즐거우나 나라 사랑하세"
  ],
  "별 헤는 밤": [
    "계절이 지나가는 하늘에는",
    "가을로 가득 차 있습니다",
    "나는 아무 걱정도 없이",
    "가을 속의 별들을 다 헤일 듯합니다",
    "가슴 속에 하나 둘 새겨지는 별을",
    "이제 다 못 헤는 것은",
    "쉬이 아침이 오는 까닭이요",
    "내일 밤이 남은 까닭이요",
    "아직 나의 청춘이 다하지 않은 까닭입니다",
    "별 하나에 추억과 별 하나에 사랑과",
    "별 하나에 쓸쓸함과 별 하나에 동경과",
    "별 하나에 시와 별 하나에 어머니"
  ],
  "진달래꽃": [
    "나 보기가 역겨워 가실 때에는",
    "말없이 고이 보내 드리오리다",
    "영변에 약산 진달래꽃",
    "아름 따다 가실 길에 뿌리오리다",
    "가시는 걸음 걸음 놓인 그 꽃을",
    "사뿐히 즈려밟고 가시옵소서",
    "나 보기가 역겨워 가실 때에는",
    "죽어도 아니 눈물 흘리오리다"
  ],
  "어린왕자": [
    "내 비밀은 이런 거야 매우 간단한 거지",
    "오로지 마음으로 보아야만 정확하게 볼 수 있어",
    "가장 중요한 것은 눈에는 보이지 않는 법이야",
    "네 장미꽃을 그렇게 소중하게 만든 것은",
    "그 꽃을 위해 네가 소비한 시간이란다",
    "사람들은 이 진리를 잊어버렸어",
    "하지만 너는 그것을 잊어서는 안 돼",
    "너는 네가 길들인 것에 대해 영원히 책임이 있어",
    "너는 네 장미꽃에 대해 책임이 있는 거야"
  ]
};

export default function TypingSpeedPage() {
  const [gameState, setGameState] = useState<GameState>("READY");
  const [selectedGenre, setSelectedGenre] = useState<string>("애국가");
  const [sentences, setSentences] = useState<string[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  
  const [inputText, setInputText] = useState("");
  const [completedLength, setCompletedLength] = useState(0); 
  const [cpm, setCpm] = useState(0); 
  
  const [elapsedSec, setElapsedSec] = useState(0); 
  const [isSuccess, setIsSuccess] = useState(false);
  const [isError, setIsError] = useState(false);
  
  const inputRef = useRef<HTMLInputElement>(null);
  const startTimeRef = useRef<number>(0);

  // 진행 경과 시간 및 실시간 타수 계산
  useEffect(() => {
    let timer: NodeJS.Timeout;
    
    if (gameState === "PLAYING") {
      timer = setInterval(() => {
        const now = Date.now();
        const elapsed = (now - startTimeRef.current) / 1000;
        setElapsedSec(Math.floor(elapsed));
        
        let currentMatchLen = 0;
        const target = sentences[currentIndex] || "";
        for (let i = 0; i < inputText.length; i++) {
          if (inputText[i] === target[i]) {
            currentMatchLen++;
          } else {
            break;
          }
        }
        
        const totalChars = completedLength + currentMatchLen;
        if (elapsed > 2) { 
          const currentCpm = Math.round((totalChars * 2.5) / (elapsed / 60));
          setCpm(currentCpm);
        }

      }, 500);
    }
    
    return () => clearInterval(timer);
  }, [gameState, completedLength, inputText, currentIndex, sentences]);

  useEffect(() => {
    if (gameState === "PLAYING" && !isSuccess && inputRef.current) {
      inputRef.current.focus();
    }
  }, [gameState, isSuccess, currentIndex]);

  const startGame = (genre: string) => {
    setSelectedGenre(genre);
    setSentences(TYPING_TEXTS[genre]);
    setCurrentIndex(0);
    setInputText("");
    setCompletedLength(0);
    setCpm(0);
    setElapsedSec(0);
    setIsSuccess(false);
    setIsError(false);
    startTimeRef.current = Date.now();
    setGameState("PLAYING");
  };

  const handleGameOver = () => {
    setGameState("GAMEOVER");
    // Speed 타수 저장 (높을수록 좋으므로 reverse=false)
    saveHighScore("speed", cpm, false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    const target = sentences[currentIndex]?.trim() || "";
    const input = inputText.trim();

    if (e.key === "Enter" || (e.key === " " && input === target)) {
      e.preventDefault();

      if (input === target) {
        setIsSuccess(true);
        setCompletedLength(prev => prev + target.length);
        
        if (currentIndex + 1 >= sentences.length) {
          setTimeout(() => {
            handleGameOver();
          }, 300);
        } else {
          setTimeout(() => {
            setIsSuccess(false);
            setInputText("");
            setCurrentIndex((prev) => prev + 1);
          }, 300);
        }
      } else {
        setIsError(true);
        setTimeout(() => setIsError(false), 300);
      }
    }
  };

  const targetSentence = sentences[currentIndex] || "";
  const progressPercent = Math.round((currentIndex / sentences.length) * 100) || 0;

  const getRenderedTarget = () => {
    return targetSentence.split("").map((char, idx) => {
      if (idx < inputText.length) {
        const isMatch = inputText[idx] === char;
        return (
          <span key={idx} className={isMatch ? "text-blue-500" : "text-red-500 bg-red-100"}>
            {char}
          </span>
        );
      }
      return <span key={idx} className="text-gray-400">{char}</span>;
    });
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 md:p-6 bg-gradient-to-b from-gray-800 via-gray-900 to-black overflow-hidden relative">
      <div className="absolute inset-0 pointer-events-none opacity-20 mix-blend-overlay bg-[url('https://www.transparenttextures.com/patterns/stardust.png')]"></div>

      <div className="w-full max-w-6xl flex justify-between items-center mb-6 z-10">
        <Link 
          href="/kids/keyboard"
          className="text-white hover:text-gray-300 font-bold bg-white/20 px-4 py-2 rounded-full transition-colors shadow-md"
        >
          ⬅️ 목록으로
        </Link>
        <div className="text-2xl font-black text-white bg-white/20 px-6 py-2 rounded-full shadow-md backdrop-blur-sm">
          🏆 긴 글 타자 속도 측정
        </div>
        {gameState === "PLAYING" && (
          <div className="text-xl font-black text-yellow-400 bg-white/20 px-6 py-2 rounded-full shadow-md backdrop-blur-sm">
            ⏱️ {elapsedSec}초 경과
          </div>
        )}
      </div>

      <main className="relative flex w-full max-w-6xl gap-6 min-h-[500px]">
        
        {/* 플레이 중일 때만 좌측에 명예의 전당 고정 노출 */}
        {(gameState === "PLAYING" || gameState === "GAMEOVER") && (
          <div className="hidden md:flex w-80 flex-col bg-white/10 backdrop-blur-md rounded-[2rem] p-6 shadow-2xl border-4 border-white/20">
            <h2 className="text-xl font-black text-white text-center mb-4 border-b-2 border-white/20 pb-2">명예의 전당 (타수 순위)</h2>
            <HighScoreBoard gameKey="speed" unit="타수" />
            <div className="mt-auto text-center">
              <span className="text-gray-400 font-bold mb-1 block mt-6">나의 현재 타수</span>
              <div className="text-5xl font-black text-white drop-shadow-[0_0_15px_rgba(59,130,246,0.8)]">
                {cpm} <span className="text-xl text-blue-300">타/분</span>
              </div>
            </div>
          </div>
        )}

        <div className={`flex-1 flex flex-col items-center bg-white/10 backdrop-blur-md rounded-[3rem] shadow-2xl p-6 md:p-10 border-8 border-white/20 ${gameState === 'READY' ? 'justify-center py-10' : ''}`}>
          
          {gameState === "READY" && (
            <div className="flex flex-col items-center justify-center text-center w-full max-w-2xl mx-auto">
              <div className="text-7xl mb-6">📚</div>
              <h2 className="text-4xl font-black text-yellow-400 mb-6">긴 글 타자 연습</h2>
              <p className="text-gray-300 mb-10 font-bold text-xl leading-relaxed">
                원하는 장르의 글을 끝까지 정확하게 쳐보세요!<br/>
                가장 높은 타수(CPM)에 도전하세요.
              </p>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full mb-10">
                {Object.keys(TYPING_TEXTS).map(genre => (
                  <button 
                    key={genre}
                    onClick={() => startGame(genre)}
                    className="bg-white/10 hover:bg-yellow-500 hover:text-gray-900 text-white border-2 border-white/20 text-2xl font-black px-8 py-6 rounded-3xl shadow-lg transform hover:-translate-y-1 transition-all active:scale-95"
                  >
                    📖 {genre}
                  </button>
                ))}
              </div>

              <div className="w-full mt-4">
                <HighScoreBoard gameKey="speed" unit="타수" />
              </div>
            </div>
          )}

          {gameState === "PLAYING" && (
            <div className="w-full flex flex-col items-center justify-center flex-1 py-4">
              
              {/* 진행도 바 */}
              <div className="w-full max-w-2xl mb-10">
                <div className="flex justify-between text-yellow-400 font-bold mb-2 text-lg">
                  <span>진행도</span>
                  <span>{progressPercent}%</span>
                </div>
                <div className="w-full bg-gray-700 rounded-full h-4 overflow-hidden border-2 border-gray-600">
                  <div 
                    className="bg-yellow-400 h-full transition-all duration-300"
                    style={{ width: `${progressPercent}%` }}
                  ></div>
                </div>
              </div>

              {/* 다음 문장 미리보기 */}
              <div className="w-full max-w-3xl overflow-hidden text-center text-gray-400 text-xl font-bold mb-4 opacity-50 min-h-[30px] whitespace-nowrap">
                {sentences[currentIndex + 1] || ""}
              </div>

              {/* 목표 문장 */}
              <div className="w-full max-w-3xl text-center bg-gray-900/50 p-6 md:p-8 rounded-3xl shadow-inner mb-6 border-2 border-gray-700 overflow-hidden">
                <p className="text-2xl md:text-3xl lg:text-4xl font-black tracking-wide leading-relaxed whitespace-nowrap">
                  {getRenderedTarget()}
                </p>
              </div>

              {/* 입력창 */}
              <div className={`w-full max-w-3xl transition-transform duration-200 ${isSuccess ? 'scale-110' : ''} ${isError ? 'animate-shake' : ''}`}>
                <input
                  ref={inputRef}
                  type="text"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="문장을 치고 엔터나 스페이스바!"
                  className={`w-full text-center text-3xl md:text-4xl font-black text-gray-800 bg-white/90 border-8 ${isSuccess ? 'border-green-400 bg-green-50 text-green-700' : isError ? 'border-red-400 bg-red-50 text-red-700' : 'border-blue-400'} rounded-full p-6 shadow-xl focus:outline-none focus:border-yellow-400 placeholder:text-gray-400 transition-colors`}
                  autoFocus
                  autoComplete="off"
                  spellCheck="false"
                  disabled={isSuccess}
                />
              </div>
            </div>
          )}

          {gameState === "GAMEOVER" && (
            <div className="flex flex-col items-center justify-center h-full w-full py-10 text-center">
              <div className="text-8xl mb-6">🎉</div>
              <h2 className="text-4xl font-black text-yellow-400 mb-2">테스트 종료!</h2>
              <p className="text-2xl text-gray-300 font-bold mb-8 leading-relaxed">
                선택한 장르 <span className="text-white">[{selectedGenre}]</span> 를 완주했습니다!<br/>
                당신의 타자 속도는 분당 <span className="text-blue-400 text-5xl">{cpm}타</span> 입니다!
              </p>

              <button 
                onClick={() => setGameState("READY")}
                className="bg-yellow-500 hover:bg-yellow-600 text-gray-900 text-2xl font-black px-10 py-4 rounded-full shadow-lg transform hover:-translate-y-1 transition-all active:scale-95 mb-8"
              >
                🔄 다른 글 연습하기
              </button>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
