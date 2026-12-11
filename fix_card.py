with open('app/kids/memory-game/page.tsx', 'r', encoding='utf-8') as f:
    content = f.read()

content = content.replace(
    'className={`relative aspect-[3/4]', 
    'style={{ perspective: "1000px" }}\n              className={`relative aspect-[3/4]'
)
# And add preserve-3d to inner container
# wait, there's no single inner container, there are two absolute divs in it.
# Usually it's: Parent (perspective) -> Inner (preserve-3d, relative, transition transform) -> Front & Back (absolute, backface hidden)
# So let's rewrite the card rendering part entirely to be safe and perfect for 3D flip.

import re

# We will just rewrite the card rendering chunk
new_card = """
            <div 
              key={card.id}
              onClick={() => handleCardClick(card.id)}
              className={`relative aspect-[3/4] cursor-pointer transition-transform duration-300 transform ${card.isMatched ? 'opacity-0 scale-90 pointer-events-none' : 'hover:scale-105'}`}
              style={{ perspective: "1000px" }}
            >
              <div 
                className="w-full h-full relative transition-transform duration-500"
                style={{
                  transformStyle: 'preserve-3d',
                  transform: card.isFlipped ? 'rotateY(180deg)' : 'rotateY(0)'
                }}
              >
                {/* Back of card (visible when NOT flipped) */}
                <div 
                  className="absolute inset-0 w-full h-full rounded sm:rounded-lg shadow-sm sm:shadow-md flex items-center justify-center"
                  style={{
                    backgroundColor: '#cbd5e1',
                    backgroundImage: 'url(/cards/card_back.jpg)',
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                    backfaceVisibility: 'hidden',
                    WebkitBackfaceVisibility: 'hidden',
                  }}
                />
                {/* Front of card (visible when flipped) */}
                <div 
                  className="absolute inset-0 w-full h-full rounded sm:rounded-lg shadow-sm sm:shadow-md overflow-hidden"
                  style={{
                    backgroundColor: '#ffffff',
                    transform: 'rotateY(180deg)',
                    backfaceVisibility: 'hidden',
                    WebkitBackfaceVisibility: 'hidden',
                  }}
                >
                  <img 
                    src={`/cards/card_${card.cardIndex}.jpg`} 
                    alt={`Card ${card.cardIndex}`}
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            </div>
"""

# replace between <div className="grid grid-cols-5 gap-1 sm:gap-2"> and </div>
# using simple logic
# actually, it's easier to just replace the whole file using standard tools.
