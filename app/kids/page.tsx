import Link from "next/link";

export default function KidsDashboardPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-gradient-to-b from-sky-100 to-amber-100">
      
      {/* 뒤로가기 버튼 */}
      <div className="w-full max-w-3xl flex justify-start mb-4">
        <Link 
          href="/dashboard"
          className="text-gray-500 hover:text-gray-700 font-bold bg-white/50 px-4 py-2 rounded-full transition-colors"
        >
          ⬅️ 처음으로
        </Link>
      </div>

      <header className="text-center mb-10">
        <h1 className="text-4xl md:text-6xl font-black text-sky-600 mb-4 drop-shadow-md">
          🌈 환상의 놀이터 🦄
        </h1>
        <p className="text-xl md:text-2xl text-sky-800 font-bold">
          오늘은 어떤 재미있는 놀이를 할까?
        </p>
      </header>

      <main className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full max-w-3xl">
        
        {/* [PC 전용] 키보드 타자 놀이 버튼 
            md:flex (PC화면에서는 보임) / hidden (모바일에서는 숨김) */}
        <Link 
          href="/kids/keyboard" 
          className="hidden md:flex flex-1 group flex-col items-center justify-center bg-white rounded-[3rem] p-10 shadow-xl border-4 border-sky-300 hover:border-sky-500 hover:bg-sky-50 transition-all transform hover:-translate-y-2"
        >
          <div className="text-8xl mb-6 group-hover:scale-110 transition-transform duration-300">
            ⌨️
          </div>
          <h2 className="text-3xl font-extrabold text-gray-800 mb-2">타자 놀이</h2>
          <p className="text-sky-600 font-medium text-center">
            (PC 전용) 진짜 키보드로 타자왕이 되자!
          </p>
        </Link>

        {/* [모바일 전용] 터치 단어 놀이 버튼 
            flex (모바일에서는 보임) / md:hidden (PC화면에서는 숨김) */}
        <Link 
          href="/kids/touch-game" 
          className="flex md:hidden flex-1 group flex-col items-center justify-center bg-white rounded-[3rem] p-10 shadow-xl border-4 border-green-300 hover:border-green-500 hover:bg-green-50 transition-all transform hover:-translate-y-2"
        >
          <div className="text-8xl mb-6 group-hover:scale-110 transition-transform duration-300">
            👆
          </div>
          <h2 className="text-3xl font-extrabold text-gray-800 mb-2">단어 톡톡 놀이</h2>
          <p className="text-green-600 font-medium text-center">
            (모바일 전용) 화면을 터치해서 단어를 맞추자!
          </p>
        </Link>
        {/* 공통 카드 메모리 게임 버튼 */}
        <Link 
          href="/kids/memory-game" 
          className="flex flex-1 group flex-col items-center justify-center bg-white rounded-[3rem] p-10 shadow-xl border-4 border-purple-300 hover:border-purple-500 hover:bg-purple-50 transition-all transform hover:-translate-y-2"
        >
          <div className="text-8xl mb-6 group-hover:scale-110 transition-transform duration-300">
            🃏
          </div>
          <h2 className="text-3xl font-extrabold text-gray-800 mb-2">카드 메모리 게임</h2>
          <p className="text-purple-600 font-medium text-center">
            똑같은 카드를 찾아라!
          </p>
        </Link>
        {/* 공통 더하기 10 게임 버튼 */}
        <Link 
          href="/kids/addition-game" 
          className="flex flex-1 group flex-col items-center justify-center bg-white rounded-[3rem] p-10 shadow-xl border-4 border-red-300 hover:border-red-500 hover:bg-red-50 transition-all transform hover:-translate-y-2"
        >
          <div className="text-8xl mb-6 group-hover:scale-110 transition-transform duration-300">
            ➕
          </div>
          <h2 className="text-3xl font-extrabold text-gray-800 mb-2">더하기 10 게임</h2>
          <p className="text-red-600 font-medium text-center">
            더해서 10을 만들어봐요!
          </p>
        </Link>

        {/* 공통 빼기 0 게임 버튼 */}
        <Link 
          href="/kids/subtraction-game" 
          className="flex flex-1 group flex-col items-center justify-center bg-white rounded-[3rem] p-10 shadow-xl border-4 border-blue-300 hover:border-blue-500 hover:bg-blue-50 transition-all transform hover:-translate-y-2"
        >
          <div className="text-8xl mb-6 group-hover:scale-110 transition-transform duration-300">
            ➖
          </div>
          <h2 className="text-3xl font-extrabold text-gray-800 mb-2">빼기 0 게임</h2>
          <p className="text-blue-600 font-medium text-center">
            빼서 0을 만들어봐요!
          </p>
        </Link>



        {/* 공통 우체통 버튼 */}
        <Link 
          href="/kids/mailbox" 
          className="flex-1 group flex flex-col items-center justify-center bg-white rounded-[3rem] p-10 shadow-xl border-4 border-pink-300 hover:border-pink-500 hover:bg-pink-50 transition-all transform hover:-translate-y-2"
        >
          <div className="text-8xl mb-6 group-hover:scale-110 transition-transform duration-300">
            📬
          </div>
          <h2 className="text-3xl font-extrabold text-gray-800 mb-2">내 우체통</h2>
          <p className="text-pink-600 font-medium text-center">
            엄마 아빠가 보낸 선물과 쪽지 확인!
          </p>
        </Link>

      </main>

    </div>
  );
}
