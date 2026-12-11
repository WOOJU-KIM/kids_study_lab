"use client";

// 브라우저 기본 alert, confirm 대신 사용할 수 있는 예쁘고 부드러운 커스텀 모달 유틸리티
// React 훅(Hook) 없이 일반 함수(Vanilla JS)로 동작하여 어디서든 쉽게 호출 가능합니다.

export function customAlert(message: string): Promise<void> {
  return new Promise((resolve) => {
    if (typeof document === "undefined") {
      resolve();
      return;
    }

    const overlay = document.createElement("div");
    overlay.className = "fixed inset-0 z-[99999] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-fade-in";
    
    const box = document.createElement("div");
    box.className = "bg-white rounded-3xl shadow-2xl p-8 max-w-sm w-full text-center border-4 border-orange-200 animate-pop-in";
    
    const text = document.createElement("p");
    text.className = "text-xl font-bold text-gray-700 mb-8 whitespace-pre-line";
    text.innerText = message;
    
    const btn = document.createElement("button");
    btn.className = "px-8 py-3 bg-orange-400 hover:bg-orange-500 text-white font-bold rounded-xl transition-transform active:scale-95 text-lg shadow-md";
    btn.innerText = "확인";
    
    btn.onclick = () => {
      document.body.removeChild(overlay);
      resolve();
    };
    
    box.appendChild(text);
    box.appendChild(btn);
    overlay.appendChild(box);
    document.body.appendChild(overlay);
    
    btn.focus();
  });
}

export function customConfirm(message: string, confirmText = "네", cancelText = "아니오"): Promise<boolean> {
  return new Promise((resolve) => {
    if (typeof document === "undefined") {
      resolve(false);
      return;
    }

    const overlay = document.createElement("div");
    overlay.className = "fixed inset-0 z-[99999] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-fade-in";
    
    const box = document.createElement("div");
    box.className = "bg-white rounded-3xl shadow-2xl p-8 max-w-sm w-full text-center border-4 border-orange-200 animate-pop-in";
    
    const text = document.createElement("p");
    text.className = "text-xl font-bold text-gray-700 mb-8 whitespace-pre-line leading-relaxed";
    text.innerText = message;
    
    const btnContainer = document.createElement("div");
    btnContainer.className = "flex gap-4 justify-center";
    
    const btnNo = document.createElement("button");
    btnNo.className = "flex-1 px-4 py-3 bg-gray-200 hover:bg-gray-300 text-gray-700 font-bold rounded-xl transition-transform active:scale-95 text-lg";
    btnNo.innerText = cancelText;
    
    const btnYes = document.createElement("button");
    btnYes.className = "flex-1 px-4 py-3 bg-sky-400 hover:bg-sky-500 text-white font-bold rounded-xl transition-transform active:scale-95 text-lg shadow-md";
    btnYes.innerText = confirmText;
    
    const cleanup = () => {
      document.body.removeChild(overlay);
    };

    btnNo.onclick = () => {
      cleanup();
      resolve(false);
    };

    btnYes.onclick = () => {
      cleanup();
      resolve(true);
    };
    
    btnContainer.appendChild(btnNo);
    btnContainer.appendChild(btnYes);
    
    box.appendChild(text);
    box.appendChild(btnContainer);
    overlay.appendChild(box);
    document.body.appendChild(overlay);
    
    btnYes.focus();
  });
}

export function customPinPrompt(correctPin: string, maxLength: number = 8, titleStr: string = "부모님 전용 공간", textStr: string = "비밀번호를 입력해주세요."): Promise<boolean> {
  return new Promise((resolve) => {
    if (typeof document === "undefined") {
      resolve(false);
      return;
    }

    const overlay = document.createElement("div");
    overlay.className = "fixed inset-0 z-[99999] flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 animate-fade-in";
    
    const box = document.createElement("div");
    box.className = "bg-white rounded-3xl shadow-2xl p-8 max-w-sm w-full text-center border-4 border-purple-300 animate-pop-in";
    
    const emoji = document.createElement("div");
    emoji.className = "text-6xl mb-4";
    emoji.innerText = "👨‍👩‍👧";

    const title = document.createElement("h2");
    title.className = "text-2xl font-black text-gray-700 mb-2";
    title.innerText = titleStr;

    const text = document.createElement("p");
    text.className = "text-gray-500 mb-6 font-medium";
    text.innerText = textStr;
    
    const input = document.createElement("input");
    input.type = "password";
    input.maxLength = maxLength;
    input.placeholder = "*".repeat(maxLength);
    input.className = "w-full text-center text-3xl tracking-widest font-black p-4 border-2 border-gray-200 rounded-2xl mb-6 focus:outline-none focus:border-purple-500 transition-colors";
    
    const btnContainer = document.createElement("div");
    btnContainer.className = "flex gap-4 justify-center";
    
    const btnNo = document.createElement("button");
    btnNo.className = "flex-1 px-4 py-4 bg-gray-200 hover:bg-gray-300 text-gray-700 font-bold rounded-xl transition-transform active:scale-95 text-lg";
    btnNo.innerText = "취소";
    
    const btnYes = document.createElement("button");
    btnYes.className = "flex-1 px-4 py-4 bg-purple-500 hover:bg-purple-600 text-white font-bold rounded-xl transition-transform active:scale-95 text-lg shadow-md";
    btnYes.innerText = "확인";
    
    const cleanup = () => {
      document.body.removeChild(overlay);
    };

    btnNo.onclick = () => {
      cleanup();
      resolve(false);
    };

    btnYes.onclick = () => {
      if (input.value === correctPin) {
        cleanup();
        resolve(true);
      } else {
        input.classList.add("border-red-500", "animate-shake", "text-red-500");
        setTimeout(() => {
          input.classList.remove("border-red-500", "animate-shake", "text-red-500");
          input.value = "";
          input.focus();
        }, 500);
      }
    };
    
    input.onkeydown = (e) => {
      if (e.key === "Enter") {
        btnYes.click();
      }
    };
    
    btnContainer.appendChild(btnNo);
    btnContainer.appendChild(btnYes);
    
    box.appendChild(emoji);
    box.appendChild(title);
    box.appendChild(text);
    box.appendChild(input);
    box.appendChild(btnContainer);
    overlay.appendChild(box);
    document.body.appendChild(overlay);
    
    input.focus();
  });
}
