"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Mail, getMails, saveMail, markAsRead } from "../../utils/mailStore";
import { getStickers, Sticker } from "../../utils/dbStore";
import { customAlert } from "../../utils/customAlert";
import IceCreamBoard from "../../components/IceCreamBoard";

export default function KidsMailboxPage() {
  const router = useRouter();
  const [mails, setMails] = useState<Mail[]>([]);
  const [stickers, setStickers] = useState<Sticker[]>([]);
  const [userName, setUserName] = useState<string>("");
  
  const [content, setContent] = useState("");

  const loadData = (id: string) => {
    // 나와 부모님이 주고받은 모든 편지 불러오기 (메신저 형태)
    const allMails = getMails();
    const myMails = allMails
      .filter((m) => (m.to === id && m.from === "부모님") || (m.from === id && m.to === "부모님"))
      .sort((a, b) => a.date - b.date); // 오래된 편지가 위, 최신 편지가 아래
      
    setMails(myMails);
    setStickers(getStickers(id));
  };

  useEffect(() => {
    const id = localStorage.getItem("kids_app_userId");
    if (!id) {
      customAlert("누구인지 알 수 없어요! 로그인 먼저 해주세요.").then(() => {
        router.push("/");
      });
      return;
    }
    setUserName(id);
    loadData(id);
    
    // 2초마다 갱신 (부모님이 편지 보내면 즉시 확인)
    const interval = setInterval(() => loadData(id), 2000);
    return () => clearInterval(interval);
  }, [router]);

  const handleRead = (id: string) => {
    markAsRead(id);
    loadData(userName);
  };

  const handleSend = async () => {
    if (!content.trim()) {
      await customAlert("편지 내용을 적어주세요!");
      return;
    }

    saveMail({
      from: userName,
      to: "부모님",
      content: content
    });

    await customAlert(`부모님에게 편지가 슝~ 날아갔어요! 💌`);
    setContent("");
    loadData(userName);
  };

  return (
    <div className="min-h-screen bg-sky-50 p-4 md:p-10 flex flex-col items-center">
      
      {/* 헤더 */}
      <div className="w-full max-w-5xl flex justify-between items-center mb-8">
        <h1 className="text-3xl md:text-5xl font-black text-sky-600 flex items-center gap-4 drop-shadow-sm">
          📮 {userName}의 우체통
        </h1>
        <Link 
          href="/kids"
          className="bg-white/80 hover:bg-white text-sky-700 font-bold px-4 py-3 md:px-6 rounded-full shadow-md transition-colors border-2 border-sky-200 shrink-0"
        >
          ⬅️ 놀이터로
        </Link>
      </div>

      <div className="w-full max-w-5xl grid grid-cols-1 md:grid-cols-2 gap-8">
        
        {/* 1. 아이스크림 도장판 (왼쪽) */}
        <div className="bg-white rounded-3xl shadow-2xl border-8 border-green-300 p-6 flex flex-col items-center h-[600px] overflow-y-auto">
          <h2 className="text-2xl md:text-3xl font-black text-green-600 mb-6 border-b-4 border-green-100 pb-4 w-full text-center">
            🍦 내 아이스크림판
          </h2>
          <div className="flex-1 flex w-full items-center justify-center">
            <IceCreamBoard stickers={stickers} />
          </div>
        </div>
        
        {/* 2. 우체통 (메신저 형태 - 오른쪽) */}
        <div className="bg-white rounded-3xl shadow-2xl border-8 border-pink-300 p-6 flex flex-col h-[600px]">
          <h2 className="text-2xl md:text-3xl font-black text-pink-600 mb-4 border-b-4 border-pink-100 pb-4 flex items-center gap-2">
            💌 부모님과 편지하기
          </h2>
          
          {/* 채팅 내역 창 */}
          <div className="flex-1 overflow-y-auto pr-2 space-y-3 mb-4 border-4 border-gray-50 rounded-2xl p-4 bg-gray-50/50">
            {mails.length === 0 ? (
              <div className="text-center text-gray-400 mt-10 font-medium">
                아직 주고받은 편지가 없어요.
              </div>
            ) : (
              mails.map(mail => {
                const isMine = mail.from === userName;
                return (
                  <div 
                    key={mail.id} 
                    onClick={() => !isMine && !mail.read && handleRead(mail.id)}
                    className={`p-4 rounded-2xl border-4 ${!isMine && !mail.read ? 'cursor-pointer transform hover:scale-105' : ''} transition-all ${
                      isMine 
                        ? 'bg-sky-50 border-sky-200 text-right ml-8' // 내가 보낸 편지 (오른쪽)
                        : mail.read 
                          ? 'bg-white border-gray-200 mr-8' // 읽은 부모님 편지 (왼쪽)
                          : 'bg-yellow-50 border-yellow-400 shadow-lg mr-8' // 안 읽은 부모님 편지 (왼쪽)
                    }`}
                  >
                    <div className="text-sm text-gray-500 mb-1 font-black">
                      {isMine ? "나" : mail.from}
                      {!isMine && !mail.read && <span className="text-pink-500 ml-2 animate-bounce inline-block">🌟 New</span>}
                    </div>
                    <div className="text-lg font-bold text-gray-800 whitespace-pre-wrap">{mail.content}</div>
                  </div>
                );
              })
            )}
          </div>

          {/* 편지 입력 창 */}
          <div className="flex flex-col gap-2">
            <p className="text-gray-500 font-bold mb-1 text-sm">타자 연습을 하며 진짜 편지를 보내보세요!</p>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="여기에 편지를 써주세요..."
              className="w-full bg-pink-50 border-4 border-pink-200 rounded-2xl p-4 font-bold text-xl text-gray-800 resize-none outline-none focus:border-pink-400 h-[100px] shadow-inner"
              spellCheck="false"
            />
            <button
              onClick={handleSend}
              className="w-full bg-pink-500 hover:bg-pink-600 text-white font-black text-2xl py-4 rounded-2xl shadow-[0_0_15px_rgba(236,72,153,0.5)] transition-transform hover:-translate-y-2 active:translate-y-0 active:shadow-none"
            >
              🚀 슝~ 보내기
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
