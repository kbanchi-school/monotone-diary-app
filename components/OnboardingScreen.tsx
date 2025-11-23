import React, { useState } from 'react';

interface OnboardingScreenProps {
  onComplete: () => void;
}

const slides = [
  {
    title: "Friend's Todayへようこそ",
    description: "日々の出来事をシンプルに記録できる、心落ち着く日記アプリです。\nあなたのペースで、思い出を綴りましょう。",
    icon: "📖",
    color: "bg-sky-50",
  },
  {
    title: "カレンダーで振り返る",
    description: "書いた日記はカレンダーからいつでも見返すことができます。\n「あの時、何を考えていたかな？」\n過去の自分に出会う旅に出ましょう。",
    icon: "📅",
    color: "bg-sky-100",
  },
  {
    title: "特別な「手紙」の交換",
    description: "友達とのやり取りは、チャットではなく「手紙」形式。\n履歴は残らず、届いた最新の手紙だけを読むことができます。\n一通一通を大切にする、特別な体験です。",
    icon: "✉️",
    color: "bg-sky-200",
  },
  {
    title: "安心のプライバシー",
    description: "友達とはいつでも関係を解消したり、ブロックしたりできます。\nあなたの心を守るための機能も備えています。\n安心してご利用ください。",
    icon: "🛡️",
    color: "bg-sky-100",
  },
];

const OnboardingScreen: React.FC<OnboardingScreenProps> = ({ onComplete }) => {
  const [currentIndex, setCurrentIndex] = useState(0);

  const handleNext = () => {
    if (currentIndex < slides.length - 1) {
      setCurrentIndex(prev => prev + 1);
    } else {
      onComplete();
    }
  };

  return (
    <div className="min-h-screen bg-sky-50 flex items-center justify-center p-4 font-sans">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl overflow-hidden flex flex-col min-h-[500px] animate-fade-in">
        
        {/* Slide Content */}
        <div className={`flex-1 flex flex-col items-center justify-center p-8 text-center transition-all duration-500 ease-in-out ${slides[currentIndex].color}`}>
          <div className="text-8xl mb-8 animate-bounce">
            {slides[currentIndex].icon}
          </div>
          <h2 className="text-2xl font-bold text-slate-800 mb-6">
            {slides[currentIndex].title}
          </h2>
          <p className="text-slate-600 leading-loose whitespace-pre-wrap">
            {slides[currentIndex].description}
          </p>
        </div>

        {/* Navigation */}
        <div className="p-6 bg-white border-t border-sky-100">
          <div className="flex justify-center space-x-2 mb-6">
            {slides.map((_, index) => (
              <div
                key={index}
                className={`w-2.5 h-2.5 rounded-full transition-colors ${
                  index === currentIndex ? 'bg-teal-600' : 'bg-slate-300'
                }`}
              />
            ))}
          </div>
          
          <button
            onClick={handleNext}
            className="w-full py-4 bg-teal-600 text-white font-bold rounded-xl hover:bg-teal-500 active:bg-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-400 focus:ring-offset-2 transition-all shadow-md"
          >
            {currentIndex === slides.length - 1 ? "はじめる" : "次へ"}
          </button>
          
          {currentIndex < slides.length - 1 && (
             <button
                onClick={onComplete}
                className="w-full mt-3 py-2 text-slate-400 text-sm hover:text-slate-600 font-medium transition-colors"
             >
                スキップ
             </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default OnboardingScreen;