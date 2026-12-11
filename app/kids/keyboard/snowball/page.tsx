"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import HighScoreBoard, { saveHighScore } from "../../../components/HighScoreBoard";
import { customAlert } from "../../../utils/customAlert";

type GameState = "READY" | "FETCHING" | "PLAYING" | "GAMEOVER";

type MonsterType = "NORMAL" | "BOSS";
type Monster = {
  id: number;
  text: string;
  type: MonsterType;
  hp: number;
  maxHp: number;
  x: number; // percentage
  y: number; // percentage
  speed: number;
  isHit?: boolean;
};

type Snowball = {
  id: number;
  startX: number;
  startY: number;
  targetX: number;
  targetY: number;
  isEnemy: boolean;
  targetId?: number;
};

const SnowballEffect = ({ snowball, onComplete, onHit }: { snowball: Snowball; onComplete: (id: number) => void; onHit?: (id: number) => void }) => {
  const [pos, setPos] = useState({ x: snowball.startX, y: snowball.startY });
  
  useEffect(() => {
    const t = setTimeout(() => {
      setPos({ x: snowball.targetX, y: snowball.targetY });
    }, 20);
    
    const end = setTimeout(() => {
      if (snowball.targetId && onHit) {
        onHit(snowball.targetId);
      }
      onComplete(snowball.id);
    }, 500); // 500ms 로 눈덩이 비행 시간 증가
    
    return () => {
      clearTimeout(t);
      clearTimeout(end);
    };
  }, [snowball]);

  return (
    <div 
      className="absolute text-3xl z-50 transition-all duration-500 ease-linear drop-shadow-md"
      style={{ left: `${pos.x}%`, bottom: `${pos.y}%` }}
    >
      {snowball.isEnemy ? '🔥' : '❄️'}
    </div>
  );
};

