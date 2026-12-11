"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";

export default function GlobalHeader() {
  const [userName, setUserName] = useState<string | null>(null);
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    const checkName = () => {
      const name = localStorage.getItem("kids_app_userId");
      setUserName(name);
    };
    
    checkName(); // 초기 확인
    
    // 1초마다 갱신하여 언제 어디서든 상태를 반영
    const interval = setInterval(checkName, 1000);
    return () => clearInterval(interval);
  }, [pathname]);

  // 첫 로그인 화면에서는 굳이 보여줄 필요 없음
  if (pathname === "/") return null;

  const handleGoToStart = (e: React.MouseEvent) => {
    e.stopPropagation();
    // 로그인 페이지(/)로 돌아가서 "OOO님이 맞으신가요?"를 다시 보게 함
    router.push("/");
  };

  return (
    <div className="fixed top-2 right-2 md:top-4 md:right-4 z-[9999]">
      {userName ? (
        <div className="flex items-center gap-2">
          <div className="bg-white/90 backdrop-blur-md border-2 border-yellow-400 text-yellow-800 font-black text-sm md:text-base px-4 py-2 rounded-full shadow-lg flex items-center gap-2 cursor-pointer hover:bg-yellow-50 transition-colors"
               onClick={() => router.push("/dashboard")}
               title="대시보드로 가기">
            👋 <span className="text-orange-500">{userName}</span>님 환영합니다!
          </div>
          <button 
            onClick={handleGoToStart}
            className="bg-gray-200 hover:bg-gray-300 text-gray-700 border-2 border-gray-400 font-bold text-sm md:text-base px-3 py-2 rounded-full shadow-md transition-colors"
            title="다른 계정으로 로그인"
          >
            계정 전환
          </button>
        </div>
      ) : (
        <div className="bg-red-500 text-white font-black text-sm md:text-base px-4 py-2 rounded-full shadow-lg cursor-pointer hover:bg-red-600 transition-colors animate-pulse"
             onClick={() => router.push("/")}
             title="로그인하러 가기">
          ❓ 접속자 정보 없음 (클릭해서 로그인)
        </div>
      )}
    </div>
  );
}
