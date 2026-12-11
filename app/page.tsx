"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { customAlert } from "./utils/customAlert";

const STORAGE_KEY_USER_ID = "kids_app_userId";
const STORAGE_KEY_USER_LIST = "kids_app_user_list";

type ViewMode = "confirm" | "select" | "create";

export default function Home() {
  const router = useRouter(); 
  const [savedId, setSavedId] = useState<string | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  
  const [mode, setMode] = useState<ViewMode>("create");
  const [inputId, setInputId] = useState("");
  const [userList, setUserList] = useState<string[]>([]);

  useEffect(() => {
    const list = JSON.parse(localStorage.getItem(STORAGE_KEY_USER_LIST) || "[]");
    setUserList(list);

    const id = localStorage.getItem(STORAGE_KEY_USER_ID);
    if (id) {
      setSavedId(id);
      setMode("confirm");
    } else {
      if (list.length > 0) {
        setMode("select");
      } else {
        setMode("create");
      }
    }
    
    setIsLoaded(true);
  }, []);

  const handleConfirm = () => {
    router.push("/dashboard");
  };

  const handleNotMe = () => {
    setSavedId(null);
    setInputId("");
    localStorage.removeItem(STORAGE_KEY_USER_ID);
    
    if (userList.length > 0) {
      setMode("select");
    } else {
      setMode("create");
    }
  };

  const handleSelectExistingUser = (name: string) => {
    localStorage.setItem(STORAGE_KEY_USER_ID, name);
    setSavedId(name);
    router.push("/dashboard");
  };

  const handleStart = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    
    const trimmedId = inputId.trim();
    if (!trimmedId) {
      await customAlert("이름을 입력해주세요!");
      return;
    }
    
    if (userList.includes(trimmedId)) {
      await customAlert(`"${trimmedId}"(은)는 이미 있는 이름이에요!\n뒤로 돌아가서 프로필을 선택하거나 다른 이름을 적어주세요.`);
      return;
    }
    
    const newList = [...userList, trimmedId];
    setUserList(newList);
    localStorage.setItem(STORAGE_KEY_USER_LIST, JSON.stringify(newList));
    
    localStorage.setItem(STORAGE_KEY_USER_ID, trimmedId);
    setSavedId(trimmedId);
    
    router.push("/dashboard");
  };

  if (!isLoaded) return <div className="min-h-screen bg-amber-50" />;

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-amber-50">
      <header className="text-center mb-10">
        <h1 className="text-4xl md:text-5xl font-extrabold text-orange-500 mb-4 drop-shadow-sm">
          신나는 배움 놀이터! 🎨
        </h1>
      </header>

      <main className="w-full max-w-md bg-white rounded-3xl shadow-xl p-8 text-center min-h-[300px] flex flex-col justify-center">
        
        {mode === "confirm" && (
          <div className="flex flex-col gap-6 animate-fade-in">
            <h2 className="text-2xl font-bold text-gray-700">
              <span className="text-blue-500 text-3xl">{savedId}</span> 님이 맞으신가요?
            </h2>
            <div className="flex flex-col gap-3">
              <button
                onClick={handleConfirm}
                className="w-full py-4 bg-sky-400 hover:bg-sky-500 text-white rounded-2xl font-bold text-xl transition-all active:scale-95 shadow-md"
              >
                응! 맞아!
              </button>
              <button
                onClick={handleNotMe}
                className="w-full py-4 bg-gray-200 hover:bg-gray-300 text-gray-600 rounded-2xl font-bold text-lg transition-all active:scale-95"
              >
                아니오, 다른 사람이에요
              </button>
            </div>
          </div>
        )}

        {mode === "select" && (
          <div className="flex flex-col gap-6 animate-fade-in">
            <h2 className="text-2xl font-bold text-gray-700 mb-2">누가 플레이할 건가요?</h2>
            
            <div className="flex flex-wrap justify-center gap-3">
              {userList.map((user) => (
                <button
                  key={user}
                  onClick={() => handleSelectExistingUser(user)}
                  className="bg-sky-100 hover:bg-sky-200 text-sky-700 border-2 border-sky-300 px-6 py-3 rounded-full font-black text-xl transition-transform hover:scale-105 shadow-sm"
                >
                  {user}
                </button>
              ))}
            </div>

            <div className="mt-4 pt-6 border-t-2 border-gray-100">
              <button
                onClick={() => setMode("create")}
                className="w-full py-4 bg-orange-100 hover:bg-orange-200 text-orange-600 rounded-2xl font-bold text-lg transition-all active:scale-95 border-2 border-orange-300"
              >
                ➕ 새로운 프로필 만들기
              </button>
            </div>
          </div>
        )}

        {mode === "create" && (
          <form onSubmit={handleStart} className="flex flex-col gap-6 animate-fade-in">
            <h2 className="text-2xl font-bold text-gray-700">
              {userList.length > 0 ? "새로운 친구의 이름을 적어주세요!" : "안녕! 네 이름(별명)은 뭐니?"}
            </h2>
            <input
              type="text"
              value={inputId}
              onChange={(e) => setInputId(e.target.value)}
              placeholder="여기에 이름을 적어주세요"
              className="w-full p-4 border-2 border-orange-200 rounded-2xl text-xl text-center focus:outline-none focus:border-orange-500 transition-colors"
              autoFocus
            />
            <button
              type="submit"
              className="w-full py-4 bg-orange-400 hover:bg-orange-500 text-white rounded-2xl font-bold text-xl transition-all active:scale-95 shadow-md"
            >
              새로 등록하고 시작하기
            </button>
            
            {userList.length > 0 && (
              <button
                type="button"
                onClick={() => setMode("select")}
                className="mt-2 text-gray-400 hover:text-gray-600 font-bold underline underline-offset-4"
              >
                취소하고 뒤로 가기
              </button>
            )}
          </form>
        )}

      </main>
    </div>
  );
}
