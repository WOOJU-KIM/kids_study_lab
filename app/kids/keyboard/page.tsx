import Link from "next/link";

export default function KeyboardHubPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-gradient-to-b from-sky-100 to-indigo-100">
      
      <div className="w-full max-w-4xl flex justify-start mb-6">
        <Link 
          href="/kids"
          className="text-gray-500 hover:text-gray-700 font-bold bg-white/50 px-4 py-2 rounded-full transition-colors"
        >
          ⬅️ 놀이터로 돌아가기
        </Link>
      </div>

      <header className="text-center mb-10">
        <h1 className="text-4xl md:text-5xl font-black text-indigo-600 mb-4 drop-shadow-sm">
          ⌨️ 타자왕 도전!
        </h1>
        <p className="text-lg md:text-xl text-indigo-800 font-bold">
          순서대로 차근차근 연습해서 타자왕이 되어보자!
        </p>
      </header>

      {/* 커리큘럼 리스트 */}
      <main className="flex flex-col gap-6 w-full max-w-4xl">
        
        {/* 1단계 */}
        <div className="flex items-center p-6 bg-white rounded-3xl shadow-lg border-l-8 border-green-400 transform hover:-translate-y-1 transition-all">
          <div className="text-5xl mr-6">🅰️</div>
          <div className="flex-1">
            <h2 className="text-2xl font-bold text-gray-800">1단계: 자음/모음 익히기</h2>
            <p className="text-green-600 font-medium">키보드 자리를 처음 배우는 친구들을 위한 연습</p>
          </div>
          <Link href="/kids/keyboard/basics" className="px-6 py-3 bg-green-400 hover:bg-green-500 text-white font-bold rounded-2xl shadow-md transition-colors whitespace-nowrap">
            ▶️ 시작하기
          </Link>
        </div>

        {/* 1-1단계: 몬스터 물리치기 */}
        <div className="flex items-center p-6 bg-white rounded-3xl shadow-lg border-l-8 border-purple-400 transform hover:-translate-y-1 transition-all ml-4 md:ml-8">
          <div className="text-5xl mr-6">👾</div>
          <div className="flex-1">
            <h2 className="text-xl font-bold text-gray-800">1-1단계: 몬스터 물리치기 (디펜스)</h2>
            <p className="text-purple-600 font-medium text-sm md:text-base">하늘에서 떨어지는 글자 몬스터를 맞춰서 무찌르세요!</p>
          </div>
          <Link href="/kids/keyboard/defense" className="px-4 md:px-6 py-2 md:py-3 bg-purple-400 hover:bg-purple-500 text-white font-bold rounded-2xl shadow-md transition-colors whitespace-nowrap">
            🚀 출동!
          </Link>
        </div>

        {/* 1-2단계: 다마고치 키우기 */}
        <div className="flex items-center p-6 bg-white rounded-3xl shadow-lg border-l-8 border-pink-400 transform hover:-translate-y-1 transition-all ml-4 md:ml-8">
          <div className="text-5xl mr-6">🥚</div>
          <div className="flex-1">
            <h2 className="text-xl font-bold text-gray-800">1-2단계: 펫 키우기 (다마고치)</h2>
            <p className="text-pink-600 font-medium text-sm md:text-base">글자를 쳐서 먹이를 주면 알에서 멋진 공룡으로 진화해요!</p>
          </div>
          <Link href="/kids/keyboard/pet" className="px-4 md:px-6 py-2 md:py-3 bg-pink-400 hover:bg-pink-500 text-white font-bold rounded-2xl shadow-md transition-colors whitespace-nowrap">
            🐾 키우기
          </Link>
        </div>

        {/* 2-1단계 (연습) */}
        <div className="flex items-center p-6 bg-white rounded-3xl shadow-lg border-l-8 border-sky-300 transform hover:-translate-y-1 transition-all">
          <div className="text-5xl mr-6">📖</div>
          <div className="flex-1">
            <h2 className="text-2xl font-bold text-gray-800">2-1단계: 단어 쓰기 연습</h2>
            <p className="text-sky-600 font-medium">시간 제한 없이 20문제를 연습해봐요!</p>
          </div>
          <Link href="/kids/keyboard/words-practice" className="px-6 py-3 bg-sky-300 hover:bg-sky-400 text-white font-bold rounded-2xl shadow-md transition-colors whitespace-nowrap">
            ▶️ 연습하기
          </Link>
        </div>

        {/* 2-2단계 (기존) */}
        <div className="flex items-center p-6 bg-white rounded-3xl shadow-lg border-l-8 border-sky-500 transform hover:-translate-y-1 transition-all">
          <div className="text-5xl mr-6">🍎</div>
          <div className="flex-1">
            <h2 className="text-2xl font-bold text-gray-800">2-2단계: 단어 쓰기 도전</h2>
            <p className="text-sky-600 font-medium">짧은 과일과 동물 이름을 쳐봐요!</p>
          </div>
          <Link href="/kids/keyboard/words" className="px-6 py-3 bg-sky-500 hover:bg-sky-600 text-white font-bold rounded-2xl shadow-md transition-colors whitespace-nowrap">
            ▶️ 시작하기
          </Link>
        </div>

        {/* 2-3단계: 눈싸움 방어전 */}
        <div className="flex items-center p-6 bg-white rounded-3xl shadow-lg border-l-8 border-blue-400 transform hover:-translate-y-1 transition-all">
          <div className="text-5xl mr-6">⛄</div>
          <div className="flex-1">
            <h2 className="text-2xl font-bold text-gray-800">2-3단계: 단어 눈싸움 방어전</h2>
            <p className="text-blue-600 font-medium">다가오는 괴물들에게 단어 눈덩이를 던져 물리치세요!</p>
          </div>
          <Link href="/kids/keyboard/snowball" className="px-6 py-3 bg-blue-400 hover:bg-blue-500 text-white font-bold rounded-2xl shadow-md transition-colors whitespace-nowrap">
            ❄️ 눈싸움
          </Link>
        </div>

        {/* 3단계 (활성화) */}
        <div className="flex items-center p-6 bg-white rounded-3xl shadow-lg border-l-8 border-orange-400 transform hover:-translate-y-1 transition-all">
          <div className="text-5xl mr-6">📝</div>
          <div className="flex-1">
            <h2 className="text-2xl font-bold text-gray-800">3단계: 긴 문장 쓰기</h2>
            <p className="text-orange-500 font-medium">띄어쓰기를 지키며 재미있는 문장을 써보자!</p>
          </div>
          <Link href="/kids/keyboard/sentences" className="px-6 py-3 bg-orange-400 hover:bg-orange-500 text-white font-bold rounded-2xl shadow-md transition-colors whitespace-nowrap">
            ▶️ 시작하기
          </Link>
        </div>

        {/* 4단계 (활성화됨) */}
        <div className="flex items-center p-6 bg-white rounded-3xl shadow-lg border-l-8 border-yellow-400 transform hover:-translate-y-1 transition-all">
          <div className="text-5xl mr-6">🏆</div>
          <div className="flex-1">
            <h2 className="text-2xl font-bold text-gray-800">4단계: 1분 타자 속도 측정</h2>
            <p className="text-yellow-600 font-medium">누가 누가 더 빨리 치나? 60초 타자왕에 도전!</p>
          </div>
          <Link href="/kids/keyboard/speed" className="px-6 py-3 bg-yellow-400 hover:bg-yellow-500 text-white font-bold rounded-2xl shadow-md transition-colors whitespace-nowrap">
            ▶️ 측정하기
          </Link>
        </div>

      </main>
    </div>
  );
}
