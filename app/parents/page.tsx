"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Mail, getMails, saveMail, markAsRead } from "../utils/mailStore";
import { getMyChildren, addChild, removeChild, getActivityLogs, ActivityLog, getStickers, Sticker, addSticker } from "../utils/dbStore";
import { customAlert, customConfirm } from "../utils/customAlert";
import IceCreamBoard from "../components/IceCreamBoard";

type Tab = "MANAGE" | "REPORT";

// 게임 키값을 예쁜 한글로 변환
const GAME_NAMES: Record<string, string> = {
  defense: "우주선 디펜스",
  words: "단어장 연습",
  snowball: "눈싸움 게임",
  pet: "다마고치 키우기",
  basics: "자리 연습",
  sentences: "긴 문장 쓰기",
  speed: "타자 속도 측정",
};

export default function ParentsDashboardPage() {
  const router = useRouter();
  
  const [activeTab, setActiveTab] = useState<Tab>("REPORT");
  const [allUsers, setAllUsers] = useState<string[]>([]);
  const [myChildren, setMyChildren] = useState<string[]>([]);
  const [searchName, setSearchName] = useState("");
  
  const [selectedChild, setSelectedChild] = useState<string>("");
  const [childMails, setChildMails] = useState<Mail[]>([]);
  const [childLogs, setChildLogs] = useState<ActivityLog[]>([]);
  const [childStickers, setChildStickers] = useState<Sticker[]>([]);
  
  const [replyContent, setReplyContent] = useState("");

  const [currentUser, setCurrentUser] = useState("");

  const loadData = () => {
    const id = localStorage.getItem("kids_app_userId") || "";
    setCurrentUser(id);

    const users = JSON.parse(localStorage.getItem("kids_app_user_list") || "[]");
    setAllUsers(users);
    
    const children = getMyChildren();
    setMyChildren(prev => JSON.stringify(prev) === JSON.stringify(children) ? prev : children);
  };

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 2000); 
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (myChildren.length > 0 && !selectedChild) {
      setSelectedChild(myChildren[0]);
    }
  }, [myChildren, selectedChild]);

  const refreshChildData = () => {
    if (selectedChild) {
      const mails = getMails().filter(m => (m.to === "부모님" && m.from === selectedChild) || (m.from === "부모님" && m.to === selectedChild)).sort((a, b) => a.date - b.date);
      setChildMails(mails);
      setChildLogs(getActivityLogs(selectedChild));
      setChildStickers(getStickers(selectedChild));
    }
  };

  useEffect(() => {
    refreshChildData();
  }, [selectedChild, myChildren]);

  useEffect(() => {
    const interval = setInterval(refreshChildData, 2000);
    return () => clearInterval(interval);
  }, [selectedChild]);

  const handleAddChild = async (nameToAdd: string) => {
    if (!nameToAdd) return;
    if (addChild(nameToAdd)) {
      await customAlert(`🎉 ${nameToAdd}(이)가 내 자녀로 등록되었습니다!`);
      setSearchName("");
      loadData();
    } else {
      await customAlert("이미 내 자녀로 등록되어 있습니다.");
    }
  };

  const handleRemoveChild = async (name: string) => {
    const ok = await customConfirm(`${name}의 연결을 해제하시겠습니까?`);
    if (ok) {
      removeChild(name);
      if (selectedChild === name) setSelectedChild("");
      loadData();
    }
  };

  const handleReadMail = (id: string, to: string, read: boolean) => {
    if (to === "부모님" && !read) {
      markAsRead(id);
      refreshChildData(); 
    }
  };

  const handleSendMail = async () => {
    if (!replyContent.trim()) {
      await customAlert("내용을 입력해주세요!");
      return;
    }
    saveMail({ from: "부모님", to: selectedChild, content: replyContent });
    await customAlert(`💌 ${selectedChild}에게 편지를 보냈어요!`);
    setReplyContent("");
    refreshChildData();
  };

  const handleGiveSticker = async () => {
    addSticker(selectedChild, "칭찬 도장 찍음");
    refreshChildData();
    await customAlert(`🍦 ${selectedChild}의 도장판에 아이스크림을 하나 찍어줬어요!`);
  };

  return (
    <div className="min-h-screen bg-pink-50 p-4 md:p-10 flex flex-col items-center">
      
      <div className="w-full max-w-6xl flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
        <h1 className="text-3xl md:text-4xl font-black text-pink-600 flex items-center gap-2">
          👨‍👩‍👧 부모님 전용 대시보드
        </h1>
        <Link 
          href="/dashboard"
          className="bg-white/60 hover:bg-white text-gray-600 font-bold px-6 py-3 rounded-full shadow-sm transition-colors border border-gray-200"
        >
          ⬅️ 돌아가기
        </Link>
      </div>

      <div className="flex gap-4 mb-8 w-full max-w-6xl">
        <button 
          onClick={() => setActiveTab("REPORT")}
          className={`flex-1 py-4 text-xl font-bold rounded-2xl transition-all shadow-md ${activeTab === "REPORT" ? 'bg-pink-500 text-white' : 'bg-white text-pink-500 hover:bg-pink-100'}`}
        >
          📊 자녀 리포트
        </button>
        <button 
          onClick={() => setActiveTab("MANAGE")}
          className={`flex-1 py-4 text-xl font-bold rounded-2xl transition-all shadow-md ${activeTab === "MANAGE" ? 'bg-purple-500 text-white' : 'bg-white text-purple-500 hover:bg-purple-100'}`}
        >
          ⚙️ 자녀 관리
        </button>
      </div>

      {activeTab === "MANAGE" && (
        <div className="w-full max-w-3xl bg-white rounded-3xl shadow-xl border-4 border-purple-200 p-8 animate-fade-in">
          <h2 className="text-2xl font-black text-gray-700 mb-6 border-b-2 border-purple-100 pb-4">
            🔍 내 자녀 연결하기
          </h2>
          
          <div className="flex flex-col gap-2 mb-10">
            <input 
              type="text"
              value={searchName}
              onChange={(e) => setSearchName(e.target.value)}
              placeholder="자녀의 닉네임을 검색하세요..."
              className="w-full border-2 border-gray-200 rounded-xl p-4 text-xl font-bold focus:border-purple-400 outline-none mb-4"
            />
            
            <div className="bg-purple-50 border-2 border-purple-100 rounded-xl p-4 min-h-[120px] max-h-48 overflow-y-auto">
              {searchName.trim().length === 0 ? (
                <div className="text-center text-gray-500 mt-6 font-medium">
                  아이의 이름을 검색하면 결과가 나타납니다.<br/>(예: 지호)
                </div>
              ) : (
                <>
                  <h3 className="text-sm font-bold text-purple-600 mb-3">검색 결과 (클릭해서 추가하세요)</h3>
                  <div className="flex flex-wrap gap-2">
                    {allUsers
                      .filter(u => u.includes(searchName.trim()) && !myChildren.includes(u) && u !== currentUser)
                      .map(user => (
                        <button 
                          key={user}
                          onClick={() => handleAddChild(user)}
                          className="bg-white border-2 border-purple-300 text-purple-700 hover:bg-purple-500 hover:text-white font-bold px-4 py-2 rounded-lg transition-colors shadow-sm"
                        >
                          + {user}
                        </button>
                    ))}
                    {allUsers.filter(u => u.includes(searchName.trim()) && !myChildren.includes(u) && u !== currentUser).length === 0 && (
                      <p className="text-gray-400 font-medium p-2 text-center w-full mt-2">일치하는 계정이 없습니다.</p>
                    )}
                  </div>
                </>
              )}
            </div>
          </div>

          <h3 className="text-xl font-bold text-gray-700 mb-4">가족으로 연결된 자녀 목록</h3>
          {myChildren.length === 0 ? (
            <p className="text-gray-500 bg-gray-50 p-6 rounded-2xl text-center font-medium">
              아직 연결된 자녀가 없습니다.<br/>위에서 닉네임으로 검색해서 추가해주세요!
            </p>
          ) : (
            <ul className="space-y-4">
              {myChildren.map(child => (
                <li key={child} className="flex justify-between items-center bg-purple-50 border-2 border-purple-100 p-4 rounded-xl">
                  <span className="text-2xl font-black text-purple-700">👶 {child}</span>
                  <button onClick={() => handleRemoveChild(child)} className="bg-white border-2 border-red-200 text-red-500 hover:bg-red-50 font-bold px-4 py-2 rounded-lg transition-colors">
                    연결 해제
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {activeTab === "REPORT" && (
        <div className="w-full max-w-6xl animate-fade-in">
          
          {myChildren.length === 0 ? (
            <div className="bg-white rounded-3xl shadow-xl p-10 text-center border-4 border-pink-200">
              <div className="text-6xl mb-4">👨‍👩‍👧</div>
              <h2 className="text-2xl font-bold text-gray-700 mb-4">아직 등록된 자녀가 없어요!</h2>
              <p className="text-gray-500 font-medium mb-6">
                [자녀 관리] 탭에서 먼저 아이의 계정을 검색해서 추가해주세요.
              </p>
              <button onClick={() => setActiveTab("MANAGE")} className="bg-pink-500 text-white font-bold px-8 py-3 rounded-full hover:bg-pink-600 transition-colors">
                자녀 관리로 이동
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-6">
              
              <div className="bg-white rounded-3xl shadow-sm p-4 border-2 border-pink-100 flex items-center gap-4">
                <span className="font-bold text-gray-600 text-lg ml-4">누구의 기록을 볼까요?</span>
                <select 
                  value={selectedChild}
                  onChange={(e) => setSelectedChild(e.target.value)}
                  className="bg-pink-50 border-2 border-pink-200 rounded-xl p-3 font-black text-pink-700 text-xl outline-none focus:border-pink-400"
                >
                  {myChildren.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* 1. 아이스크림 도장판 */}
                <div className="bg-white rounded-3xl shadow-xl border-4 border-green-200 flex flex-col p-6 h-[580px]">
                  <h2 className="text-2xl font-black text-gray-700 mb-4 border-b-2 border-green-100 pb-2">🍦 칭찬 도장판</h2>
                  
                  <div className="flex-1 flex flex-col justify-center items-center overflow-y-auto mb-4">
                    <IceCreamBoard stickers={childStickers} />
                  </div>
                  
                  <button onClick={handleGiveSticker} className="w-full bg-green-500 hover:bg-green-600 text-white font-black text-xl py-4 rounded-xl shadow-md transition-transform active:scale-95">
                    도장 쾅! +1
                  </button>
                </div>

                {/* 2. 최근 활동 내역 */}
                <div className="bg-white rounded-3xl shadow-xl border-4 border-sky-200 flex flex-col p-6 h-[580px]">
                  <h2 className="text-2xl font-black text-gray-700 mb-4 border-b-2 border-sky-100 pb-2">🎮 최근 활동 내역</h2>
                  
                  <div className="flex-1 overflow-y-auto pr-2 space-y-3">
                    {childLogs.length === 0 ? (
                      <div className="text-center text-gray-400 mt-10 font-medium">
                        활동 기록이 없어요.<br/>아이가 타자 연습을 하면 여기에 뜹니다!
                      </div>
                    ) : (
                      childLogs.map(log => (
                        <div key={log.id} className="bg-sky-50 border border-sky-100 p-3 rounded-xl">
                          <div className="flex justify-between items-center mb-1">
                            <span className="font-black text-sky-700">{GAME_NAMES[log.gameKey] || log.gameKey}</span>
                            <span className="text-xs text-gray-500 font-medium">
                              {new Date(log.timestamp).toLocaleString([], {month:'2-digit', day:'2-digit', hour:'2-digit', minute:'2-digit'})}
                            </span>
                          </div>
                          <div className="font-bold text-gray-800">
                            결과: <span className="text-purple-600">{log.score}{log.metadata}</span> 달성!
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                {/* 3. 우체통 */}
                <div className="bg-white rounded-3xl shadow-xl border-4 border-pink-200 flex flex-col p-6 h-[580px]">
                  <h2 className="text-2xl font-black text-gray-700 mb-4 border-b-2 border-pink-100 pb-2">💌 우체통</h2>
                  
                  <div className="flex-1 overflow-y-auto pr-2 space-y-3 mb-4 border-2 border-gray-50 rounded-xl p-2 bg-gray-50/50">
                    {childMails.length === 0 ? (
                      <div className="text-center text-gray-400 mt-10 font-medium">
                        주고받은 편지가 없어요.
                      </div>
                    ) : (
                      childMails.map(mail => (
                        <div 
                          key={mail.id} 
                          onClick={() => handleReadMail(mail.id, mail.to, mail.read)}
                          className={`p-3 rounded-xl border-2 cursor-pointer transition-colors ${
                            mail.from === "부모님" 
                              ? 'bg-blue-50 border-blue-100 text-right ml-4' 
                              : mail.read 
                                ? 'bg-white border-gray-200 mr-4' 
                                : 'bg-pink-50 border-pink-300 shadow-sm mr-4'
                          }`}
                        >
                          <div className="text-xs text-gray-400 mb-1 font-bold">
                            {mail.from === "부모님" ? "나" : mail.from}
                            {!mail.read && mail.to === "부모님" && <span className="text-pink-500 ml-2">New 🌟</span>}
                          </div>
                          <div className="text-sm font-bold text-gray-800 whitespace-pre-wrap">{mail.content}</div>
                        </div>
                      ))
                    )}
                  </div>

                  <div className="flex flex-col gap-2">
                    <textarea 
                      value={replyContent}
                      onChange={e => setReplyContent(e.target.value)}
                      placeholder="답장이나 미션을 적어보세요!"
                      className="w-full border-2 border-gray-200 rounded-xl p-2 text-sm font-bold outline-none focus:border-pink-400 resize-none h-[60px]"
                    />
                    <button onClick={handleSendMail} className="bg-pink-500 hover:bg-pink-600 text-white font-black py-2 rounded-xl shadow-md transition-transform active:scale-95">
                      🚀 슝~ 보내기
                    </button>
                  </div>
                </div>

              </div>
            </div>
          )}

        </div>
      )}

    </div>
  );
}
