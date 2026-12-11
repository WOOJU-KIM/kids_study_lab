"use client";

// 나중에 Supabase나 Firebase로 교체하기 쉽게 만든 가상의 데이터베이스 ORM 유틸리티입니다.

export type ActivityLog = {
  id: string;
  childName: string;
  gameKey: string;
  score: number;
  timestamp: number;
  metadata?: string; // 추가 정보 (예: 걸린 시간 등)
};

export type Sticker = {
  id: string;
  childName: string;
  reason: string;
  timestamp: number;
};

// -------------------------
// 1. 가족 관계 (자녀 관리)
// -------------------------
const KEY_MY_CHILDREN = "kids_app_my_children";

export function getMyChildren(): string[] {
  if (typeof window === "undefined") return [];
  return JSON.parse(localStorage.getItem(KEY_MY_CHILDREN) || "[]");
}

export function addChild(childName: string): boolean {
  const children = getMyChildren();
  if (children.includes(childName)) return false; // 이미 있음
  
  children.push(childName);
  localStorage.setItem(KEY_MY_CHILDREN, JSON.stringify(children));
  return true;
}

export function removeChild(childName: string) {
  const children = getMyChildren().filter(c => c !== childName);
  localStorage.setItem(KEY_MY_CHILDREN, JSON.stringify(children));
}

// -------------------------
// 2. 활동 로그 (히스토리)
// -------------------------
const KEY_ACTIVITY_LOGS = "kids_app_activity_logs";

export function getActivityLogs(childName?: string): ActivityLog[] {
  if (typeof window === "undefined") return [];
  const logs: ActivityLog[] = JSON.parse(localStorage.getItem(KEY_ACTIVITY_LOGS) || "[]");
  if (childName) {
    return logs.filter(log => log.childName === childName).sort((a, b) => b.timestamp - a.timestamp);
  }
  return logs.sort((a, b) => b.timestamp - a.timestamp);
}

export function addActivityLog(childName: string, gameKey: string, score: number, metadata?: string) {
  const logs = getActivityLogs();
  const newLog: ActivityLog = {
    id: Date.now().toString() + Math.random().toString(36).substr(2, 5),
    childName,
    gameKey,
    score,
    timestamp: Date.now(),
    metadata
  };
  logs.push(newLog);
  // 최신 100개만 유지 (로컬스토리지 용량 보호)
  if (logs.length > 100) logs.shift();
  localStorage.setItem(KEY_ACTIVITY_LOGS, JSON.stringify(logs));
}

// -------------------------
// 3. 칭찬 스티커 (포도알)
// -------------------------
const KEY_STICKERS = "kids_app_stickers";

export function getStickers(childName: string): Sticker[] {
  if (typeof window === "undefined") return [];
  const stickers: Sticker[] = JSON.parse(localStorage.getItem(KEY_STICKERS) || "[]");
  return stickers.filter(s => s.childName === childName).sort((a, b) => b.timestamp - a.timestamp);
}

export function addSticker(childName: string, reason: string) {
  if (typeof window === "undefined") return;
  const stickers: Sticker[] = JSON.parse(localStorage.getItem(KEY_STICKERS) || "[]");
  const newSticker: Sticker = {
    id: Date.now().toString() + Math.random().toString(36).substr(2, 5),
    childName,
    reason,
    timestamp: Date.now(),
  };
  stickers.push(newSticker);
  localStorage.setItem(KEY_STICKERS, JSON.stringify(stickers));
}
