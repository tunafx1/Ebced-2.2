import React, { useState, useEffect, useRef } from 'react';
import { AnalysisState, ChatMessage } from '../types';
import { Icons } from '../constants';
import { speakAnalysis, playAudioFromBase64, generateMisticalImage, chatWithMysticRehber } from '../services/geminiService';

interface ResultDisplayProps {
  state: AnalysisState;
  onReset: () => void;
  theme?: 'dark' | 'light';
}

const ResultDisplay: React.FC<ResultDisplayProps> = ({ state, onReset, theme = 'dark' }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [generatedImg, setGeneratedImg] = useState<string | null>(null);
  const [isGeneratingImg, setIsGeneratingImg] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [isChatting, setIsChatting] = useState(false);
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory]);

  const handleSpeech = async () => {
    if (isPlaying) return;
    setIsPlaying(true);
    try {
      const audio = await speakAnalysis(state.audioText);
      if (audio) {
        await playAudioFromBase64(audio);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsPlaying(false);
    }
  };

  const handleGenerateImage = async () => {
    if (isGeneratingImg) return;
    setIsGeneratingImg(true);
    try {
      const img = await generateMisticalImage(state.visualPrompt);
      if (img) setGeneratedImg(img);
    } catch (e) {
      console.error(e);
    } finally {
      setIsGeneratingImg(false);
    }
  };

  const handleSendChatMessage = async () => {
    if (!chatInput.trim() || isChatting) return;
    const userMsg = chatInput;
    setChatInput('');
    setChatHistory(prev => [...prev, { role: 'user', text: userMsg }]);
    setIsChatting(true);
    
    try {
      const systemContext = `Daha önceki tarot analizi: ${state.resultMarkdown}. Sen Mistik Rehber'sin. Kullanıcının falıyla ilgili sorularını derinlemesine ve gizemli bir tonda cevapla. Cevaplarında başlıklar (###), kalın yazılar (**) kullanarak profesyonel bir sunum yap. Kullanıcıya ismiyle hitap etmeyi unutma.`;
      const response = await chatWithMysticRehber(chatHistory, userMsg, systemContext);
      setChatHistory(prev => [...prev, { role: 'model', text: response || 'Sırlar şu an puslu...' }]);
    } catch (e) {
      console.error(e);
    } finally {
      setIsChatting(false);
    }
  };

  return (
    <div className="space-y-10 animate-fadeIn">
      {/* Visual Section */}
      <div className="relative group">
        <div className={`aspect-[21/9] w-full rounded-3xl overflow-hidden border shadow-[0_0_50px_rgba(0,0,0,0.2)] relative transition-colors ${theme === 'light' ? 'bg-amber-50/50 border-amber-200' : 'bg-zinc-950 border-amber-900/30'}`}>
          {generatedImg ? (
            <img src={generatedImg} alt="Mistik Görsel" className="w-full h-full object-cover animate-pulse-once" />
          ) : (
            <div className={`w-full h-full flex flex-col items-center justify-center space-y-4 p-8 text-center bg-[url('https://www.transparenttextures.com/patterns/dark-leather.png')]`}>
              <div className="text-amber-500/40">
                <Icons.Sparkles />
              </div>
              <p className={`font-playfair italic max-w-sm text-lg ${theme === 'light' ? 'text-amber-800/60' : 'text-zinc-600'}`}>
                "Ruhunuzun tezahürü yıldız tozları arasında şekillenmeyi bekliyor..."
              </p>
              <button 
                onClick={handleGenerateImage}
                disabled={isGeneratingImg}
                className={`px-8 py-3 rounded-xl text-sm font-cinzel tracking-widest transition-all border ${theme === 'light' ? 'bg-white/80 border-amber-300 text-amber-700 hover:bg-amber-50' : 'bg-zinc-900/60 border-amber-900/40 text-amber-500 hover:bg-zinc-800'}`}
              >
                {isGeneratingImg ? "TEZAHÜR EDİYOR..." : "Ruhun Resmini Gör"}
              </button>
            </div>
          )}
          
          <div className="absolute top-6 right-6 flex gap-3">
            <button 
              onClick={handleSpeech}
              disabled={isPlaying}
              className={`p-4 rounded-2xl border transition-all shadow-2xl backdrop-blur-md ${
                isPlaying 
                ? 'bg-amber-600 border-amber-400 text-white animate-pulse' 
                : theme === 'light' ? 'bg-white/80 border-amber-300 text-amber-700 hover:bg-amber-600 hover:text-white' : 'bg-zinc-900/60 border-amber-500/30 text-amber-500 hover:bg-amber-500 hover:text-white'
              }`}
            >
              <Icons.Audio />
            </button>
          </div>
        </div>
      </div>

      <div className="relative">
        <div className={`absolute -top-10 left-1/2 -translate-x-1/2 text-5xl opacity-5 pointer-events-none font-cinzel ${theme === 'light' ? 'text-amber-900' : 'text-amber-100'}`}>
          ﷽
        </div>
        
        <div className={`border p-8 md:p-12 rounded-[2.5rem] relative overflow-hidden transition-colors ${theme === 'light' ? 'bg-amber-50/30 border-amber-200/50' : 'bg-zinc-900/20 border-zinc-800/40'}`}>
          <article className={`relative z-10 prose max-w-none transition-colors
            ${theme === 'light' ? 'prose-zinc prose-headings:text-amber-800 prose-p:text-zinc-800 prose-strong:text-amber-700' : 'prose-invert prose-headings:font-cinzel prose-amber prose-p:text-zinc-300 prose-strong:text-amber-500'}
            prose-h1:text-4xl prose-h1:text-center prose-h1:mb-12
            prose-h3:text-2xl prose-h3:border-l-4 prose-h3:border-amber-600 prose-h3:pl-4 prose-h3:mt-12
            prose-p:leading-relaxed prose-p:text-lg prose-strong:font-bold
          `}>
            <div dangerouslySetInnerHTML={{ __html: formatMarkdown(state.resultMarkdown, theme) }} />
          </article>
        </div>
      </div>

      {/* Chat Section */}
      <div className={`mt-12 p-8 rounded-[2.5rem] border transition-colors ${theme === 'light' ? 'bg-white border-amber-100 shadow-xl' : 'bg-zinc-950 border-amber-900/20'}`}>
        <div className="flex items-center justify-between mb-8 border-b border-amber-500/20 pb-4">
          <h3 className="text-2xl font-cinzel text-amber-500 flex items-center gap-3">
            <Icons.Sparkles /> Mistik Rehber
          </h3>
          <span className="text-[10px] font-cinzel text-zinc-500 uppercase tracking-widest">Sanal Meclis</span>
        </div>
        
        <div className="space-y-6 max-h-[500px] overflow-y-auto mb-8 custom-scrollbar pr-4">
          {chatHistory.length === 0 && (
            <div className="text-center py-12 px-4">
              <p className="text-zinc-500 italic text-lg font-playfair">"Falımın derinliklerinde merak ettiğiniz bir sır mı var? Sualinizi buraya fısıldayın..."</p>
            </div>
          )}
          {chatHistory.map((msg, i) => (
            <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[90%] p-6 rounded-3xl shadow-lg transition-all ${
                msg.role === 'user' 
                ? 'bg-amber-600 text-white rounded-tr-none font-medium' 
                : theme === 'light' 
                  ? 'bg-zinc-50 text-zinc-900 border border-amber-100 rounded-tl-none' 
                  : 'bg-zinc-900/80 text-zinc-200 border border-zinc-800 rounded-tl-none'
              }`}>
                {msg.role === 'model' ? (
                  <div 
                    className={`prose prose-sm max-w-none ${theme === 'light' ? 'prose-zinc prose-headings:text-amber-800' : 'prose-invert prose-amber'}`}
                    dangerouslySetInnerHTML={{ __html: formatMarkdown(msg.text, theme) }}
                  />
                ) : (
                  msg.text
                )}
              </div>
            </div>
          ))}
          {isChatting && (
            <div className="flex justify-start animate-pulse">
              <div className="bg-amber-500/10 border border-amber-500/20 px-6 py-3 rounded-2xl text-amber-500 font-cinzel text-xs tracking-widest">
                Rehber fısıldıyor...
              </div>
            </div>
          )}
          <div ref={chatEndRef} />
        </div>
        
        <div className="flex gap-3 bg-zinc-900/10 p-2 rounded-2xl border border-amber-500/10">
          <input 
            type="text" 
            value={chatInput}
            onChange={(e) => setChatInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSendChatMessage()}
            placeholder="Mesajınızı buraya fısıldayın..."
            className={`flex-1 p-4 rounded-xl border bg-transparent focus:ring-1 focus:ring-amber-500 outline-none transition-all ${theme === 'light' ? 'border-zinc-200' : 'border-zinc-800'}`}
          />
          <button 
            onClick={handleSendChatMessage}
            disabled={isChatting}
            className="px-8 rounded-xl bg-amber-600 text-white hover:bg-amber-500 transition-all disabled:opacity-50 disabled:grayscale shadow-lg active:scale-95 font-cinzel text-xs tracking-widest"
          >
            Sual Et
          </button>
        </div>
      </div>

      <div className="flex justify-center pt-10">
        <button
          onClick={onReset}
          className={`px-12 py-5 font-cinzel tracking-[0.4em] transition-all border rounded-full text-[10px] uppercase shadow-2xl ${theme === 'light' ? 'bg-zinc-100 border-zinc-200 text-zinc-500 hover:text-amber-700 hover:border-amber-300' : 'bg-zinc-900/50 border-zinc-800 text-zinc-600 hover:text-amber-500 hover:border-amber-700'}`}
        >
          Mistik Meclisi Terk Et
        </button>
      </div>
    </div>
  );
};

function formatMarkdown(md: string, theme: string) {
  const accentColor = theme === 'light' ? 'text-amber-700' : 'text-amber-400';
  return md
    .replace(/^# (.*$)/gim, '<h1 class="font-cinzel text-3xl mb-6">$1</h1>')
    .replace(/^### (.*$)/gim, '<h3 class="font-cinzel text-xl mt-8 mb-4 border-l-4 border-amber-500 pl-4">$1</h3>')
    .replace(/^#### (.*$)/gim, '<h4 class="font-playfair text-lg italic mt-6">$1</h4>')
    .replace(/\*\*(.*)\*\*/gim, `<strong class="${accentColor} font-bold">$1</strong>`)
    .replace(/\*(.*)\*/gim, '<em class="italic opacity-80">$1</em>')
    .replace(/\n/gim, '<br />');
}

export default ResultDisplay;