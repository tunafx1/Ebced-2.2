
import React, { useState, useEffect, useRef } from 'react';
import { UserInfo, AnalysisTopic } from '../types';
import { Icons } from '../constants';

interface TarotFlowProps {
  theme: 'dark' | 'light';
  onAnalyze: (info: UserInfo, topics: AnalysisTopic[], extra: any) => void;
  isSubmitting: boolean;
}

const TAROT_CARDS = [
  "The Fool", "The Magician", "The High Priestess", "The Empress", "The Emperor", 
  "The Hierophant", "The Lovers", "The Chariot", "Strength", "The Hermit", 
  "Wheel of Fortune", "Justice", "The Hanged Man", "Death", "Temperance", 
  "The Devil", "The Tower", "The Star", "The Moon", "The Sun", "Judgement", "The World"
];

const TarotFlow: React.FC<TarotFlowProps> = ({ theme, onAnalyze, isSubmitting }) => {
  const [phase, setPhase] = useState<'INTENT' | 'BREATH' | 'SHUFFLE' | 'PICK'>('INTENT');
  const [name, setName] = useState('');
  const [intent, setIntent] = useState('');
  const [selectedTopic, setSelectedTopic] = useState<AnalysisTopic>(AnalysisTopic.SPIRITUAL);
  const [shuffleAmount, setShuffleAmount] = useState(0);
  const [selectedCards, setSelectedCards] = useState<string[]>([]);
  const [breathCount, setBreathCount] = useState(7);
  
  useEffect(() => {
    if (phase === 'BREATH') {
      const timer = setInterval(() => {
        setBreathCount(prev => {
          if (prev <= 1) {
            clearInterval(timer);
            setPhase('SHUFFLE');
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [phase]);

  // Shake detection logic
  useEffect(() => {
    if (phase === 'SHUFFLE') {
      const handleMotion = (event: DeviceMotionEvent) => {
        const acc = event.accelerationIncludingGravity;
        if (!acc) return;
        const total = Math.abs(acc.x || 0) + Math.abs(acc.y || 0) + Math.abs(acc.z || 0);
        if (total > 20) {
          setShuffleAmount(prev => {
            const next = prev + 2;
            if (next % 10 === 0) window.navigator.vibrate?.(50);
            return Math.min(next, 100);
          });
        }
      };
      window.addEventListener('devicemotion', handleMotion);
      return () => window.removeEventListener('devicemotion', handleMotion);
    }
  }, [phase]);

  const handlePickCard = (card: string) => {
    if (selectedCards.length < 3 && !selectedCards.includes(card)) {
      window.navigator.vibrate?.([30, 10, 30]);
      const newSelection = [...selectedCards, card];
      setSelectedCards(newSelection);
      if (newSelection.length === 3) {
        onAnalyze({ firstName: name || 'Gezgin', tarotIntent: intent }, [selectedTopic], { cards: newSelection });
      }
    }
  };

  const inputClasses = `w-full p-4 rounded-2xl border bg-transparent text-center focus:ring-1 focus:ring-amber-500 outline-none transition-all ${theme === 'light' ? 'border-zinc-300' : 'border-zinc-800'}`;

  if (phase === 'INTENT') {
    return (
      <div className="space-y-8 animate-fadeIn text-center">
        <div className="space-y-4">
          <h2 className="text-2xl font-cinzel text-amber-500">Kimin Kaderine Bakıyoruz?</h2>
          <input 
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Adınızı lütfedin..."
            className={inputClasses}
          />
        </div>

        <div className="space-y-4">
          <h2 className="text-xl font-cinzel text-amber-500/80">Niyetiniz Nedir?</h2>
          <div className="flex flex-wrap justify-center gap-3">
            {Object.values(AnalysisTopic).map(t => (
              <button 
                key={t}
                onClick={() => setSelectedTopic(t)}
                className={`px-4 py-2 rounded-full border text-[10px] font-cinzel transition-all ${selectedTopic === t ? 'bg-amber-600 border-amber-400 text-white shadow-lg' : 'border-amber-900/30 text-amber-500/60 hover:border-amber-500/40'}`}
              >
                {t}
              </button>
            ))}
          </div>
          <textarea 
            value={intent}
            onChange={(e) => setIntent(e.target.value)}
            placeholder="Sorunuzu veya niyetinizi buraya fısıldayın..."
            className={inputClasses}
            rows={3}
          />
        </div>

        <button 
          onClick={() => setPhase('BREATH')}
          disabled={!intent || !name}
          className="w-full py-4 bg-amber-600 text-white font-cinzel rounded-xl hover:bg-amber-500 disabled:opacity-50 disabled:grayscale transition-all shadow-xl active:scale-95"
        >
          Odaklanmaya Başla
        </button>
      </div>
    );
  }

  if (phase === 'BREATH') {
    return (
      <div className="flex flex-col items-center justify-center space-y-12 py-12 animate-fadeIn">
        <div className="relative">
          <div className="w-48 h-48 rounded-full border-4 border-amber-500/20 animate-[ping_4s_linear_infinite]"></div>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-32 h-32 rounded-full border-2 border-amber-500 animate-[pulse_3s_ease-in-out_infinite] flex items-center justify-center">
              <span className="text-4xl font-cinzel text-amber-500">{breathCount}</span>
            </div>
          </div>
        </div>
        <div className="text-center">
          <h3 className="text-2xl font-cinzel text-amber-500 mb-2">Derin Bir Nefes Al, {name}</h3>
          <p className="text-zinc-500 italic font-playfair">Niyetini zihninde parlat...</p>
        </div>
      </div>
    );
  }

  if (phase === 'SHUFFLE') {
    return (
      <div className="space-y-12 py-12 text-center animate-fadeIn">
        <div className="flex justify-center -space-x-12 perspective-1000">
          {[...Array(5)].map((_, i) => (
            <div 
              key={i}
              className={`w-24 h-40 bg-zinc-900 border-2 border-amber-500/50 rounded-lg shadow-2xl transition-transform duration-300`}
              style={{ transform: `rotateY(${shuffleAmount * 2}deg) rotateZ(${i * 5 - 10}deg)` }}
            >
              <div className="w-full h-full opacity-20 bg-[url('https://www.transparenttextures.com/patterns/dark-leather.png')]"></div>
            </div>
          ))}
        </div>
        <div>
          <h3 className="text-xl font-cinzel text-amber-500 mb-4">Desteyi Karıştır</h3>
          <p className="text-sm text-zinc-500 font-playfair mb-8">
            {window.DeviceMotionEvent ? "Telefonu salla veya aşağıdaki butona bas." : "Aşağıdaki butona basarak enerjini aktar."}
          </p>
          <div className="w-full max-w-xs mx-auto h-2 bg-zinc-800 rounded-full overflow-hidden mb-8">
            <div className="h-full bg-amber-500 transition-all duration-300" style={{ width: `${shuffleAmount}%` }}></div>
          </div>
          <button 
            onClick={() => setShuffleAmount(prev => Math.min(prev + 20, 100))}
            className="px-8 py-3 rounded-full border border-amber-500 text-amber-500 font-cinzel hover:bg-amber-500 hover:text-white transition-all shadow-lg active:scale-95"
          >
            Enerjini Aktar
          </button>
          {shuffleAmount >= 100 && (
            <button 
              onClick={() => setPhase('PICK')}
              className="block w-full mt-8 py-4 bg-amber-600 text-white font-cinzel rounded-xl animate-bounce shadow-2xl"
            >
              Kartları Seç
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fadeIn">
      <div className="text-center mb-8">
        <h3 className="text-xl font-cinzel text-amber-500">Seçimini Yap, {name}</h3>
        <p className="text-xs text-zinc-500">{selectedCards.length} / 3 kart masada</p>
      </div>
      <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-2 max-h-[400px] overflow-y-auto p-4 custom-scrollbar">
        {TAROT_CARDS.concat(TAROT_CARDS).map((card, i) => {
          const isSelected = selectedCards.includes(`${card}-${i}`);
          return (
            <div 
              key={i}
              onClick={() => handlePickCard(`${card}-${i}`)}
              className={`aspect-[2/3] cursor-pointer rounded-md border transition-all duration-500 transform hover:-translate-y-2 ${
                isSelected 
                ? 'bg-amber-600 border-amber-400 scale-110 rotate-3 z-10 shadow-[0_0_20px_rgba(245,158,11,0.5)]' 
                : 'bg-zinc-900 border-zinc-800 hover:border-amber-500/50'
              }`}
            >
              <div className="w-full h-full opacity-10 bg-[url('https://www.transparenttextures.com/patterns/pinstriped-suit.png')]"></div>
            </div>
          );
        })}
      </div>
      {isSubmitting && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex flex-col items-center justify-center text-amber-500 font-cinzel">
          <div className="w-16 h-16 border-4 border-amber-500/20 border-t-amber-500 rounded-full animate-spin mb-4"></div>
          Sırlar Çözülüyor...
        </div>
      )}
    </div>
  );
};

export default TarotFlow;
