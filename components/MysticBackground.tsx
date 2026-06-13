
import React, { useMemo } from 'react';

interface MysticBackgroundProps {
  theme?: 'dark' | 'light';
}

const MysticBackground: React.FC<MysticBackgroundProps> = ({ theme = 'dark' }) => {
  // Parçacıkları memoize ederek her renderda zıplamasını önleyelim
  const particles = useMemo(() => Array.from({ length: 20 }).map((_, i) => ({
    left: `${Math.random() * 100}%`,
    top: `${Math.random() * 100 + 100}%`,
    size: Math.random() * 4 + 2,
    delay: `${Math.random() * 8}s`,
    duration: `${Math.random() * 5 + 5}s`
  })), []);

  const isDark = theme === 'dark';
  const amberGlow = isDark ? 'rgba(217, 119, 6, 0.15)' : 'rgba(217, 119, 6, 0.08)';
  const accentGlow = isDark ? 'rgba(76, 29, 149, 0.15)' : 'rgba(244, 63, 94, 0.08)';
  const particleColor = isDark ? '#f59e0b' : '#d97706';

  return (
    <div className="fixed inset-0 z-[-1] overflow-hidden pointer-events-none transition-all duration-1000">
      {/* Ana Gradyan Arka Plan */}
      <div 
        className="absolute inset-0 transition-colors duration-1000" 
        style={{ backgroundColor: 'var(--bg-mystic)' }}
      ></div>

      {/* Üst Köşe Mistik Işıma (Amber) */}
      <div 
        className="absolute top-[-15%] left-[-10%] w-[80%] h-[80%] rounded-full blur-[120px] transition-all duration-1000"
        style={{ 
          backgroundColor: amberGlow,
          animation: 'pulse-fast 4s ease-in-out infinite alternate',
        }}
      ></div>
      
      {/* Alt Köşe Mistik Işıma (Mor/Gül) */}
      <div 
        className="absolute bottom-[-15%] right-[-10%] w-[80%] h-[80%] rounded-full blur-[120px] transition-all duration-1000"
        style={{ 
          backgroundColor: accentGlow,
          animation: 'pulse-fast 6s ease-in-out infinite alternate-reverse',
          animationDelay: '1.5s'
        }}
      ></div>

      {/* Nur Parçacıkları (Floating Embers) */}
      {particles.map((p, i) => (
        <div 
          key={i}
          className="floating-particle"
          style={{
            left: p.left,
            top: p.top,
            width: `${p.size}px`,
            height: `${p.size}px`,
            animationDelay: p.delay,
            animationDuration: p.duration,
            backgroundColor: particleColor,
            boxShadow: `0 0 10px ${particleColor}88`
          }}
        ></div>
      ))}

      {/* Dokusal Katman (Yıldız Tozu) */}
      <div className="absolute inset-0 opacity-[0.05] bg-[url('https://www.transparenttextures.com/patterns/stardust.png')] mix-blend-overlay"></div>
      
      {/* Dinamik Vignette (Kenar Karartma/Aydınlatma) */}
      <div 
        className="absolute inset-0 transition-all duration-1000"
        style={{ 
          background: isDark 
            ? 'radial-gradient(circle at center, transparent 20%, rgba(10, 6, 18, 0.4) 100%)'
            : 'radial-gradient(circle at center, transparent 20%, rgba(253, 250, 243, 0.4) 100%)'
        }}
      ></div>
    </div>
  );
};

export default MysticBackground;
