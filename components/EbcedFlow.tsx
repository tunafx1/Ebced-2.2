
import React, { useState, useEffect, useMemo } from 'react';
import { UserInfo, AnalysisTopic } from '../types';
import { EBCED_VALUES, Icons } from '../constants';

interface EbcedFlowProps {
  theme: 'dark' | 'light';
  onAnalyze: (info: UserInfo, topics: AnalysisTopic[]) => void;
  isSubmitting: boolean;
}

interface CalculatedData {
  total: number;
  ottoman: string;
  elements: { fire: number; air: number; water: number; earth: number };
}

const EbcedFlow: React.FC<EbcedFlowProps> = ({ theme, onAnalyze, isSubmitting }) => {
  const [info, setInfo] = useState<UserInfo>({
    firstName: '',
    lastName: '',
    birthDate: '',
    birthTime: '',
    birthPlace: '',
    motherName: '',
    fatherName: '',
    isRelationshipAnalysis: false,
    partnerName: '',
    partnerMotherName: '',
    partnerBirthDate: '',
    specialQuestion: ''
  });

  // Helper to calculate Ebced immediately
  const calculateEbced = (text: string) => {
    let total = 0;
    let ottomanStr = '';
    const counts = { fire: 0, air: 0, water: 0, earth: 0 };
    
    // Turkish locale conversion for correct i/İ mapping
    const processedText = (text || '').toLocaleLowerCase('tr');

    for (const char of processedText) {
      const data = EBCED_VALUES[char];
      if (data) {
        total += data.val;
        ottomanStr += data.char;
        counts[data.element]++;
      } else if (char === ' ') {
        ottomanStr += ' ';
      }
    }
    
    const len = (text || '').replace(/\s/g, '').length || 1;
    return {
      total,
      ottoman: ottomanStr.split('').reverse().join(''), // Arabic RTL visual hack
      elements: {
        fire: Math.round((counts.fire / len) * 100),
        air: Math.round((counts.air / len) * 100),
        water: Math.round((counts.water / len) * 100),
        earth: Math.round((counts.earth / len) * 100),
      }
    };
  };

  // Memoize calc to update UI live
  const calc = useMemo(() => calculateEbced(info.firstName), [info.firstName]);
  const partnerCalc = useMemo(() => calculateEbced(info.partnerName || ''), [info.partnerName]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    if (type === 'checkbox') {
       setInfo(prev => ({ ...prev, [name]: (e.target as HTMLInputElement).checked }));
    } else {
       setInfo(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    
    // Manual Validation for better UX
    if (!info.firstName || !info.motherName || !info.birthDate) {
      alert("Lütfen İsim, Anne Adı ve Doğum Tarihi alanlarını doldurunuz. Yıldızname hesabı için bu bilgiler elzemdir.");
      return;
    }

    if (info.isRelationshipAnalysis && (!info.partnerName || !info.partnerMotherName)) {
      alert("İkili uyum analizi için partnerinizin İsim ve Anne Adı bilgilerini giriniz.");
      return;
    }
    
    // Recalculate to ensure we have the latest data
    const currentCalc = calculateEbced(info.firstName);
    let currentPartnerCalc = undefined;

    if (info.isRelationshipAnalysis) {
      currentPartnerCalc = calculateEbced(info.partnerName || '');
    }
    
    onAnalyze({
      ...info,
      ebcedValue: currentCalc.total,
      elementalBalance: currentCalc.elements,
      partnerEbcedValue: currentPartnerCalc?.total,
      partnerElementalBalance: currentPartnerCalc?.elements
    }, [AnalysisTopic.SPIRITUAL]);
  };

  const inputClass = `w-full bg-transparent border-b-2 border-amber-900/30 focus:border-amber-600 outline-none py-2 text-center font-cinzel text-lg transition-all ${theme === 'light' ? 'text-zinc-800 placeholder-zinc-400' : 'text-amber-100 placeholder-amber-900/50'}`;
  const labelClass = "text-[10px] uppercase tracking-[0.2em] text-amber-600/70 font-bold block mb-1 text-center";

  return (
    <form onSubmit={handleSubmit} className="animate-fadeIn max-w-3xl mx-auto">
      <div className="text-center mb-10">
        <div className="inline-block p-4 rounded-full border border-amber-500/20 bg-amber-500/5 mb-4">
          <Icons.Ebced />
        </div>
        <h2 className="text-3xl font-cinzel text-amber-600 dark:text-amber-500 mb-2">Yıldızname Hesabı</h2>
        <p className="font-playfair italic text-zinc-500 text-sm">Harflerin sırrı, kaderin aynasıdır.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-12 relative">
        {/* Main User Section */}
        <div className="space-y-8">
          <div className="relative group">
             <div className="absolute -left-4 top-0 text-4xl opacity-20 group-focus-within:opacity-100 transition-opacity text-amber-800 animate-pulse">
               <Icons.Ink />
             </div>
             <label className={labelClass}>Adınız (Latin Harfleriyle)</label>
             <input 
               name="firstName" 
               value={info.firstName} 
               onChange={handleChange} 
               className={inputClass} 
               placeholder="İsminizi yazın..."
             />
             {/* Live Transliteration */}
             <div className="h-16 mt-2 flex items-center justify-center relative overflow-hidden">
                {info.firstName ? (
                  <div className="text-4xl font-amiri ink-text animate-fadeIn text-right dir-rtl w-full pr-4">
                    {calc.ottoman}
                  </div>
                ) : (
                  <span className="text-xs text-zinc-500 italic">Mürekkep bekliyor...</span>
                )}
             </div>
             <div className="text-center text-xs font-mono text-amber-600/60 mt-1">
               Ebced Değeri: {calc.total}
             </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
             <div>
               <label className={labelClass}>Anne Adı</label>
               <input name="motherName" value={info.motherName} onChange={handleChange} className={inputClass} placeholder="Valide..." />
             </div>
             <div>
               <label className={labelClass}>Baba Adı</label>
               <input name="fatherName" value={info.fatherName} onChange={handleChange} className={inputClass} placeholder="Peder..." />
             </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
             <div className="col-span-1">
               <label className={labelClass}>Tarih</label>
               <input type="date" name="birthDate" value={info.birthDate} onChange={handleChange} className="w-full bg-transparent border-b border-amber-900/20 text-xs py-2 text-center outline-none" />
             </div>
             <div className="col-span-1">
               <label className={labelClass}>Saat</label>
               <input type="time" name="birthTime" value={info.birthTime} onChange={handleChange} className="w-full bg-transparent border-b border-amber-900/20 text-xs py-2 text-center outline-none" />
             </div>
             <div className="col-span-1">
               <label className={labelClass}>Şehir</label>
               <input name="birthPlace" value={info.birthPlace} onChange={handleChange} placeholder="Doğum Yeri" className="w-full bg-transparent border-b border-amber-900/20 text-xs py-2 text-center outline-none" />
             </div>
          </div>

          {/* Elemental Bars */}
          <div className="bg-amber-900/5 p-4 rounded-xl border border-amber-900/10">
            <h4 className="text-center text-xs font-cinzel text-amber-700 mb-3">Anasır-ı Erbaa (Elementler)</h4>
            <div className="flex gap-2 h-24 items-end justify-center px-4">
              <ElementBar label="Ateş" pct={calc.elements.fire} color="bg-red-500" />
              <ElementBar label="Toprak" pct={calc.elements.earth} color="bg-amber-700" />
              <ElementBar label="Hava" pct={calc.elements.air} color="bg-blue-300" />
              <ElementBar label="Su" pct={calc.elements.water} color="bg-blue-600" />
            </div>
          </div>
        </div>

        {/* Vertical Divider / Relationship Toggle */}
        <div className="absolute left-1/2 top-0 bottom-0 w-px bg-gradient-to-b from-transparent via-amber-900/30 to-transparent hidden md:block"></div>

        {/* Right Side: Options / Relationship */}
        <div className="space-y-8">
           <div className="flex items-center justify-center gap-3 mb-8">
             <label className="relative inline-flex items-center cursor-pointer">
               <input type="checkbox" name="isRelationshipAnalysis" checked={info.isRelationshipAnalysis} onChange={handleChange} className="sr-only peer" />
               <div className="w-11 h-6 bg-zinc-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-amber-600"></div>
               <span className="ml-3 text-sm font-cinzel text-amber-600">İkili Uyum (Aşk) Analizi</span>
             </label>
           </div>

           {info.isRelationshipAnalysis ? (
             <div className="space-y-6 animate-fadeIn p-6 rounded-2xl border border-amber-500/20 bg-amber-500/5">
                <h3 className="text-center font-cinzel text-amber-700">Partner Bilgileri</h3>
                <div>
                   <label className={labelClass}>Partner Adı</label>
                   <input name="partnerName" value={info.partnerName} onChange={handleChange} className={inputClass} placeholder="Partnerin İsmi..." />
                   <div className="text-center mt-2 h-8 font-amiri text-2xl ink-text">{partnerCalc.ottoman}</div>
                </div>
                <div>
                   <label className={labelClass}>Partner Anne Adı</label>
                   <input name="partnerMotherName" value={info.partnerMotherName} onChange={handleChange} className={inputClass} placeholder="Partnerin Annesi..." />
                </div>
                <div>
                   <label className={labelClass}>Partner Doğum Tarihi</label>
                   <input type="date" name="partnerBirthDate" value={info.partnerBirthDate} onChange={handleChange} className="w-full bg-transparent border-b border-amber-900/20 text-xs py-2 text-center outline-none" />
                </div>
                <div className="text-xs text-center text-zinc-500 italic mt-4">
                  "İsimlerin enerjisi ve elementlerin uyumu karşılaştırılacaktır."
                </div>
             </div>
           ) : (
             <div className="space-y-6">
                <div>
                  <label className={labelClass}>Özel Bir Sualiniz Var mı?</label>
                  <textarea 
                    name="specialQuestion" 
                    value={info.specialQuestion} 
                    onChange={handleChange} 
                    rows={4} 
                    className={`w-full p-4 rounded-xl border bg-transparent text-sm focus:ring-1 focus:ring-amber-500 outline-none resize-none ${theme === 'light' ? 'border-amber-900/20 placeholder-zinc-400' : 'border-amber-500/20 placeholder-amber-500/30'}`}
                    placeholder="Yıldıznamemde özellikle şuna bakılsın..."
                  />
                </div>
                <div className="p-6 rounded-xl border border-dashed border-amber-900/20 text-center">
                  <p className="text-xs font-playfair text-zinc-500">
                    Sistem, isminizin sayısal değeri ve doğum haritanızın element dengesi üzerinden kadim yöntemlerle analiz yapacaktır.
                  </p>
                </div>
             </div>
           )}
        </div>
      </div>

      <div className="mt-12 flex justify-center">
        <button
          type="submit"
          disabled={isSubmitting}
          className="px-12 py-5 bg-gradient-to-r from-amber-700 to-amber-600 hover:from-amber-600 hover:to-amber-500 text-white font-cinzel text-xl rounded-full shadow-2xl transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed border border-amber-400/30"
        >
          {isSubmitting ? (
             <span className="flex items-center gap-3">
               <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
               Yıldızlar Okunuyor...
             </span>
          ) : "Kader Kilidini Aç"}
        </button>
      </div>
    </form>
  );
};

const ElementBar: React.FC<{ label: string; pct: number; color: string }> = ({ label, pct, color }) => (
  <div className="flex flex-col items-center gap-1 group w-8">
    <div className="w-full bg-zinc-800/20 rounded-t-sm h-16 relative overflow-hidden flex items-end">
      <div 
        className={`w-full transition-all duration-1000 ${color} opacity-70 group-hover:opacity-100`} 
        style={{ height: `${pct}%` }}
      ></div>
    </div>
    <span className="text-[9px] uppercase font-bold text-zinc-500">{label}</span>
    <span className="text-[8px] text-zinc-400">%{pct}</span>
  </div>
);

export default EbcedFlow;
