import React from "react";
import { Sticker } from "../utils/dbStore";

export default function IceCreamBoard({ stickers }: { stickers: Sticker[] }) {
  const total = stickers.length;
  const completed = Math.floor(total / 10);
  const current = total % 10;

  const Stamp = ({ index }: { index: number }) => {
    const active = current > index;
    return (
      <div 
        className={`w-10 h-10 md:w-12 md:h-12 rounded-full border-4 flex items-center justify-center text-xl md:text-2xl transition-all duration-500 
        ${active ? 'bg-pink-100 border-pink-400 scale-100 shadow-inner' : 'bg-gray-50 border-gray-300 border-dashed scale-95 opacity-50'}`}
      >
        {active ? '🍦' : ''}
      </div>
    );
  };

  return (
    <div className="flex flex-col items-center w-full">
      {completed > 0 && (
        <div className="mb-2 md:mb-4 bg-yellow-100 border-4 border-yellow-300 px-4 py-1.5 md:py-2 rounded-full text-sm md:text-base font-black text-yellow-700 shadow-md animate-bounce text-center">
          🎉 사줘야 할 아이스크림: {completed}개!
        </div>
      )}
      
      <div className="flex flex-col items-center gap-1.5 mb-2 bg-pink-50 py-4 px-8 rounded-3xl border-4 border-pink-300 shadow-md relative w-full max-w-[240px]">
        {/* 아이스크림 콘 모양 도장판 */}
        <div className="flex justify-center gap-1.5">
          <Stamp index={0} />
        </div>
        <div className="flex justify-center gap-1.5">
          <Stamp index={1} />
          <Stamp index={2} />
        </div>
        <div className="flex justify-center gap-1.5">
          <Stamp index={3} />
          <Stamp index={4} />
          <Stamp index={5} />
        </div>
        <div className="flex justify-center gap-1.5 mt-1">
          {/* 콘 부분 */}
          <Stamp index={6} />
          <Stamp index={7} />
        </div>
        <div className="flex justify-center gap-1.5">
          <Stamp index={8} />
          <Stamp index={9} />
        </div>
      </div>
      <p className="text-gray-500 font-bold text-sm">
        현재 {current} / 10 개
      </p>
    </div>
  );
}
