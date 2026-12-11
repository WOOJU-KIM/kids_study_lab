import sys

with open('app/kids/addition-game/page.tsx', 'r', encoding='utf-8') as f:
    content = f.read()

replacement = """
  // Helper to show current state
  const getCurrentDisplay = () => {
    if (flippedIds.length === 0) return "?";
    const firstCard = deck.find(c => c.id === flippedIds[0]);
    let text = `${firstCard?.cardIndex}`;
    
    for (let i = 1; i < flippedIds.length; i++) {
      const card = deck.find(c => c.id === flippedIds[i]);
      text += ` + ${card?.cardIndex}`;
    }
    return text;
  };

  return (
"""
content = content.replace("  return (", replacement)

old_header = """<div className="font-bold text-red-800 text-lg bg-white/50 px-4 py-2 rounded-full">
          현재 합: {currentSum} / 10
        </div>"""

new_header = """<div className="font-bold text-red-800 text-lg bg-white/50 px-4 py-2 rounded-full whitespace-nowrap">
          계산: {getCurrentDisplay()} = {currentSum} / 10
        </div>"""
# Since encoding might fail string matching, let's just do a regex replace or just replace the inner part
content = content.replace("현재 합: {currentSum} / 10", "계산: {getCurrentDisplay()} = {currentSum} / 10")

with open('app/kids/addition-game/page.tsx', 'w', encoding='utf-8') as f:
    f.write(content)