export default function SnowballDefensePage() {
  const [gameState, setGameState] = useState<GameState>("READY");
  const [words, setWords] = useState<string[]>([]);
  
  const [monsters, setMonsters] = useState<Monster[]>([]);
  const [snowballs, setSnowballs] = useState<Snowball[]>([]);
  
  const [score, setScore] = useState(0);
  const [hp, setHp] = useState(5);
  const [inputText, setInputText] = useState("");
  const [isThrowing, setIsThrowing] = useState(false);
  
  const inputRef = useRef<HTMLInputElement>(null);

  // 실시간 상태 접근을 위한 Ref
  const monstersRef = useRef<Monster[]>([]);
  const hpRef = useRef(5);
  const scoreRef = useRef(0);
  const wordsRef = useRef<string[]>([]);
  const isFetchingWordsRef = useRef<boolean>(false);

  useEffect(() => { monstersRef.current = monsters; }, [monsters]);
  useEffect(() => { hpRef.current = hp; }, [hp]);
  useEffect(() => { scoreRef.current = score; }, [score]);

  const startGame = async () => {
    setGameState("FETCHING");
    try {
      const res = await fetch("/api/words", { method: "POST" });
      const data = await res.json();
      
      if (data.words && data.words.length > 0) {
        setWords(data.words);
        wordsRef.current = data.words;
        setScore(0);
        scoreRef.current = 0;
        setHp(5);
        hpRef.current = 5;
        setMonsters([]);
        monstersRef.current = [];
        setSnowballs([]);
        setInputText("");
        setIsThrowing(false);
        setGameState("PLAYING");
      } else {
        customAlert("단어를 불러오지 못했어요!");
        setGameState("READY");
      }
    } catch (e) {
      customAlert("네트워크 에러가 발생했어요!");
      setGameState("READY");
    }
  };

  const handleGameOver = () => {
    setGameState("GAMEOVER");
    saveHighScore("snowball", score);
  };

  // 게임 루프 (안전한 setInterval 사용)
  useEffect(() => {
    if (gameState !== "PLAYING") return;
    
    let spawnTimer = 0;
    let bossAttackTimer = 0;
    let lastTime = Date.now();

    const interval = setInterval(() => {
      const now = Date.now();
      const delta = (now - lastTime) / 1000;
      lastTime = now;
      
      let currentMonsters = [...monstersRef.current];
      let currentHp = hpRef.current;
      let hpDamage = 0;
      let currentScore = scoreRef.current;
      
      // 난이도 계수 (점수가 오를수록 증가)
      const diffMultiplier = 1 + (currentScore / 1000); 
      const spawnInterval = Math.max(0.8, 2.5 / diffMultiplier);
      const bossAttackInterval = Math.max(1.5, 4.0 / diffMultiplier);
      const bossAttackRange = Math.min(95, 70 + (currentScore / 40));
      const bossSpawnChance = Math.min(0.35, 0.15 * diffMultiplier);
      
      // 1. 몬스터 왼쪽으로 이동
      currentMonsters = currentMonsters.map(m => {
        // 맞은 상태(isHit)면 눈덩이를 맞을 때까지 잠시 제자리에 기절(얼어붙음)
        if (m.isHit) {
          return { ...m };
        }
        
        const mNewX = m.x - (m.speed * delta);
        if (mNewX <= 15) { 
          hpDamage += (m.type === "BOSS" ? 3 : 1);
          return null;
        }
        return { ...m, x: mNewX };
      }).filter(Boolean) as Monster[];
      
      if (hpDamage > 0) {
        currentHp = Math.max(0, currentHp - hpDamage);
        hpRef.current = currentHp;
        setHp(currentHp);
      }

      // 2. 몬스터 스폰
      spawnTimer += delta;
      if (spawnTimer > spawnInterval) {
        spawnTimer = 0;
        
        let newWord = "겨울";
        if (wordsRef.current.length > 0) {
          const randomIndex = Math.floor(Math.random() * wordsRef.current.length);
          newWord = wordsRef.current[randomIndex];
          wordsRef.current.splice(randomIndex, 1); // 사용한 단어 풀에서 제거
        }
        
        // 단어 풀이 20개 미만으로 떨어지면 백그라운드에서 실시간 보충 (AI 호출)
        if (wordsRef.current.length < 20 && !isFetchingWordsRef.current) {
          isFetchingWordsRef.current = true;
          fetch("/api/words", { method: "POST" })
            .then(res => res.json())
            .then(data => {
              if (data.words && data.words.length > 0) {
                // 기존 풀에 없는 단어만 추가하여 중복 방지
                const newWords = data.words.filter((w: string) => !wordsRef.current.includes(w));
                wordsRef.current = [...wordsRef.current, ...newWords];
              }
            })
            .catch(console.error)
            .finally(() => {
              isFetchingWordsRef.current = false;
            });
        }

        const isBoss = Math.random() < bossSpawnChance;
        
        currentMonsters.push({
          id: Date.now() + Math.random(),
          text: newWord,
          type: isBoss ? "BOSS" : "NORMAL",
          hp: isBoss ? 3 : 1,
          maxHp: isBoss ? 3 : 1,
          x: 100,
          y: 20 + Math.random() * 50,
          speed: isBoss ? 2 * diffMultiplier : (4 + Math.random() * 4) * diffMultiplier,
          isHit: false
        });
      }
      
      // 3. 보스 원거리 공격
      bossAttackTimer += delta;
      if (bossAttackTimer > bossAttackInterval) {
         bossAttackTimer = 0;
         const bosses = currentMonsters.filter(m => m.type === "BOSS" && !m.isHit);
         if (bosses.length > 0) {
           bosses.forEach(boss => {
             if (boss.x < bossAttackRange) {
               setSnowballs(sb => [...sb, {
                 id: Date.now() + Math.random(),
                 startX: boss.x, startY: boss.y,
                 targetX: 10, targetY: 25,
                 isEnemy: true
               }]);
               
               setTimeout(() => {
                 if (hpRef.current > 0) {
                   const nextHp = Math.max(0, hpRef.current - 1);
                   hpRef.current = nextHp;
                   setHp(nextHp);
                 }
               }, 500); // 500ms 로 시간 통일
             }
           });
         }
      }
      
      setMonsters(currentMonsters);
    }, 50);
    
    return () => clearInterval(interval);
  }, [gameState]);

  useEffect(() => {
    if (hp <= 0 && gameState === "PLAYING") {
      handleGameOver();
    }
  }, [hp, gameState]);

  // 눈덩이가 실제로 몬스터에 도달했을 때 호출되는 함수
  const handleHit = (targetId: number) => {
    let freshMonsters = [...monstersRef.current];
    const freshIdx = freshMonsters.findIndex(m => m.id === targetId);
    
    if (freshIdx !== -1) {
      const freshTarget = freshMonsters[freshIdx];
      
      if (freshTarget.type === "BOSS") {
        freshTarget.hp -= 1;
        if (freshTarget.hp <= 0) {
           setScore(s => s + 50);
           freshMonsters.splice(freshIdx, 1);
        } else {
           freshTarget.text = words[Math.floor(Math.random() * words.length)] || "겨울";
           freshTarget.isHit = false; // 스턴 해제
           setScore(s => s + 10);
        }
      } else {
        setScore(s => s + 10);
        freshMonsters.splice(freshIdx, 1);
      }
      
      monstersRef.current = freshMonsters; // 즉시 동기화
      setMonsters(freshMonsters);
    }
  };

  const checkAnswer = () => {
    const text = inputText.trim();
    if (!text) return;
    
    let currentMonsters = [...monstersRef.current];
    currentMonsters.sort((a, b) => a.x - b.x);
    const targetIdx = currentMonsters.findIndex(m => m.text === text && !m.isHit);
    
    if (targetIdx !== -1) {
      const target = currentMonsters[targetIdx];
      const targetId = target.id;
      
      setIsThrowing(true);
      setTimeout(() => setIsThrowing(false), 300);

      // 몬스터 즉시 기절(스턴) 처리 및 텍스트 변경
      const updatedMonsters = currentMonsters.map(m => 
        m.id === targetId ? { ...m, isHit: true, text: "💥" } : m
      );
      
      monstersRef.current = updatedMonsters; // 즉시 동기화
      setMonsters(updatedMonsters);
      setInputText(""); // 입력창 비우기

      // 눈덩이 발사! (도달 시점(500ms)에 handleHit 호출)
      setSnowballs(sb => [...sb, {
        id: Date.now() + Math.random(),
        startX: 10, startY: 25,
        targetX: target.x, targetY: target.y,
        isEnemy: false,
        targetId: targetId
      }]);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (gameState !== "PLAYING") return;
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      checkAnswer();
    }
  };

  useEffect(() => {
    if (gameState === "PLAYING" && inputRef.current) {
      // Avoid stealing focus aggressively if they are typing, but refocus if blurred
      if (document.activeElement !== inputRef.current) {
        inputRef.current.focus();
      }
    }
  }, [gameState, snowballs]); 

  const removeSnowball = (id: number) => {
    setSnowballs(prev => prev.filter(s => s.id !== id));
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 md:p-6 bg-gradient-to-b from-blue-300 via-blue-100 to-white overflow-hidden relative">
      
      {/* 눈 내리는 배경 효과 (CSS) */}
      <div className="absolute inset-0 pointer-events-none opacity-40 mix-blend-overlay bg-[url('https://www.transparenttextures.com/patterns/snow.png')]"></div>

      <div className="w-full max-w-5xl flex justify-between items-center mb-4 z-10">
        <Link 
          href="/kids/keyboard"
          className="text-white hover:text-blue-100 font-bold bg-blue-500/80 px-4 py-2 rounded-full transition-colors shadow-md"
        >
          ⬅️ 목록으로
        </Link>
        <div className="text-3xl font-black text-blue-800 bg-white/80 px-6 py-2 rounded-full shadow-md">
          눈싸움 게임 ⛄
        </div>
        <div className="text-3xl font-black text-orange-500 bg-white/80 px-6 py-2 rounded-full shadow-md">
          {score}점
        </div>
      </div>

      <main className="relative flex flex-col w-full max-w-5xl bg-white/40 backdrop-blur-sm rounded-[3rem] shadow-2xl border-8 border-white min-h-[600px] overflow-hidden">
        
        {/* 방어선 (15%) */}
        <div className="absolute left-[15%] top-0 bottom-0 w-2 bg-white/50 border-l-4 border-dashed border-blue-200 z-10" />

        {gameState === "READY" && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-white/80 z-50 rounded-[2.5rem]">
            <div className="text-8xl mb-6">⛄</div>
            <h2 className="text-4xl font-black text-blue-600 mb-2">단어 눈싸움 방어전!</h2>
            <p className="text-gray-600 mb-8 font-bold text-xl text-center leading-relaxed">
              괴물들이 발 밑에 단어를 달고 쳐들어와요!<br/>
              단어를 빠르게 쳐서 눈송이로 물리치세요.<br/>
              <span className="text-red-500">거대한 공룡 대장(🦖)은 여러 번 맞춰야 하고 불을 쏩니다!</span>
            </p>
            <button 
              onClick={startGame}
              className="bg-blue-500 hover:bg-blue-600 text-white text-3xl font-black px-12 py-5 rounded-full shadow-lg transform hover:-translate-y-1 transition-all active:scale-95 mb-6"
            >
              ▶️ 눈싸움 시작!
            </button>
            <HighScoreBoard gameKey="snowball" />
          </div>
        )}

        {gameState === "FETCHING" && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-white/80 z-50 rounded-[2.5rem]">
            <div className="text-8xl mb-6 animate-spin">❄️</div>
            <h2 className="text-3xl font-black text-blue-600 mb-2">눈 뭉치는 중..</h2>
          </div>
        )}

        {gameState === "PLAYING" && (
          <>
            {/* 고양이 플레이어 */}
            <div className="absolute left-[5%] bottom-[20%] flex flex-col items-center z-30">
              <div className="relative w-40 h-40 md:w-56 md:h-56 mb-2 flex justify-center items-end">
                <img 
                  src="/cat_ready.png" 
                  alt="대기" 
                  className={`absolute bottom-0 h-full w-auto object-bottom drop-shadow-2xl transition-opacity duration-75 transform scale-x-[1.15] origin-bottom ${isThrowing ? 'opacity-0' : 'opacity-100'}`} 
                />
                <img 
                  src="/cat_throw.png" 
                  alt="던지기" 
                  className={`absolute bottom-0 h-[70%] w-auto object-bottom drop-shadow-2xl transition-opacity duration-75 ${isThrowing ? 'opacity-100' : 'opacity-0'}`} 
                />
              </div>
              
              {/* 체력바 */}
              <div className="flex gap-1 bg-white/80 px-3 py-1 rounded-full shadow-sm border-2 border-red-200 -mt-2 z-10">
                {Array.from({length: 5}).map((_, i) => (
                  <span key={i} className={`text-xl ${i < hp ? '' : 'grayscale opacity-30'}`}>❤️</span>
                ))}
              </div>
            </div>

            {/* 몬스터들 렌더링 */}
            {monsters.map(m => (
              <div 
                key={m.id} 
                className="absolute flex flex-col items-center"
                style={{ left: `${m.x}%`, bottom: `${m.y}%` }}
              >
                <div className={`mb-2 drop-shadow-2xl ${m.type === 'BOSS' ? 'animate-bounce text-[5rem] md:text-[6.5rem]' : 'text-6xl animate-pulse'}`}>
                  {m.type === "BOSS" ? "🦖" : "🧟"}
                </div>
                <div className={`px-4 py-1 rounded-full font-black text-xl border-4 shadow-sm whitespace-nowrap ${m.type === 'BOSS' ? 'bg-red-100 text-red-600 border-red-300' : 'bg-white text-gray-700 border-gray-300'}`}>
                   {m.text}
                </div>
                {m.type === "BOSS" && (
                   <div className="flex gap-1 mt-1 bg-white/80 px-2 py-0.5 rounded-full">
                     {Array.from({length: m.hp}).map((_,i) => <span key={i} className="text-sm">🩸</span>)}
                   </div>
                )}
              </div>
            ))}

            {/* 눈덩이 효과 렌더링 */}
            {snowballs.map(sb => (
              <SnowballEffect key={sb.id} snowball={sb} onComplete={removeSnowball} onHit={handleHit} />
            ))}

            {/* 입력창 (하단 중앙 고정) */}
            <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 w-full max-w-lg z-40 px-4">
              <input
                ref={inputRef}
                type="text"
                value={inputText}
                onChange={e => setInputText(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="단어를 치고 엔터/스페이스!"
                className="w-full text-center text-3xl font-black text-blue-900 bg-white/90 border-8 border-blue-300 rounded-full p-4 shadow-xl focus:outline-none focus:border-blue-500 placeholder:text-blue-300"
                autoFocus
                autoComplete="off"
                spellCheck="false"
              />
            </div>
          </>
        )}

        {gameState === "GAMEOVER" && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-white/90 z-50 rounded-[2.5rem]">
            <div className="text-8xl mb-6">😭</div>
            <h2 className="text-4xl font-black text-red-500 mb-2">게임 오버!</h2>
            <p className="text-2xl text-gray-700 font-bold mb-6">눈싸움에서 달성한 점수: <span className="text-blue-600">{score}점</span></p>
            
            <button 
              onClick={startGame}
              className="bg-green-500 hover:bg-green-600 text-white text-2xl font-black px-10 py-4 rounded-full shadow-lg transform hover:-translate-y-1 transition-all active:scale-95 mb-6"
            >
              🔄 다시 도전하기
            </button>
            <HighScoreBoard gameKey="snowball" />
          </div>
        )}
      </main>
    </div>
  );
}
