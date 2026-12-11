"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import HighScoreBoard, { saveHighScore } from "../../components/HighScoreBoard";

interface Card {
  id: number;
  cardIndex: number;
  isFlipped: boolean;
  isMatched: boolean;
}

const TOTAL_PAIRS = 24; // 48 cards
const AVAILABLE_CARDS = 11;

export default function MemoryGamePage() {
  const [deck, setDeck] = useState<Card[]>([]);
  const [flippedIds, setFlippedIds] = useState<number[]>([]);
  const [matches, setMatches] = useState(0);
  const [isLocked, setIsLocked] = useState(false);
  const [gameWon, setGameWon] = useState(false);
  const [startTime, setStartTime] = useState<number | null>(null);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  useEffect(() => {
    initializeGame();
  }, []);

  useEffect(() => {
    if (startTime && !gameWon) {
      const interval = setInterval(() => {
        setElapsedSeconds(Math.floor((Date.now() - startTime) / 1000));
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [startTime, gameWon]);

  const initializeGame = () => {
    const selectedPairs = [];
    for (let i = 0; i < TOTAL_PAIRS; i++) {
      selectedPairs.push(Math.floor(Math.random() * AVAILABLE_CARDS));
    }
    
    const initialDeck: Card[] = [];
    let idCounter = 0;
    
    selectedPairs.forEach(cardIndex => {
      initialDeck.push({ id: idCounter++, cardIndex, isFlipped: false, isMatched: false });
      initialDeck.push({ id: idCounter++, cardIndex, isFlipped: false, isMatched: false });
    });
    
    for (let i = initialDeck.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [initialDeck[i], initialDeck[j]] = [initialDeck[j], initialDeck[i]];
    }
    
    setDeck(initialDeck);
    setFlippedIds([]);
    setMatches(0);
    setGameWon(false);
    setIsLocked(false);
    setStartTime(Date.now());
    setElapsedSeconds(0);
  };

  const handleCardClick = (id: number) => {
    if (isLocked) return;
    
    const cardIndex = deck.findIndex(c => c.id === id);
    if (deck[cardIndex].isFlipped || deck[cardIndex].isMatched) return;

    const newDeck = [...deck];
    newDeck[cardIndex].isFlipped = true;
    setDeck(newDeck);
    
    const newFlippedIds = [...flippedIds, id];
    setFlippedIds(newFlippedIds);

    if (newFlippedIds.length === 2) {
      setIsLocked(true);
      
      const card1 = newDeck.find(c => c.id === newFlippedIds[0]);
      const card2 = newDeck.find(c => c.id === newFlippedIds[1]);
      
      if (card1 && card2 && card1.cardIndex === card2.cardIndex) {
        setTimeout(() => {
          setDeck(prev => prev.map(c => 
            newFlippedIds.includes(c.id) ? { ...c, isMatched: true } : c
          ));
          setFlippedIds([]);
          setMatches(m => {
            const newMatches = m + 1;
            if (newMatches === TOTAL_PAIRS) {
              setGameWon(true);
              const finalTime = Math.floor((Date.now() - startTime!) / 1000);
              saveHighScore("memory", finalTime, true);
            }
            return newMatches;
          });
          setIsLocked(false);
        }, 500);
      } else {
        setTimeout(() => {
          setDeck(prev => prev.map(c => 
            newFlippedIds.includes(c.id) ? { ...c, isFlipped: false } : c
          ));
          setFlippedIds([]);
          setIsLocked(false);
        }, 1000);
      }
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-purple-100 to-indigo-100 p-2 sm:p-4 flex flex-col items-center">
      <div className="w-full max-w-4xl mb-2 flex flex-col sm:flex-row justify-between items-center gap-2">
        <Link 
          href="/kids"
          className="bg-white/50 px-4 py-2 rounded-full font-bold text-indigo-700 shadow-sm whitespace-nowrap self-start sm:self-auto"
        >
          ⬅️ 뒤로가기
        </Link>
        <div className="flex flex-wrap justify-end gap-2 w-full sm:w-auto">
          <div className="font-bold text-indigo-800 text-base sm:text-lg bg-white/50 px-3 sm:px-4 py-2 rounded-full whitespace-nowrap">
            ⏳ {elapsedSeconds}초
          </div>
          <div className="font-bold text-indigo-800 text-base sm:text-lg bg-white/50 px-3 sm:px-4 py-2 rounded-full whitespace-nowrap">
            찾은 짝: {matches} / {TOTAL_PAIRS}
          </div>
        </div>
      </div>
      
      <h1 className="text-2xl sm:text-3xl font-black text-indigo-600 mb-2 sm:mb-4 drop-shadow-sm text-center">
        🃏 카드 메모리 게임
      </h1>

      <div className="flex flex-col xl:flex-row w-full max-w-[95%] xl:max-w-7xl gap-4 items-start justify-center">
        {/* Left Side: Leaderboard */}
        <div className="w-full xl:w-72 flex-shrink-0">
          <HighScoreBoard gameKey="memory" unit="초" />
        </div>

        {/* Right Side: Game Board */}
        <div className="flex-1 w-full flex flex-col items-center">
          {gameWon && (
            <div className="w-full mb-4 bg-yellow-100 p-4 rounded-xl shadow border-2 border-yellow-400 text-center animate-bounce">
              <h2 className="text-2xl font-bold text-yellow-600 mb-2">🎉 성공! 모두 찾았어요! 🎉</h2>
              <p className="text-lg font-bold text-gray-700 mb-4">걸린 시간: {elapsedSeconds}초</p>
              <button 
                onClick={initializeGame}
                className="bg-yellow-400 hover:bg-yellow-500 text-white font-bold py-2 px-6 rounded-full shadow-lg transition-transform active:scale-95"
              >
                다시 하기
              </button>
            </div>
          )}

          <div className="w-full bg-white rounded-2xl p-2 sm:p-4 shadow-xl border-4 border-indigo-200 xl:mt-0">
            <div className="grid grid-cols-6 md:grid-cols-8 xl:grid-cols-12 gap-1 sm:gap-2">
              {deck.map((card) => (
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
                    {/* Back of card */}
                    <div 
                      className="absolute inset-0 w-full h-full rounded sm:rounded-lg shadow-sm sm:shadow-md flex items-center justify-center"
                      style={{
                        backgroundColor: '#cbd5e1',
                        backgroundImage: 'url(/cards/card_back.png)',
                        backgroundSize: 'cover',
                        backgroundPosition: 'center',
                        backfaceVisibility: 'hidden',
                        WebkitBackfaceVisibility: 'hidden',
                      }}
                    />
                    {/* Front of card */}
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
              ))}
            </div>
          </div>
          
          {!gameWon && (
            <button 
              onClick={initializeGame}
              className="mt-4 sm:mt-6 bg-indigo-400 hover:bg-indigo-500 text-white font-bold py-3 px-8 rounded-full shadow-lg transition-transform active:scale-95"
            >
              새로 섞기
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
