"use client";

export type Mail = {
  id: string;
  from: string;
  to: string; // "부모님" 또는 아이의 닉네임
  content: string;
  date: number;
  read: boolean;
};

const STORAGE_KEY = "kids_app_mails";

export function getMails(): Mail[] {
  if (typeof window === "undefined") return [];
  return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
}

export function saveMail(mail: Omit<Mail, "id" | "date" | "read">) {
  const mails = getMails();
  const newMail: Mail = {
    ...mail,
    id: Date.now().toString() + Math.random().toString(36).substring(2, 5),
    date: Date.now(),
    read: false,
  };
  mails.push(newMail);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(mails));
}

export function markAsRead(id: string) {
  const mails = getMails();
  const index = mails.findIndex(m => m.id === id);
  if (index !== -1) {
    mails[index].read = true;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(mails));
  }
}
