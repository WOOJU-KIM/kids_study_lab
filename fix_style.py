with open('app/kids/memory-game/page.tsx', 'r', encoding='utf-8') as f:
    content = f.read()

content = content.replace("backgroundColor: '#cbd5e1',", "backgroundColor: '#cbd5e1', backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden',")
content = content.replace("backgroundColor: '#ffffff'", "backgroundColor: '#ffffff', backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden'")
content = content.replace("backface-hidden", "")

with open('app/kids/memory-game/page.tsx', 'w', encoding='utf-8') as f:
    f.write(content)
