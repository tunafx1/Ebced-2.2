
import React from 'react';
import { FortuneType, FortuneRecord } from '../types';
import { Icons } from '../constants';

interface DashboardProps {
  onSelect: (type: FortuneType) => void;
  history: FortuneRecord[];
  onSelectRecord: (record: FortuneRecord) => void;
  theme?: 'dark' | 'light';
}

const DASHBOARD_ITEMS: { type: FortuneType; label: string; sub: string; icon: React.ReactNode; darkColor: string; lightColor: string }[] = [
  {
    type: 'EBCED',
    label: 'Ebced Yıldızname',
    sub: 'Kadim sayıların ve harflerin gizemi',
    icon: <Icons.Ebced />,
    darkColor: 'from-amber-500/20 to-amber-900/40 border-amber-500/30',
    lightColor: 'from-amber-100 to-amber-200 border-amber-300'
  },
  {
    type: 'TAROT',
    label: 'Tarot Açılımı',
    sub: 'Sembollerin ve ruhun derinlikleri',
    icon: <Icons.Tarot />,
    darkColor: 'from-purple-500/20 to-purple-900/40 border-purple-500/30',
    lightColor: 'from-purple-100 to-purple-200 border-purple-300'
  },
  {
    type: 'COFFEE',
    label: 'Kahve Falı',
    sub: 'Telvedeki gizli işaretlerin dili',
    icon: <Icons.Coffee />,
    darkColor: 'from-emerald-500/20 to-emerald-900/40 border-emerald-500/30',
    lightColor: 'from-emerald-100 to-emerald-200 border-emerald-300'
  },
  {
    type: 'PALMISTRY',
    label: 'El Falı',
    sub: 'Avucunuzdaki kader çizgileri',
    icon: <Icons.Palm />,
    darkColor: 'from-rose-500/20 to-rose-900/40 border-rose-500/30',
    lightColor: 'from-rose-100 to-rose-200 border-rose-300'
  },
  {
    type: 'RUNIC',
    label: 'Rün Taşları',
    sub: 'Kadim Futhark rünlerinin öğüdü',
    icon: <Icons.Runic />,
    darkColor: 'from-blue-500/20 to-blue-900/40 border-blue-500/30',
    lightColor: 'from-blue-100 to-blue-200 border-blue-300'
  },
  {
    type: 'DREAM',
    label: 'Rüya Tabiri',
    sub: 'Bilinçaltının gizli mesajları',
    icon: <Icons.Dream />,
    darkColor: 'from-indigo-500/20 to-indigo-900/40 border-indigo-500/30',
    lightColor: 'from-indigo-100 to-indigo-200 border-indigo-300'
  }
];

const Dashboard: React.FC<DashboardProps> = ({ onSelect, history, onSelectRecord, theme = 'dark' }) => {
  return (
    <div className="space-y-12 animate-fadeIn">
      {/* Fortune Portal */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {DASHBOARD_ITEMS.map((item) => (
          <button
            key={item.type}
            onClick={() => onSelect(item.type)}
            className={`group relative overflow-hidden p-6 rounded-[2rem] border transition-all duration-500 hover:scale-[1.02] active:scale-[0.98] bg-gradient-to-br ${theme === 'light' ? item.lightColor : item.darkColor} flex flex-col items-center text-center`}
          >
            <div className="absolute top-0 left-0 w-full h-full shimmer opacity-0 group-hover:opacity-100 transition-opacity"></div>
            <div className={`mb-4 transform group-hover:rotate-12 transition-transform duration-500 ${theme === 'light' ? 'text-zinc-700' : 'text-white/80'} group-hover:text-amber-600`}>
              {item.icon}
            </div>
            <h3 className={`text-xl font-cinzel mb-2 ${theme === 'light' ? 'text-zinc-800' : 'text-white'}`}>{item.label}</h3>
            <p className={`font-playfair italic text-xs px-4 ${theme === 'light' ? 'text-zinc-500' : 'text-zinc-400'}`}>{item.sub}</p>
          </button>
        ))}
      </div>

      {/* History Section */}
      {history.length > 0 && (
        <div className="space-y-6">
          <div className="flex items-center gap-4 text-amber-500/50">
            <Icons.History />
            <h3 className="text-lg font-cinzel tracking-widest uppercase">Geçmiş Sırlar</h3>
            <div className="flex-1 h-px bg-gradient-to-r from-amber-500/30 to-transparent"></div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {history.slice(0, 6).map((record) => (
              <button
                key={record.id}
                onClick={() => onSelectRecord(record)}
                className={`p-4 border rounded-2xl transition-all text-left group ${theme === 'light' ? 'bg-white/60 border-zinc-200 hover:border-amber-400' : 'bg-zinc-900/40 border-zinc-800 hover:border-amber-500/40'}`}
              >
                <div className="flex justify-between items-start mb-2">
                  <span className="text-[10px] font-cinzel text-amber-500/60 uppercase">{record.type}</span>
                  <span className={`text-[10px] ${theme === 'light' ? 'text-zinc-400' : 'text-zinc-600'}`}>{new Date(record.date).toLocaleDateString('tr-TR')}</span>
                </div>
                <p className={`text-sm line-clamp-2 italic font-playfair group-hover:text-amber-700 transition-colors ${theme === 'light' ? 'text-zinc-600' : 'text-zinc-400'}`}>
                  {record.resultMarkdown.replace(/#|###|\*\*|\*/g, '').slice(0, 100)}...
                </p>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;