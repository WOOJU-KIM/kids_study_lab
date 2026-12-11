import sys

with open('app/kids/page.tsx', 'r', encoding='utf-8') as f:
    content = f.read()

marker = '        {/* 공통 우체통 버튼 */}'
# Fallback to another marker if text is corrupted due to encoding in my python output, but I'll search by href
idx = content.find('href="/kids/memory-game"')
if idx != -1:
    end_of_link = content.find('</Link>', idx) + len('</Link>')
    
    new_links = """
        {/* [모바일 전용] 더하기 10 게임 버튼 */}
        <Link 
          href="/kids/addition-game" 
          className="flex md:hidden flex-1 group flex-col items-center justify-center bg-white rounded-[3rem] p-10 shadow-xl border-4 border-red-300 hover:border-red-500 hover:bg-red-50 transition-all transform hover:-translate-y-2"
        >
          <div className="text-8xl mb-6 group-hover:scale-110 transition-transform duration-300">
            ➕
          </div>
          <h2 className="text-3xl font-extrabold text-gray-800 mb-2">더하기 10 게임</h2>
          <p className="text-red-600 font-medium text-center">
            (모바일 전용) 더해서 10을 만들어봐요!
          </p>
        </Link>

        {/* [모바일 전용] 빼기 0 게임 버튼 */}
        <Link 
          href="/kids/subtraction-game" 
          className="flex md:hidden flex-1 group flex-col items-center justify-center bg-white rounded-[3rem] p-10 shadow-xl border-4 border-blue-300 hover:border-blue-500 hover:bg-blue-50 transition-all transform hover:-translate-y-2"
        >
          <div className="text-8xl mb-6 group-hover:scale-110 transition-transform duration-300">
            ➖
          </div>
          <h2 className="text-3xl font-extrabold text-gray-800 mb-2">빼기 0 게임</h2>
          <p className="text-blue-600 font-medium text-center">
            (모바일 전용) 빼서 0을 만들어봐요!
          </p>
        </Link>
"""
    new_content = content[:end_of_link] + new_links + content[end_of_link:]
    
    # Let's fix the layout slightly: sm:flex-row gap-8 might be too cramped with 5 items. We can change it to flex-wrap or grid.
    # Replace sm:flex-row with flex-wrap
    new_content = new_content.replace('sm:flex-row', 'flex-wrap')
    
    with open('app/kids/page.tsx', 'w', encoding='utf-8') as f:
        f.write(new_content)
    print('Inserted successfully')
else:
    print('Link not found')
