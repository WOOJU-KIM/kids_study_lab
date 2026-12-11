import sys

with open('app/kids/page.tsx', 'r', encoding='utf-8') as f:
    content = f.read()

marker = '</Link>'
touch_game_idx = content.find('touch-game')
if touch_game_idx != -1:
    end_of_link = content.find(marker, touch_game_idx) + len(marker)
    
    new_link = """
        {/* [모바일 전용] 카드 메모리 게임 버튼 */}
        <Link 
          href="/kids/memory-game" 
          className="flex md:hidden flex-1 group flex-col items-center justify-center bg-white rounded-[3rem] p-10 shadow-xl border-4 border-purple-300 hover:border-purple-500 hover:bg-purple-50 transition-all transform hover:-translate-y-2"
        >
          <div className="text-8xl mb-6 group-hover:scale-110 transition-transform duration-300">
            🃏
          </div>
          <h2 className="text-3xl font-extrabold text-gray-800 mb-2">카드 메모리 게임</h2>
          <p className="text-purple-600 font-medium text-center">
            (모바일 전용) 똑같은 카드를 찾아라!
          </p>
        </Link>
"""
    new_content = content[:end_of_link] + new_link + content[end_of_link:]
    with open('app/kids/page.tsx', 'w', encoding='utf-8') as f:
        f.write(new_content)
    print('Inserted successfully')
else:
    print('Touch game not found')
