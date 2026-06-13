
import React, { useState, useEffect } from 'react';
import { UserInfo, AnalysisTopic, AnalysisState, FortuneType, FortuneRecord } from './types';
import { analyzeFortune } from './services/geminiService';
import { saveToGoogleSheets } from './services/googleSheetsService';
import AnalysisForm from './components/AnalysisForm';
import ResultDisplay from './components/ResultDisplay';
import Dashboard from './components/Dashboard';
import MysticBackground from './components/MysticBackground';
import TarotFlow from './components/TarotFlow';
import EbcedFlow from './components/EbcedFlow';
import CoffeeFlow from './components/CoffeeFlow';
import { Icons } from './constants';

import { GoogleAuthProvider, signInWithPopup, User, onAuthStateChanged, signOut } from 'firebase/auth';
import { collection, query, orderBy, onSnapshot, addDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from './firebase';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [hasKey, setHasKey] = useState<boolean | null>(null);
  const [showSettings, setShowSettings] = useState(false);
  const [theme, setTheme] = useState<'dark' | 'light'>(
    (localStorage.getItem('app_theme') as 'dark' | 'light') || 'dark'
  );
  
  const [state, setState] = useState<AnalysisState>({
    isAnalyzing: false,
    resultMarkdown: '',
    visualPrompt: '',
    audioText: '',
    imageUrl: null,
    error: null,
    currentFortune: null,
    history: [],
    googleSheetsUrl: localStorage.getItem('google_sheets_url') || '',
    tarotPhase: 'INTENT',
    tarotChat: []
  });

  useEffect(() => {
    checkKey();
    
    const unsubscribeAuth = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthLoading(false);
      
      if (currentUser) {
        const q = query(
          collection(db, `users/${currentUser.uid}/fortunes`),
          orderBy('createdAt', 'desc')
        );
        const unsubscribeSnapshot = onSnapshot(q, (snapshot) => {
          const historical: FortuneRecord[] = [];
          snapshot.forEach((docSnap) => {
            const data = docSnap.data();
            historical.push({
              id: docSnap.id,
              type: data.type,
              date: data.date,
              resultMarkdown: data.resultMarkdown,
              visualPrompt: data.visualPrompt || '',
              audioText: data.audioText || '',
              userName: data.userName,
              question: data.question
            } as FortuneRecord);
          });
          setState(prev => ({ ...prev, history: historical }));
        });
        
        return () => unsubscribeSnapshot();
      } else {
        setState(prev => ({ ...prev, history: [] }));
      }
    });

    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
      document.documentElement.classList.remove('light');
    } else {
      document.documentElement.classList.add('light');
      document.documentElement.classList.remove('dark');
    }
    document.body.className = theme;
    localStorage.setItem('app_theme', theme);
    
    return () => unsubscribeAuth();
  }, [theme]);

  const toggleTheme = () => setTheme(prev => prev === 'dark' ? 'light' : 'dark');

  const handleLogin = async () => {
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
    } catch (error) {
      console.error("Login failed", error);
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
  };

  const checkKey = async () => {
    setHasKey(true);
  };

  const saveToHistory = async (record: FortuneRecord) => {
    if (!user) return;
    try {
      await addDoc(collection(db, `users/${user.uid}/fortunes`), {
        userId: user.uid,
        type: record.type,
        date: record.date,
        resultMarkdown: record.resultMarkdown,
        visualPrompt: record.visualPrompt || '',
        audioText: record.audioText || '',
        userName: record.userName || 'İsimsiz',
        question: record.question || 'Soru',
        createdAt: serverTimestamp()
      });
    } catch (e) {
      console.error("Failed to save to Firebase", e);
    }
  };

  const handleOpenKeySelector = async () => {
    await (window as any).aistudio.openSelectKey();
    setHasKey(true);
  };

  const updateSheetsUrl = (url: string) => {
    localStorage.setItem('google_sheets_url', url);
    setState(prev => ({ ...prev, googleSheetsUrl: url }));
  };

  const handleFortuneSelect = (type: FortuneType) => {
    setState(prev => ({ ...prev, currentFortune: type }));
  };

  const handleSelectRecord = (record: FortuneRecord) => {
    setState(prev => ({
      ...prev,
      currentFortune: record.type,
      resultMarkdown: record.resultMarkdown,
      visualPrompt: record.visualPrompt,
      audioText: record.audioText,
      imageUrl: record.imageUrl || null
    }));
  };

  const handleAnalyze = async (info: UserInfo, topics: AnalysisTopic[], extra?: any) => {
    if (!state.currentFortune) return;
    
    setState(prev => ({ ...prev, isAnalyzing: true, error: null }));
    try {
      const rawResult = await analyzeFortune(state.currentFortune, info, topics, extra);
      
      const visualPromptMatch = rawResult.match(/\[GÖRSEL_PROMPT\]\n([\s\S]*?)(?:\n\*\*\[|$)/);
      const audioTextMatch = rawResult.match(/\[SESLI_NOT\]\n([\s\S]*?)(?:\n\*\*\[|$)/);
      
      const markdownClean = rawResult
        .split('**[GÖRSEL_PROMPT]**')[0]
        .replace(/\*\*\[GÖRSEL_PROMPT\].*$/s, '');

      const visualPrompt = visualPromptMatch ? visualPromptMatch[1].trim() : "Mystical atmosphere spiritual cosmic";
      const audioText = audioTextMatch ? audioTextMatch[1].trim() : "Falınız hazırlandı.";

      const question = info.dreamDescription || info.specialQuestion || info.tarotIntent || topics.join(", ");

      setState(prev => ({
        ...prev,
        isAnalyzing: false,
        resultMarkdown: markdownClean,
        visualPrompt,
        audioText
      }));

      const record: FortuneRecord = {
        id: Date.now().toString(),
        type: state.currentFortune,
        date: new Date().toISOString(),
        resultMarkdown: markdownClean,
        visualPrompt,
        audioText,
        userName: info.firstName,
        question: question
      };

      await saveToHistory(record);

      if (state.googleSheetsUrl) {
        saveToGoogleSheets(state.googleSheetsUrl, {
          name: info.firstName,
          type: state.currentFortune,
          question: question,
          result: markdownClean.replace(/#|\*|###/g, '')
        });
      }

    } catch (error: any) {
      console.error(error);
      if (error.message === "KEY_REQUIRED") {
        setHasKey(false);
        setState(prev => ({ ...prev, isAnalyzing: false, error: null }));
      } else {
        setState(prev => ({ 
          ...prev, 
          isAnalyzing: false, 
          error: "Sırlar şu an sislerin ardında, lütfen tekrar deneyiniz." 
        }));
      }
    }
  };

  const reset = () => {
    setState(prev => ({
      ...prev,
      isAnalyzing: false,
      resultMarkdown: '',
      visualPrompt: '',
      audioText: '',
      imageUrl: null,
      error: null
    }));
  };

  const goBack = () => {
    if (state.resultMarkdown) {
      reset();
    } else {
      setState(prev => ({ ...prev, currentFortune: null }));
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen relative flex items-center justify-center">
        <MysticBackground theme={theme} />
        <div className="text-amber-500 font-cinzel animate-pulse z-10">Mistik Kapılar Aralanıyor...</div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen relative flex items-center justify-center px-6 overflow-hidden">
        <MysticBackground theme={theme} />
        <div className="max-w-md w-full bg-zinc-950/80 dark:bg-zinc-950/80 light:bg-white/80 backdrop-blur-xl border border-amber-500/20 rounded-[2.5rem] p-10 text-center shadow-2xl relative z-10 transition-colors">
          <div className="inline-block p-4 rounded-full bg-amber-900/10 border border-amber-500/30 mb-6 text-amber-500">
            <Icons.Moon />
          </div>
          <h2 className="text-3xl font-cinzel text-amber-500 mb-4">Sırr-ı Alem</h2>
          <p className="text-zinc-400 dark:text-zinc-400 light:text-zinc-600 font-playfair italic mb-8">
            Kadim sırları keşfetmek ve eski fallarınıza ulaşmak için giriş yapın.
          </p>
          <button
            onClick={handleLogin}
            className="w-full py-4 bg-amber-600 hover:bg-amber-500 text-white font-cinzel rounded-xl transition-all shadow-lg flex items-center justify-center gap-3"
          >
            Google ile Giriş Yap
          </button>
        </div>
      </div>
    );
  }

  if (hasKey === false) {
    return (
      <div className="min-h-screen relative flex items-center justify-center px-6 overflow-hidden">
        <MysticBackground theme={theme} />
        <div className="max-w-md w-full bg-zinc-950/80 dark:bg-zinc-950/80 light:bg-white/80 backdrop-blur-xl border border-amber-500/20 rounded-[2.5rem] p-10 text-center shadow-2xl relative z-10 transition-colors">
          <div className="inline-block p-4 rounded-full bg-amber-900/10 border border-amber-500/30 mb-6 text-amber-500">
            <Icons.Moon />
          </div>
          <h2 className="text-2xl font-cinzel text-amber-500 mb-4">Mistik Erişim Gerekli</h2>
          <p className="text-zinc-400 dark:text-zinc-400 light:text-zinc-600 font-playfair italic mb-8">
            Kadim sırları çözmek için Gemini 3 Pro modeline erişim yetkiniz olmalıdır.
          </p>
          <button
            onClick={handleOpenKeySelector}
            className="w-full py-4 bg-amber-600 hover:bg-amber-500 text-white font-cinzel rounded-xl transition-all shadow-lg"
          >
            Anahtar Seç
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen relative pb-20 overflow-x-hidden transition-colors duration-500 ${theme === 'light' ? 'text-zinc-900' : 'text-white'}`}>
      <MysticBackground theme={theme} />
      
      <div className="fixed top-6 right-6 z-[110] flex items-center gap-3">
        <button 
          onClick={handleLogout}
          className="px-4 py-2 text-xs font-cinzel rounded-full bg-zinc-900/10 dark:bg-white/10 light:bg-zinc-900/10 backdrop-blur-md border border-red-500/30 text-red-400 hover:bg-red-500/10 transition-all shadow-xl"
        >
          Çıkış Yap
        </button>
        <button 
          onClick={toggleTheme}
          className="p-3 rounded-full bg-zinc-900/10 dark:bg-white/10 light:bg-zinc-900/10 backdrop-blur-md border border-amber-500/30 text-amber-500 hover:scale-110 transition-all shadow-xl"
        >
          {theme === 'dark' ? (
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>
          ) : (
            <Icons.Moon />
          )}
        </button>
      </div>

      {showSettings && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/90 backdrop-blur-lg">
          <div className="max-w-md w-full bg-zinc-950 border border-amber-500/30 rounded-3xl p-8 shadow-2xl animate-fadeIn">
            <h3 className="text-2xl font-cinzel text-amber-500 mb-6">Arşiv Bağlantısı</h3>
            <p className="text-zinc-400 text-sm italic font-playfair mb-6">
              Verileri Google Tablo'ya kaydetmek için Apps Script Web Uygulaması URL'sini buraya yapıştırın.
            </p>
            <input 
              type="text" 
              value={state.googleSheetsUrl}
              onChange={(e) => updateSheetsUrl(e.target.value)}
              placeholder="https://script.google.com/..."
              className="w-full bg-zinc-900 border border-zinc-800 rounded-xl p-4 text-xs text-amber-200 focus:outline-none focus:ring-1 focus:ring-amber-500 mb-8"
            />
            <button 
              onClick={() => setShowSettings(false)}
              className="w-full py-4 bg-amber-600 text-white font-cinzel rounded-xl hover:bg-amber-500 transition-all"
            >
              Kaydet ve Kapat
            </button>
          </div>
        </div>
      )}

      <header className="pt-12 pb-16 px-6 text-center relative z-10">
        {!state.currentFortune ? (
          <>
            <div className="inline-block p-3 rounded-full bg-amber-900/20 border border-amber-500/30 mb-6 animate-pulse text-amber-500">
              {theme === 'dark' ? <Icons.Moon /> : <Icons.Sparkles />}
            </div>
            <h1 className="text-4xl md:text-6xl font-cinzel tracking-widest text-transparent bg-clip-text bg-gradient-to-b from-amber-200 via-amber-500 to-amber-700 drop-shadow-sm">
              Sırr-ı Alem
            </h1>
            <p className="mt-4 text-zinc-400 dark:text-zinc-400 light:text-zinc-600 font-playfair italic max-w-lg mx-auto leading-relaxed">
              "Evrenin gizli mesajlarını keşfetmeye hazır mısınız?"
            </p>
          </>
        ) : (
          <div className="flex flex-col items-center">
            <button 
              onClick={goBack}
              className="mb-8 flex items-center gap-2 text-zinc-500 hover:text-amber-500 transition-colors font-cinzel text-xs tracking-widest uppercase"
            >
              <Icons.Back /> Geri Dön
            </button>
            <h1 className="text-3xl font-cinzel text-amber-500 tracking-widest uppercase">
              {state.currentFortune === 'EBCED' && "Ebced Yıldızname"}
              {state.currentFortune === 'TAROT' && "Tarot Açılımı"}
              {state.currentFortune === 'COFFEE' && "Kahve Falı"}
              {state.currentFortune === 'PALMISTRY' && "El Falı"}
              {state.currentFortune === 'RUNIC' && "Rün Taşları"}
              {state.currentFortune === 'DREAM' && "Rüya Tabiri"}
            </h1>
          </div>
        )}
      </header>

      <main className="max-w-4xl mx-auto px-6 relative z-10">
        {!state.currentFortune ? (
          <>
            <Dashboard 
              theme={theme}
              onSelect={handleFortuneSelect} 
              history={state.history} 
              onSelectRecord={handleSelectRecord}
            />
            <div className="mt-20 flex justify-center">
              <button 
                onClick={() => setShowSettings(true)}
                className="flex items-center gap-3 px-6 py-3 rounded-full border border-amber-500/20 bg-amber-500/5 text-amber-500/60 hover:text-amber-400 hover:bg-amber-500/10 transition-all font-cinzel text-[10px] tracking-widest uppercase backdrop-blur-sm"
              >
                <Icons.History /> Mistik Arşiv Bağlantısı {state.googleSheetsUrl ? "(Aktif)" : "(Bağlı Değil)"}
              </button>
            </div>
          </>
        ) : (
          <div className={`gold-border rounded-3xl p-1 shadow-2xl transition-all duration-500 ${theme === 'light' ? 'bg-white/40' : 'bg-zinc-950/40'} backdrop-blur-md`}>
            <div className={`${theme === 'light' ? 'bg-white/60' : 'bg-zinc-950/60'} rounded-[22px] p-6 md:p-10 relative overflow-hidden transition-colors`}>
              {state.resultMarkdown ? (
                <ResultDisplay theme={theme} state={state} onReset={reset} />
              ) : (
                state.currentFortune === 'TAROT' ? (
                  <TarotFlow theme={theme} onAnalyze={handleAnalyze} isSubmitting={state.isAnalyzing} />
                ) : state.currentFortune === 'EBCED' ? (
                  <EbcedFlow theme={theme} onAnalyze={handleAnalyze} isSubmitting={state.isAnalyzing} />
                ) : state.currentFortune === 'COFFEE' ? (
                  <CoffeeFlow theme={theme} onAnalyze={handleAnalyze} isSubmitting={state.isAnalyzing} />
                ) : (
                  <AnalysisForm 
                    theme={theme}
                    type={state.currentFortune} 
                    onAnalyze={handleAnalyze} 
                    isSubmitting={state.isAnalyzing} 
                  />
                )
              )}

              {state.error && (
                <div className="mt-6 p-4 bg-red-900/20 border border-red-500/50 text-red-200 rounded-lg text-center">
                  {state.error}
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      <footer className="mt-20 text-center px-6 relative z-10">
        <div className="flex items-center justify-center gap-4 text-amber-500/30">
          <div className="h-px w-12 bg-current"></div>
          <Icons.Star />
          <div className="h-px w-12 bg-current"></div>
        </div>
        <p className={`mt-4 text-xs font-cinzel ${theme === 'light' ? 'text-zinc-500' : 'text-zinc-600'} uppercase tracking-[0.3em]`}>
          Kader Bir Yazıdır, Bilgelik İse Bir Okuma
        </p>
      </footer>
    </div>
  );
};

export default App;
