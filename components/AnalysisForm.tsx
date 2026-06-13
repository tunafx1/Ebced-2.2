
import React, { useState, useRef } from 'react';
import { UserInfo, AnalysisTopic, FortuneType } from '../types';

interface AnalysisFormProps {
  type: FortuneType;
  onAnalyze: (info: UserInfo, topics: AnalysisTopic[]) => void;
  isSubmitting: boolean;
  theme?: 'dark' | 'light';
}

const AnalysisForm: React.FC<AnalysisFormProps> = ({ type, onAnalyze, isSubmitting, theme = 'dark' }) => {
  const [info, setInfo] = useState<UserInfo>({
    firstName: '',
    lastName: '',
    birthPlace: '',
    birthDate: '',
    birthTime: '',
    motherName: '',
    fatherName: '',
    specialQuestion: '',
    coffeeImage: '',
    palmImage: '',
    dreamDescription: ''
  });

  const [selectedTopics, setSelectedTopics] = useState<AnalysisTopic[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setInfo(prev => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const key = type === 'COFFEE' ? 'coffeeImage' : 'palmImage';
        setInfo(prev => ({ ...prev, [key]: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const toggleTopic = (topic: AnalysisTopic) => {
    setSelectedTopics(prev => 
      prev.includes(topic) ? prev.filter(t => t !== topic) : [...prev, topic]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedTopics.length === 0 && type !== 'DREAM') {
      alert("Lütfen en az bir konu seçiniz.");
      return;
    }
    if ((type === 'COFFEE' && !info.coffeeImage) || (type === 'PALMISTRY' && !info.palmImage)) {
      alert("Lütfen analiz için bir fotoğraf ekleyiniz.");
      return;
    }
    if (type === 'DREAM' && !info.dreamDescription) {
      alert("Lütfen rüyanızı detaylıca anlatınız.");
      return;
    }
    onAnalyze(info, selectedTopics);
  };

  const inputClasses = `w-full transition-all placeholder:text-zinc-400 p-3 rounded-xl border focus:outline-none focus:ring-1 focus:ring-amber-500 ${
    theme === 'light' 
    ? 'bg-white/80 border-zinc-200 text-zinc-900' 
    : 'bg-zinc-900/40 border-zinc-800 text-white'
  }`;

  return (
    <form onSubmit={handleSubmit} className="space-y-8 animate-fadeIn">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-6">
          <h3 className="text-xl font-cinzel text-amber-600 dark:text-amber-500 border-b border-amber-900/20 pb-2">Hüviyet ve Niyet</h3>
          
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-[10px] uppercase tracking-[0.2em] text-zinc-500 font-semibold">Adınız</label>
              <input
                required
                name="firstName"
                value={info.firstName}
                onChange={handleInputChange}
                className={inputClasses}
                placeholder="İsminiz..."
              />
            </div>

            {type === 'EBCED' && (
              <>
                <div className="space-y-2">
                  <label className="text-[10px] uppercase tracking-[0.2em] text-zinc-500 font-semibold">Anne Adı</label>
                  <input
                    required
                    name="motherName"
                    value={info.motherName}
                    onChange={handleInputChange}
                    className={inputClasses}
                    placeholder="Valide İsmi..."
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] uppercase tracking-[0.2em] text-zinc-500 font-semibold">Doğum Tarihi</label>
                  <input
                    required
                    type="date"
                    name="birthDate"
                    value={info.birthDate}
                    onChange={handleInputChange}
                    className={inputClasses}
                  />
                </div>
              </>
            )}

            {(type === 'COFFEE' || type === 'PALMISTRY') && (
              <div className="space-y-4">
                <label className="text-[10px] uppercase tracking-[0.2em] text-zinc-500 font-semibold">Görsel Analiz</label>
                <div 
                  onClick={() => fileInputRef.current?.click()}
                  className={`aspect-video w-full rounded-2xl border-2 border-dashed flex flex-col items-center justify-center cursor-pointer transition-all overflow-hidden ${
                    theme === 'light' ? 'border-zinc-300 bg-white/50 hover:border-amber-400' : 'border-zinc-800 bg-zinc-900/20 hover:border-amber-500/50'
                  }`}
                >
                  {(type === 'COFFEE' ? info.coffeeImage : info.palmImage) ? (
                    <img src={type === 'COFFEE' ? info.coffeeImage : info.palmImage} className="w-full h-full object-cover" />
                  ) : (
                    <>
                      <div className="text-zinc-600 mb-2 text-2xl">📸</div>
                      <span className="text-xs text-zinc-500">{type === 'COFFEE' ? "Fincan Fotoğrafı Yükle" : "Avuç İçi Fotoğrafı Yükle"}</span>
                    </>
                  )}
                </div>
                <input type="file" hidden ref={fileInputRef} onChange={handleFileChange} accept="image/*" />
              </div>
            )}
          </div>
        </div>

        <div className="space-y-6">
          <h3 className="text-xl font-cinzel text-amber-600 dark:text-amber-500 border-b border-amber-900/20 pb-2">
            {type === 'DREAM' ? "Rüyanın Hikayesi" : "Özel Odak"}
          </h3>
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-[10px] uppercase tracking-[0.2em] text-zinc-500 font-semibold">
                {type === 'DREAM' ? "Neler Gördünüz?" : "Özel Sual"}
              </label>
              <textarea
                name={type === 'DREAM' ? "dreamDescription" : "specialQuestion"}
                value={type === 'DREAM' ? info.dreamDescription : info.specialQuestion}
                onChange={handleInputChange}
                rows={6}
                className={inputClasses + " resize-none"}
                placeholder={type === 'DREAM' ? "Gördüğünüz simgeleri, hisleri ve olayları anlatın..." : "Kartların/Yıldızların neye ışık tutmasını istersiniz?"}
              />
            </div>
          </div>
        </div>
      </div>

      {type !== 'DREAM' && (
        <div className="space-y-4 pt-4">
          <h3 className="text-xl font-cinzel text-amber-600 dark:text-amber-500 text-center border-b border-amber-900/10 pb-4">Niyet Alanları</h3>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {Object.values(AnalysisTopic).map(topic => (
              <button
                key={topic}
                type="button"
                onClick={() => toggleTopic(topic)}
                className={`p-4 text-xs font-cinzel tracking-wider rounded-xl border transition-all duration-300 text-center uppercase ${
                  selectedTopics.includes(topic) 
                  ? 'bg-amber-600/10 border-amber-500 text-amber-700 dark:text-amber-300 shadow-[0_0_15px_rgba(245,158,11,0.1)]' 
                  : theme === 'light' ? 'bg-white/80 border-zinc-200 text-zinc-500 hover:border-zinc-400' : 'bg-zinc-900/20 border-zinc-800 text-zinc-500 hover:border-zinc-600'
                }`}
              >
                {topic}
              </button>
            ))}
          </div>
        </div>
      )}

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full py-5 bg-gradient-to-r from-amber-700 to-amber-600 hover:from-amber-600 hover:to-amber-500 disabled:from-zinc-400 disabled:to-zinc-500 disabled:text-white/50 disabled:cursor-not-allowed text-white font-cinzel text-xl rounded-2xl shadow-2xl transition-all active:scale-95 border border-amber-500/20"
      >
        {isSubmitting ? (
          <span className="flex items-center justify-center gap-3">
            <div className="w-6 h-6 border-2 border-white/20 border-t-white rounded-full animate-spin" />
            Mistik Bağlantı Kuruluyor...
          </span>
        ) : (
          type === 'DREAM' ? "Rüyamı Tabir Et" : "Falımı Yorumla"
        )}
      </button>
    </form>
  );
};

export default AnalysisForm;