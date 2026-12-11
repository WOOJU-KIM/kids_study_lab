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

const TOTAL_CARDS = 48;

export default function SubtractionGamePage() {
  const [deck, setDeck] = useState<Card[]>([]);
  const [flippedIds, setFlippedIds] = useState<number[]>([]);
  const [isLocked, setIsLocked] = useState(false);
  const [gameWon, setGameWon] = useState(false);
  const [startTime, setStartTime] = useState<number | null>(null);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  const canMakeSum = (arr: number[], target: number) => {
    if (target === 0) return true;
    const dp = new Array(target + 1).fill(false);
    dp[0] = true;
    for (const num of arr) {
      for (let i = target; i >= num; i--) {
        if (dp[i - num]) dp[i] = true;
      }
    }
    return dp[target];
  };

  const canSolveSubtraction = (arr: number[]) => {
    if (arr.includes(0)) return true;
    for (let i = 0; i < arr.length; i++) {
      const target = arr[i];
      const rest = arr.filter((_, idx) => idx !== i);
      if (canMakeSum(rest, target)) return true;
    }
    return false;
  };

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
    const initialDeck: Card[] = [];
    let idCounter = 0;
    
    // Pick 48 random cards from 0 to 9
    for (let i = 0; i < TOTAL_CARDS; i++) {
      const cardIndex = Math.floor(Math.random() * 10);
      initialDeck.push({ id: idCounter++, cardIndex, isFlipped: false, isMatched: false });
    }
    
    for (let i = initialDeck.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [initialDeck[i], initialDeck[j]] = [initialDeck[j], initialDeck[i]];
    }
    
    setDeck(initialDeck);
    setFlippedIds([]);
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

    let total = 0;
    if (newFlippedIds.length > 0) {
      const firstCard = newDeck.find(c => c.id === newFlippedIds[0]);
      total = firstCard ? firstCard.cardIndex : 0;
      for (let i = 1; i < newFlippedIds.length; i++) {
        const card = newDeck.find(c => c.id === newFlippedIds[i]);
        if (card) {
          total -= card.cardIndex;
        }
      }
    }

    if (total === 0) {
      setIsLocked(true);
      setTimeout(() => {
        const updatedDeck = newDeck.map(c => 
          newFlippedIds.includes(c.id) ? { ...c, isMatched: true } : c
        );
        setDeck(updatedDeck);
        setFlippedIds([]);
        
        const remainingCards = updatedDeck.filter(c => !c.isMatched).map(c => c.cardIndex);
        if (remainingCards.length === 0) {
           setGameWon(true);
           const finalTime = Math.floor((Date.now() - startTime!) / 1000);
           saveHighScore("subtraction0", finalTime, true);
        } else if (!canSolveSubtraction(remainingCards)) {
           alert("남은 카드로 더 이상 0을 만들 수 없습니다! 게임 종료!");
           setGameWon(true);
           const finalTime = Math.floor((Date.now() - startTime!) / 1000);
           saveHighScore("subtraction0", finalTime, true);
        }
        
        setIsLocked(false);
      }, 500);
    } else if (total < 0) {
      setIsLocked(true);
      setTimeout(() => {
        setDeck(prev => prev.map(c => 
          newFlippedIds.includes(c.id) ? { ...c, isFlipped: false } : c
        ));
        setFlippedIds([]);
        setIsLocked(false);
      }, 1000);
    }
  };

  const getCurrentDisplay = () => {
    if (flippedIds.length === 0) return "?";
    const firstCard = deck.find(c => c.id === flippedIds[0]);
    let text = `${firstCard?.cardIndex}`;
    
    for (let i = 1; i < flippedIds.length; i++) {
      const card = deck.find(c => c.id === flippedIds[i]);
      text += ` - ${card?.cardIndex}`;
    }
    return text;
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-100 to-cyan-100 p-2 sm:p-4 flex flex-col items-center">
      <div className="w-full max-w-4xl mb-2 flex flex-col sm:flex-row justify-between items-center gap-2">
        <Link 
          href="/kids"
          className="bg-white/50 px-4 py-2 rounded-full font-bold text-blue-700 shadow-sm whitespace-nowrap self-start sm:self-auto"
        >
          ⬅️ 뒤로가기
        </Link>
        <div className="flex flex-wrap justify-end gap-2 w-full sm:w-auto">
          <div className="font-bold text-blue-800 text-base sm:text-lg bg-white/50 px-3 sm:px-4 py-2 rounded-full whitespace-nowrap">
            ⏳ {elapsedSeconds}초
          </div>
          <div className="font-bold text-blue-800 text-base sm:text-lg bg-white/50 px-3 sm:px-4 py-2 rounded-full break-all max-w-[80vw] sm:max-w-none">
            계산: {getCurrentDisplay()} = 0
          </div>
        </div>
      </div>
      
      <h1 className="text-2xl sm:text-3xl font-black text-blue-600 mb-2 sm:mb-4 drop-shadow-sm text-center">
        ➖ 빼기 0 게임
      </h1>

      <div className="flex flex-col xl:flex-row w-full max-w-[95%] xl:max-w-7xl gap-4 items-start justify-center">
        {/* Left Side: Leaderboard */}
        <div className="w-full xl:w-72 flex-shrink-0">
          <HighScoreBoard gameKey="subtraction0" unit="초" />
        </div>

        {/* Right Side: Game Board */}
        <div className="flex-1 w-full flex flex-col items-center">
          {gameWon && (
            <div className="w-full mb-4 bg-yellow-100 p-4 rounded-xl shadow border-2 border-yellow-400 text-center animate-bounce">
              <h2 className="text-2xl font-bold text-yellow-600 mb-2">🎉 성공! 게임 끝! 🎉</h2>
              <p className="text-lg font-bold text-gray-700 mb-4">걸린 시간: {elapsedSeconds}초</p>
              <button 
                onClick={initializeGame}
                className="bg-yellow-400 hover:bg-yellow-500 text-white font-bold py-2 px-6 rounded-full shadow-lg transition-transform active:scale-95"
              >
                다시 하기
              </button>
            </div>
          )}

          <div className="w-full bg-white rounded-2xl p-2 sm:p-4 shadow-xl border-4 border-blue-200 xl:mt-0">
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
                      className="absolute inset-0 w-full h-full rounded sm:rounded-lg shadow-sm flex items-center justify-center"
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
                      className="absolute inset-0 w-full h-full rounded sm:rounded-lg shadow-sm overflow-hidden"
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
              className="mt-4 sm:mt-6 bg-blue-400 hover:bg-blue-500 text-white font-bold py-3 px-8 rounded-full shadow-lg transition-transform active:scale-95"
            >
              새로 섞기
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
