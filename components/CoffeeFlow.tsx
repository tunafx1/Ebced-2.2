
import React, { useState, useEffect, useRef } from 'react';
import { UserInfo, AnalysisTopic, CoffeePersona } from '../types';
import { Icons } from '../constants';

interface CoffeeFlowProps {
  theme: 'dark' | 'light';
  onAnalyze: (info: UserInfo, topics: AnalysisTopic[], extra: any) => void;
  isSubmitting: boolean;
}

type CoffeePhase = 'MODE_SELECT' | 'VIRTUAL_DRINK' | 'VIRTUAL_FLIP' | 'VIRTUAL_WAIT' | 'PHOTO_UPLOAD' | 'PERSONA_SELECT';

const PERSONAS: { id: CoffeePersona; label: string; desc: string; emoji: string }[] = [
  { id: 'GOSSIP', label: 'Gıybetçi Komşu', desc: 'Samimi, "senli benli", biraz dedikodulu.', emoji: '☕️' },
  { id: 'MYSTIC', label: 'Mistik Şifacı', desc: 'Spiritüel, enerjisel ve derin.', emoji: '🔮' },
  { id: 'REALIST', label: 'Dobra Teyze', desc: 'Gerçekleri saklamayan, sert ama dürüst.', emoji: '🌶️' },
  { id: 'CORPORATE', label: 'Kurumsal Koç', desc: 'Stratejik, kariyer odaklı, plaza dili.', emoji: '💼' },
];

