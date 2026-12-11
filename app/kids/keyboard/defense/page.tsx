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

type Monster = {
  id: number;
  letter: string;
  left: number; // 10 to 80 (%)
  spawnTime: number;
  duration: number; // 밀리초 단위 떨어지는 시간
  isRed: boolean; // 깜짝 레드 몬스터 여부
};

export default function DefenseGamePage() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isGameOver, setIsGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const [hearts, setHearts] = useState(3);
  
  const [monsters, setMonsters] = useState<Monster[]>([]);
  const [lasers, setLasers] = useState<{id: number, left: number}[]>([]); 

  const inputRef = useRef<HTMLInputElement>(null);
  
  // 상태 최신화를 위한 ref
  const scoreRef = useRef(score);
  const isPlayingRef = useRef(isPlaying);
  
  useEffect(() => { scoreRef.current = score; }, [score]);
  useEffect(() => { isPlayingRef.current = isPlaying; }, [isPlaying]);

  // 게임 로직 (CSS 애니메이션으로 브라우저 과부하 방지)
  useEffect(() => {
    if (!isPlaying) return;

    let spawnTimer: NodeJS.Timeout;
    let collisionTimer: NodeJS.Timeout;

    // 1. 몬스터 스폰 루프
    const spawnMonster = () => {
      if (!isPlayingRef.current) return;

      const currentScore = scoreRef.current;
      
      // [난이도 구간별 설정] 특정 점수 도달 시 갑자기 속도와 양이 늘어납니다!
      let duration = 12000; 
      let nextSpawn = 3000; 

      if (currentScore >= 400) {
        duration = 2500; 
        nextSpawn = 500; 
      } else if (currentScore >= 200) {
        duration = 4000; 
        nextSpawn = 900; 
      } else if (currentScore >= 100) {
        duration = 6000; 
        nextSpawn = 1500; 
      } else if (currentScore >= 50) {
        duration = 9000; 
        nextSpawn = 2000; 
      }
      
      const randomLetter = BASICS_LIST[Math.floor(Math.random() * BASICS_LIST.length)];
      const randomLeft = 10 + Math.random() * 70;
      
      // 15% 확률로 깜짝 붉은 몬스터 등장!
      const isRed = Math.random() < 0.15;
      if (isRed) {
        duration = duration * 0.4; 
      }

      setMonsters(prev => [
        ...prev, 
        { id: Date.now() + Math.random(), letter: randomLetter, left: randomLeft, spawnTime: Date.now(), duration, isRed }
      ]);

      spawnTimer = setTimeout(spawnMonster, nextSpawn);
    };

    // 2. 바닥 충돌 감지 루프
    const checkCollision = () => {
      if (!isPlayingRef.current) return;
      
      const now = Date.now();
      setMonsters(prev => {
        let deadCount = 0;
        const aliveMonsters = prev.filter(m => {
          if (now > m.spawnTime + m.duration) {
            deadCount++;
            return false;
          }
          return true;
        });

        if (deadCount > 0) {
          setHearts(h => {
            const nextHearts = h - deadCount;
            if (nextHearts <= 0) {
              setIsPlaying(false);
              setIsGameOver(true);
              saveHighScore("defense", scoreRef.current); // 게임 오버 시 점수 저장!
            }
            return Math.max(0, nextHearts);
          });
        }
        return aliveMonsters;
      });
    };

    spawnMonster();
    collisionTimer = setInterval(checkCollision, 200);

    return () => {
      clearTimeout(spawnTimer);
      clearInterval(collisionTimer);
    };
  }, [isPlaying]);

  // 항상 포커스 유지
  useEffect(() => {
    if (isPlaying && !isGameOver && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isPlaying, isGameOver, monsters]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!isPlaying || isGameOver) return;
    
    const mappedChar = KEY_MAP[e.code];
    if (!mappedChar) return;
    
    e.preventDefault();

    setMonsters(prev => {
      const targetIndex = prev.findIndex(m => m.letter === mappedChar);
      
      if (targetIndex !== -1) {
        const targetMonster = prev[targetIndex];
        
        const newLaser = { id: Date.now() + Math.random(), left: targetMonster.left };
        setLasers(ls => [...ls, newLaser]);
        
        setTimeout(() => {
          setLasers(ls => ls.filter(l => l.id !== newLaser.id));
        }, 200);

        setScore(s => s + (targetMonster.isRed ? 20 : 10));
        return prev.filter((_, i) => i !== targetIndex);
      }
      return prev;
    });
  };

  const startGame = () => {
    setMonsters([]);
    setLasers([]);
    setScore(0);
    setHearts(3);
    setIsGameOver(false);
    setIsPlaying(true);
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row items-center justify-center gap-6 p-2 md:p-6 bg-slate-900 overflow-hidden" onClick={() => inputRef.current?.focus()}>
      
      {/* 랭킹 보드 (PC에서는 왼쪽에 항상 노출) */}
      <div className="hidden md:block w-72 shrink-0 z-20">
        <HighScoreBoard gameKey="defense" />
      </div>

      <div className="flex flex-col w-full max-w-4xl">
        <div className="w-full flex justify-between items-center mb-4 z-20 relative">
          <Link 
            href="/kids/keyboard"
            className="text-white hover:text-gray-300 font-bold bg-white/20 px-3 md:px-4 py-2 rounded-full transition-colors shadow-sm"
          >
            ⬅️ 훈련소로
          </Link>
          <div className="flex gap-4">
            <div className="bg-red-500 text-white font-black text-lg md:text-xl px-4 py-2 rounded-full shadow-lg">
              {'❤️'.repeat(hearts)}{'🖤'.repeat(3 - hearts)}
            </div>
            <div className="bg-purple-500 text-white font-black text-lg md:text-xl px-4 py-2 rounded-full shadow-lg">
              ⭐ {score}점
            </div>
          </div>
        </div>

        <main className="relative flex flex-col w-full max-w-4xl bg-slate-800 rounded-3xl shadow-2xl border-4 border-purple-500/50 h-[70vh] md:h-[600px] overflow-hidden">
          
          <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/stardust.png')] opacity-30"></div>

          {!isPlaying && !isGameOver && (
            <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-slate-900/80 backdrop-blur-sm rounded-3xl text-center p-4">
              <div className="text-8xl mb-6">👾</div>
              <h2 className="text-4xl font-black text-purple-400 mb-4">몬스터 물리치기</h2>
              <p className="text-gray-300 mb-8 font-medium">하늘에서 떨어지는 글자 몬스터를<br/>키보드로 쳐서 레이저로 물리치세요!</p>
              <button 
                onClick={startGame}
                className="bg-purple-500 hover:bg-purple-600 text-white text-3xl font-black px-12 py-5 rounded-full shadow-[0_0_20px_rgba(168,85,247,0.5)] transform hover:scale-105 transition-all"
              >
                ▶️ 우주선 출동!
              </button>
              <div className="mt-8 block md:hidden w-full max-w-xs">
                <HighScoreBoard gameKey="defense" />
              </div>
            </div>
          )}

          {isGameOver && (
            <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-slate-900/90 backdrop-blur-md rounded-3xl text-center p-4">
              <div className="text-8xl mb-6">💥</div>
              <h2 className="text-4xl font-black text-red-500 mb-2">지구를 지키지 못했어요!</h2>
              <p className="text-2xl text-white font-bold mb-8">내 점수: <span className="text-purple-400">{score}점</span></p>
              <button 
                onClick={startGame}
                className="bg-green-500 hover:bg-green-600 text-white text-2xl font-black px-10 py-4 rounded-full shadow-lg transform hover:scale-105 transition-all mb-4"
              >
                🔄 다시 도전하기
              </button>
              <div className="block md:hidden w-full max-w-xs">
                <HighScoreBoard gameKey="defense" />
              </div>
            </div>
          )}

        {/* CSS 애니메이션으로 떨어지는 몬스터들 (브라우저 최적화!) */}
        {monsters.map(m => (
          <div 
            key={m.id}
            className={`absolute flex items-center justify-center w-16 h-16 md:w-20 md:h-20 rounded-full border-4 text-white text-4xl md:text-5xl font-black z-10 animate-pulse ${
              m.isRed 
                ? 'bg-red-600 border-red-300 shadow-[0_0_25px_rgba(220,38,38,1)]' 
                : 'bg-purple-600 border-purple-300 shadow-[0_0_15px_rgba(168,85,247,0.8)]'
            }`}
            style={{ 
              left: `${m.left}%`, 
              top: '-10%', 
              animation: `monster-fall ${m.duration}ms linear forwards` 
            }}
          >
            {m.letter}
            {/* 몬스터 얼굴: 레드는 붉은 도깨비로 더 무섭게! */}
            <div className="absolute -top-10 md:-top-14 text-6xl md:text-[80px] drop-shadow-2xl z-[-1]">
              {m.isRed ? '👹' : '👿'}
            </div>
          </div>
        ))}

        {/* 레이저 이펙트 */}
        {lasers.map(l => (
          <div 
            key={l.id}
            className="absolute w-2 bg-cyan-400 shadow-[0_0_15px_#22d3ee] rounded-full z-0"
            style={{ 
              left: `calc(${l.left}% + 1.8rem)`, 
              bottom: '0', 
              height: '100%',
              animation: 'laser-shoot 0.2s ease-out forwards'
            }} 
          />
        ))}

        <div className="absolute bottom-0 w-full h-4 bg-red-500/50 flex items-center justify-center">
          <div className="w-full h-[2px] bg-red-500 animate-pulse"></div>
        </div>

        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex flex-col items-center z-20">
          <div className="text-6xl filter drop-shadow-[0_0_15px_rgba(34,211,238,0.8)]">🚀</div>
          <input
            ref={inputRef}
            type="text"
            onKeyDown={handleKeyDown}
            className="w-10 h-10 opacity-0 absolute"
            autoFocus
            autoComplete="off"
            spellCheck="false"
          />
        </div>

      </main>
      </div>
    </div>
  );
}
