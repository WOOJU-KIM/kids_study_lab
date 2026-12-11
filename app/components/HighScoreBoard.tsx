"use client";
import { useEffect, useState } from "react";
import { customAlert } from "../utils/customAlert";
import { addActivityLog } from "../utils/dbStore";

export type ScoreEntry = { name: string; score: number };

// 점수 저장 함수 (각 게임 종료 시 호출)
export function saveHighScore(gameKey: string, score: number, reverse: boolean = false) {
  if (typeof window === "undefined") return [];
  
  const name = localStorage.getItem("kids_app_userId");
  
  if (!name) {
    customAlert("현재 접속중인 아이를 알 수 없어요. 첫 화면으로 돌아가서 닉네임을 다시 입력해주세요.").then(() => {
      window.location.href = "/"; // 첫 화면으로 강제 이동
    });
    return [];
  }
  
  // 활동 로그(히스토리) 기록
  addActivityLog(name, gameKey, score, reverse ? "초" : "점");
  
  const saved = JSON.parse(localStorage.getItem(`highscores_${gameKey}`) || "[]") as ScoreEntry[];
  
  saved.push({ name, score });
  
  // reverse가 true면 숫자가 낮은게 1등 (예: 걸린 시간), false면 숫자가 높은게 1등 (예: 점수)
  if (reverse) {
    saved.sort((a, b) => a.score - b.score);
  } else {
    saved.sort((a, b) => b.score - a.score);
  }
  
  // 같은 닉네임은 최고 기록 1개만 남기기 (이미 정렬되어 있으므로 첫번째 등장하는게 최고기록)
  const unique: ScoreEntry[] = [];
  const seen = new Set();
  for (const s of saved) {
    if (!seen.has(s.name)) {
      seen.add(s.name);
      unique.push(s);
    }
  }
  
  const top3 = unique.slice(0, 3);
  localStorage.setItem(`highscores_${gameKey}`, JSON.stringify(top3));
  return top3;
}

export default function HighScoreBoard({ gameKey, unit = "점" }: { gameKey: string, unit?: string }) {
  const [scores, setScores] = useState<ScoreEntry[]>([]);
  const [currentUserName, setCurrentUserName] = useState<string | null>(null);

  // 1초마다 점수 갱신 (다마고치처럼 실시간으로 점수가 오를 수 있음)
  useEffect(() => {
    setCurrentUserName(localStorage.getItem("kids_app_userId"));

    const loadScores = () => {
      const saved = JSON.parse(localStorage.getItem(`highscores_${gameKey}`) || "[]");
      setScores(saved);
    };
    
    loadScores(); // 초기 로드
    const interval = setInterval(loadScores, 1000);
    return () => clearInterval(interval);
  }, [gameKey]);

  if (scores.length === 0) return (
    <div className="bg-white/80 p-4 rounded-2xl shadow-sm border-2 border-yellow-300 w-full max-w-xs mx-auto mt-4 text-center">
      <h3 className="text-xl font-bold text-yellow-600 mb-2">🏆 명예의 전당 🏆</h3>
      <p className="text-gray-500 font-medium">아직 기록이 없어요!<br/>첫번째 1등에 도전하세요!</p>
    </div>
  );

  return (
    <div className="bg-white/90 p-4 rounded-2xl shadow-md border-4 border-yellow-300 w-full max-w-xs mx-auto mt-4 text-center transform hover:scale-105 transition-transform z-50 relative">
      <h3 className="text-xl font-black text-yellow-600 mb-2 drop-shadow-sm">🏆 명예의 전당 TOP 3 🏆</h3>
      <ul className="space-y-2">
        {scores.map((s, i) => {
          const isMe = s.name === currentUserName;
          return (
            <li key={i} className={`flex justify-between items-center text-lg font-bold text-gray-700 bg-white p-2 rounded-xl border-2 shadow-sm transition-colors ${isMe ? 'border-sky-400 bg-sky-50' : 'border-gray-100'}`}>
              <span className="flex items-center gap-2">
                <span className="text-2xl">{i === 0 ? '🥇' : i === 1 ? '🥈' : '🥉'}</span>
                <span>{s.name}</span>
                {isMe && (
                  <span className="bg-sky-500 text-white text-xs px-2 py-0.5 rounded-full whitespace-nowrap shadow-sm">나</span>
                )}
              </span>
              <span className="text-purple-600 font-black">{s.score}{unit}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