const CoffeeFlow: React.FC<CoffeeFlowProps> = ({ theme, onAnalyze, isSubmitting }) => {
  const [phase, setPhase] = useState<CoffeePhase>('MODE_SELECT');
  const [info, setInfo] = useState<UserInfo>({
    firstName: '',
    coffeeImage: '',
    plateImage: '',
    specialQuestion: '',
    isCupStuck: false,
    isVirtualCoffee: false,
    coffeePersona: 'MYSTIC'
  });
  
  // Virtual Coffee State
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [virtualCoolingTimer, setVirtualCoolingTimer] = useState(5);
  
  const cupInputRef = useRef<HTMLInputElement>(null);
  const plateInputRef = useRef<HTMLInputElement>(null);

  // Device Motion for Virtual Coffee
  useEffect(() => {
    if (phase === 'VIRTUAL_DRINK' || phase === 'VIRTUAL_FLIP') {
      const handleMotion = (e: DeviceOrientationEvent) => {
        if (e.beta && e.gamma) {
          setTilt({ x: e.gamma, y: e.beta }); // Gamma: Left/Right, Beta: Front/Back
          
          // Drink Logic
          if (phase === 'VIRTUAL_DRINK' && e.beta > 60) {
            // Tilted enough to drink
             window.navigator.vibrate?.(50);
          }
        }
      };
      window.addEventListener('deviceorientation', handleMotion);
      return () => window.removeEventListener('deviceorientation', handleMotion);
    }
  }, [phase]);

  useEffect(() => {
    if (phase === 'VIRTUAL_WAIT') {
      const interval = setInterval(() => {
        setVirtualCoolingTimer(prev => {
          if (prev <= 1) {
            clearInterval(interval);
            setPhase('PERSONA_SELECT');
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [phase]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setInfo(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, type: 'CUP' | 'PLATE') => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (type === 'CUP') setInfo(prev => ({ ...prev, coffeeImage: reader.result as string }));
        else setInfo(prev => ({ ...prev, plateImage: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleVirtualComplete = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      const imgData = ctx.createImageData(512, 512);
      for (let i = 0; i < imgData.data.length; i += 4) {
        const val = Math.random() * 255;
        imgData.data[i] = val; // R
        imgData.data[i+1] = val; // G
        imgData.data[i+2] = val; // B
        imgData.data[i+3] = 255; // Alpha
      }
      ctx.putImageData(imgData, 0, 0);
      setInfo(prev => ({ ...prev, isVirtualCoffee: true, coffeeImage: canvas.toDataURL('image/jpeg') }));
    }
  };

  const validateAndSetPhase = (nextPhase: CoffeePhase) => {
    if (!info.firstName.trim()) {
      alert("Lütfen önce falına bakılacak kişinin ismini giriniz.");
      return;
    }
    setPhase(nextPhase);
  };

  const submitAnalysis = () => {
    if (!info.firstName.trim()) {
      alert("Lütfen isim alanını doldurunuz.");
      return;
    }
    onAnalyze(info, [AnalysisTopic.SPIRITUAL], null);
  };

  const btnClass = `w-full py-4 rounded-xl font-cinzel text-lg transition-all shadow-lg active:scale-95 border ${theme === 'light' ? 'bg-white/80 border-amber-200 text-amber-800 hover:bg-amber-50' : 'bg-zinc-900/60 border-amber-500/30 text-amber-500 hover:bg-zinc-800'}`;
  
  if (phase === 'MODE_SELECT') {
    return (
      <div className="space-y-8 animate-fadeIn text-center">
        <h2 className="text-2xl font-cinzel text-amber-500">Kahve Falı Ritüeli</h2>
        <div className="space-y-4">
           <input
             placeholder="Fal Sahibinin Adı..."
             name="firstName"
             value={info.firstName}
             onChange={handleInputChange}
             className={`w-full p-3 rounded-xl border bg-transparent text-center outline-none ${theme === 'light' ? 'border-zinc-300' : 'border-zinc-700'}`}
           />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
          <button onClick={() => validateAndSetPhase('PHOTO_UPLOAD')} className={btnClass}>
             <div className="text-4xl mb-2">📸</div>
             Fotoğraf Yükle
             <div className="text-xs font-playfair opacity-70 mt-1">İçtiğiniz kahvenin fotoğrafları</div>
          </button>
          <button onClick={() => validateAndSetPhase('VIRTUAL_DRINK')} className={btnClass}>
             <div className="text-4xl mb-2">📱</div>
             Sanal Kahve
             <div className="text-xs font-playfair opacity-70 mt-1">Kahven yoksa sanal iç</div>
          </button>
        </div>
      </div>
    );
  }

  if (phase === 'VIRTUAL_DRINK') {
    return (
      <div className="flex flex-col items-center justify-center space-y-8 animate-fadeIn py-12">
        <div 
          className="w-48 h-48 rounded-full border-4 border-amber-900 bg-[#3e2723] shadow-2xl flex items-center justify-center transition-transform duration-300 relative overflow-hidden"
          style={{ transform: `rotateX(${tilt.y}deg) rotateY(${tilt.x}deg)` }}
          onClick={() => setPhase('VIRTUAL_FLIP')} // Fallback if no sensors
        >
          <div className="absolute inset-2 rounded-full border border-white/10 opacity-50"></div>
          <span className="text-white/50 text-xs font-cinzel">İÇMEK İÇİN TELEFONU DİKLE</span>
        </div>
        <div className="text-center space-y-2">
          <h3 className="text-xl font-cinzel text-amber-500">Kahveni Yudumla</h3>
          <p className="text-sm text-zinc-500">Telefonu ağzına götürüp içiyormuş gibi yap veya fincana dokun.</p>
        </div>
        <button onClick={() => setPhase('MODE_SELECT')} className="text-xs text-zinc-500 hover:text-amber-500 underline">Geri Dön</button>
      </div>
    );
  }

  if (phase === 'VIRTUAL_FLIP') {
    return (
      <div className="flex flex-col items-center justify-center space-y-8 animate-fadeIn py-12">
        <div 
           onClick={() => { handleVirtualComplete(); setPhase('VIRTUAL_WAIT'); }}
           className="w-48 h-48 rounded-full border-4 border-zinc-200 bg-white shadow-2xl flex items-center justify-center cursor-pointer animate-pulse"
        >
          <span className="text-zinc-400 font-cinzel text-4xl">⟲</span>
        </div>
        <h3 className="text-xl font-cinzel text-amber-500">Fincanı Kapat</h3>
        <p className="text-sm text-zinc-500">Ters çevirip kapatmak için dokun.</p>
        <button onClick={() => setPhase('VIRTUAL_DRINK')} className="text-xs text-zinc-500 hover:text-amber-500 underline">Geri Dön</button>
      </div>
    );
  }

  if (phase === 'VIRTUAL_WAIT') {
    return (
      <div className="flex flex-col items-center justify-center space-y-8 animate-fadeIn py-12">
         <div className="relative">
           <div className="w-32 h-32 rounded-full bg-amber-900/20 animate-ping absolute top-0 left-0"></div>
           <div className="w-32 h-32 rounded-full border-2 border-amber-500 flex items-center justify-center relative z-10 bg-zinc-900">
             <span className="text-4xl font-cinzel text-amber-500">{virtualCoolingTimer}</span>
           </div>
         </div>
         <h3 className="text-xl font-cinzel text-amber-500">Fincan Soğuyor...</h3>
         <p className="text-sm text-zinc-500">Niyetini tut, şekiller oluşuyor.</p>
      </div>
    );
  }

  if (phase === 'PHOTO_UPLOAD') {
    return (
      <div className="space-y-8 animate-fadeIn">
        <h3 className="text-xl font-cinzel text-center text-amber-500">Fincan ve Tabak</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
           {/* Cup Upload */}
           <div 
             onClick={() => cupInputRef.current?.click()}
             className={`aspect-square rounded-2xl border-2 border-dashed flex flex-col items-center justify-center cursor-pointer overflow-hidden ${theme === 'light' ? 'border-zinc-300 bg-white/50' : 'border-zinc-700 bg-zinc-900/30'}`}
           >
             {info.coffeeImage ? (
               <img src={info.coffeeImage} className="w-full h-full object-cover" />
             ) : (
               <>
                 <span className="text-4xl mb-2">☕️</span>
                 <span className="text-xs font-cinzel text-zinc-500">Fincan İçi</span>
               </>
             )}
             <input type="file" hidden ref={cupInputRef} onChange={(e) => handleFileChange(e, 'CUP')} accept="image/*" />
           </div>

           {/* Plate Upload */}
           <div 
             onClick={() => plateInputRef.current?.click()}
             className={`aspect-square rounded-2xl border-2 border-dashed flex flex-col items-center justify-center cursor-pointer overflow-hidden ${theme === 'light' ? 'border-zinc-300 bg-white/50' : 'border-zinc-700 bg-zinc-900/30'}`}
           >
             {info.plateImage ? (
               <img src={info.plateImage} className="w-full h-full object-cover" />
             ) : (
               <>
                 <span className="text-4xl mb-2">🍽️</span>
                 <span className="text-xs font-cinzel text-zinc-500">Tabak</span>
               </>
             )}
             <input type="file" hidden ref={plateInputRef} onChange={(e) => handleFileChange(e, 'PLATE')} accept="image/*" />
           </div>
        </div>

        {/* Plate Stuck Checkbox */}
        <div className="flex justify-center">
          <label className="flex items-center gap-3 cursor-pointer group">
            <input 
              type="checkbox" 
              checked={info.isCupStuck} 
              onChange={(e) => setInfo(prev => ({ ...prev, isCupStuck: e.target.checked }))}
              className="w-5 h-5 accent-amber-600"
            />
            <span className={`font-playfair text-sm ${theme === 'light' ? 'text-zinc-700' : 'text-zinc-300'} group-hover:text-amber-500 transition-colors`}>
              Tabağım fincana yapıştı (Dileğim kabul olsun)
            </span>
          </label>
        </div>

        <div className="flex gap-4">
           <button onClick={() => setPhase('MODE_SELECT')} className="flex-1 py-4 text-zinc-500 border border-zinc-700 rounded-xl hover:bg-zinc-800">Geri</button>
           <button 
            onClick={() => setPhase('PERSONA_SELECT')}
            disabled={!info.coffeeImage}
            className={`flex-[2] py-4 rounded-xl font-cinzel text-lg transition-all shadow-lg active:scale-95 border ${theme === 'light' ? 'bg-amber-100 border-amber-200 text-amber-800 hover:bg-amber-200' : 'bg-amber-900/40 border-amber-500/30 text-amber-500 hover:bg-amber-900/60'} disabled:opacity-50`}
          >
            Devam Et
          </button>
        </div>
      </div>
    );
  }

  if (phase === 'PERSONA_SELECT') {
    return (
      <div className="space-y-8 animate-fadeIn">
        <h3 className="text-xl font-cinzel text-center text-amber-500">Yorumcunu Seç</h3>
        
        {/* Name confirmation/edit in final step */}
        <div className="text-center">
             <input
             placeholder="Adınız..."
             name="firstName"
             value={info.firstName}
             onChange={handleInputChange}
             className={`w-1/2 mx-auto p-2 border-b bg-transparent text-center outline-none text-sm ${theme === 'light' ? 'border-zinc-300 text-zinc-800' : 'border-zinc-700 text-zinc-300'}`}
           />
        </div>

        <div className="grid grid-cols-1 gap-4">
          {PERSONAS.map(p => (
            <button
              key={p.id}
              onClick={() => setInfo(prev => ({ ...prev, coffeePersona: p.id }))}
              className={`p-4 rounded-xl border flex items-center gap-4 transition-all text-left ${
                info.coffeePersona === p.id 
                ? 'bg-amber-600/20 border-amber-500 ring-1 ring-amber-500' 
                : theme === 'light' ? 'bg-white border-zinc-200 hover:border-amber-300' : 'bg-zinc-900 border-zinc-800 hover:border-amber-900'
              }`}
            >
              <div className="text-3xl">{p.emoji}</div>
              <div>
                <div className={`font-cinzel text-sm ${info.coffeePersona === p.id ? 'text-amber-500' : theme === 'light' ? 'text-zinc-800' : 'text-zinc-300'}`}>
                  {p.label}
                </div>
                <div className="text-xs text-zinc-500 font-playfair">{p.desc}</div>
              </div>
            </button>
          ))}
        </div>

        <div className="space-y-4 pt-4 border-t border-amber-500/10">
          <h4 className="text-center font-cinzel text-sm text-amber-600">Özel Sorun veya Sesli Notun</h4>
          <textarea
             name="specialQuestion"
             value={info.specialQuestion}
             onChange={handleInputChange}
             rows={3}
             placeholder="Örn: İş yerinde çok gerginim, buna odaklanır mısın? (Sesli not gibi yazın)"
             className={`w-full p-4 rounded-xl border bg-transparent text-sm focus:ring-1 focus:ring-amber-500 outline-none resize-none ${theme === 'light' ? 'border-zinc-300' : 'border-zinc-700'}`}
          />
        </div>

        <div className="flex gap-4">
          <button onClick={() => setPhase('PHOTO_UPLOAD')} className="flex-1 py-4 text-zinc-500 border border-zinc-700 rounded-full hover:bg-zinc-800">Geri</button>
          <button 
            onClick={submitAnalysis}
            disabled={isSubmitting}
            className="flex-[2] py-5 bg-gradient-to-r from-amber-700 to-amber-600 hover:from-amber-600 hover:to-amber-500 text-white font-cinzel text-xl rounded-full shadow-2xl transition-all active:scale-95 disabled:opacity-50"
          >
            {isSubmitting ? (
              <span className="flex items-center justify-center gap-3">
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                Fincan Okunuyor...
              </span>
            ) : "Falı Kapat ve Yorumla"}
          </button>
        </div>
      </div>
    );
  }

  return null;
};

export default CoffeeFlow;
