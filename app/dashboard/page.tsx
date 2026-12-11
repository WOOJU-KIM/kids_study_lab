"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { customPinPrompt, customAlert } from "../utils/customAlert";

export default function DashboardPage() {
  const router = useRouter();
  const [showSetup, setShowSetup] = useState(false);
  const [newPin, setNewPin] = useState("");

  const handleParentClick = async (e: React.MouseEvent) => {
    e.preventDefault();
    const savedPin = localStorage.getItem("kids_app_parent_pin");
    
    if (!savedPin) {
      // 등록된 생년월일이 없으면 설정 모달 오픈
      setShowSetup(true);
    } else {
      // 설정되어 있으면 8자리 생년월일 검증
      const isCorrect = await customPinPrompt(
        savedPin, 
        8, 
        "부모님 전용 공간", 
        "등록된 부모님의 생년월일 8자리를 입력해주세요."
      );
      if (isCorrect) {
        router.push("/parents");
      }
    }
  };

  const handleSetupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (newPin.length !== 8 || isNaN(Number(newPin))) {
      await customAlert("생년월일은 숫자 8자리로 입력해주세요.");
      return;
    }

    const year = parseInt(newPin.substring(0, 4));
    // 대략적인 어른 연도 체크 (2005년 이전 출생자만 부모로 인정)
    if (year > 2005) {
      await customAlert("어른의 생년월일이 아닌 것 같아요! 진짜 부모님의 생년월일을 입력해주세요.");
      return;
    }
    
    localStorage.setItem("kids_app_parent_pin", newPin);
    await customAlert("부모님 인증이 완료되었습니다!\n앞으로 부모님 메뉴에 들어갈 땐 방금 입력한 생년월일 8자리를 비밀번호로 사용하게 됩니다.");
    setShowSetup(false);
    router.push("/parents");
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-amber-50">
      
      <header className="text-center mb-12">
        <h1 className="text-4xl md:text-5xl font-extrabold text-orange-500 mb-4 drop-shadow-sm">
          누가 사용할 건가요? 🎈
        </h1>
        <p className="text-lg md:text-xl text-gray-700 font-medium">
          자신에게 맞는 버튼을 눌러주세요
        </p>
      </header>

      <main className="flex flex-col sm:flex-row gap-6 w-full max-w-2xl">
        
        {/* 아이 버튼 */}
        <Link 
          href="/kids" 
          className="flex-1 flex flex-col items-center justify-center bg-sky-400 hover:bg-sky-500 text-white rounded-3xl p-10 shadow-lg hover:shadow-xl transition-all transform hover:-translate-y-1 active:scale-95"
        >
          <span className="text-7xl mb-4">👶</span>
          <h2 className="text-3xl font-bold">아이에요</h2>
        </Link>

        {/* 부모님 버튼 */}
        <button 
          onClick={handleParentClick}
          className="flex-1 flex flex-col items-center justify-center bg-pink-400 hover:bg-pink-500 text-white rounded-3xl p-10 shadow-lg hover:shadow-xl transition-all transform hover:-translate-y-1 active:scale-95"
        >
          <span className="text-7xl mb-4">👨‍👩‍👧</span>
          <h2 className="text-3xl font-bold">부모님이에요</h2>
        </button>

      </main>

      {/* 부모님 생년월일 최초 등록 모달 */}
      {showSetup && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 animate-fade-in">
          <form onSubmit={handleSetupSubmit} className="bg-white rounded-3xl shadow-2xl p-8 max-w-md w-full text-center border-4 border-pink-300 animate-pop-in">
            <div className="text-5xl mb-4">🛡️</div>
            <h2 className="text-2xl font-black text-gray-700 mb-2">부모님 인증 및 등록</h2>
            <p className="text-gray-500 mb-6 font-medium text-sm leading-relaxed">
              아이들이 실수로 들어오는 것을 막기 위해<br/>부모님의 생년월일을 비밀번호로 사용합니다!
            </p>

            <div className="bg-sky-50 rounded-2xl p-4 mb-6 border-2 border-sky-100">
              <label className="block text-gray-700 font-bold mb-2">부모님의 생년월일 8자리</label>
              <input 
                type="password"
                maxLength={8}
                value={newPin}
                onChange={(e) => setNewPin(e.target.value)}
                placeholder="********"
                className="w-full text-center text-3xl tracking-widest font-black p-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-sky-400"
                required
              />
            </div>
            
            <div className="flex gap-4">
              <button 
                type="button"
                onClick={() => {
                  setShowSetup(false);
                  setNewPin("");
                }}
                className="flex-1 px-4 py-4 bg-gray-200 hover:bg-gray-300 text-gray-700 font-bold rounded-xl transition-transform active:scale-95"
              >
                취소
              </button>
              <button 
                type="submit"
                className="flex-1 px-4 py-4 bg-pink-500 hover:bg-pink-600 text-white font-bold rounded-xl transition-transform active:scale-95 shadow-md"
              >
                등록 및 입장
              </button>
            </div>
          </form>
        </div>
      )}

    </div>
  );
}
