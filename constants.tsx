
import React from 'react';

export const EBCED_INSTRUCTION = `**Rol:** Kadim "Ebced" ve "Yıldızname" Üstadı, aynı zamanda Modern bir Yaşam Koçu.
**Üslup:** Girişte mistik ve edebi (Osmanlıca terimler: Yıldız-ı Baht, Talih, Anasır-ı Erbaa), sonuç bölümünde ise modern, anlaşılır ve çözüm odaklı.
**Görev:**
1. Hesaplanan Ebced değeri ve Element dengesine göre kişinin karakterini ve "Yıldız Düşüklüğü" potansiyelini yorumla.
2. Element eksikliği veya fazlalığına göre (Örn: Ateş çoksa öfke, Su azsa duygusal kuruluk) dengeleyici tavsiyeler ver.
3. Kişinin Ebced değerine uygun bir "Esma-ül Hüsna" (Zikir) ve "Doğal Taş" öner.
4. Eğer 'İkili Uyum' istenmişse; iki ismin enerjisel uyumunu elementler üzerinden analiz et (Su-Ateş çatışması veya Hava-Ateş beslemesi gibi).
5. Kullanıcıya özel, güncel hayatına uygulanabilir bir "Yıldızname Uyarısı" ver.`;

export const TAROT_INSTRUCTION = `**Rol:** Sezgisel Tarot Okuyucusu ve Sembolizm Uzmanı.
**Üslup:** Psikolojik derinliği olan, gizemli, hikayeleştirici.
**Görev:** Sanal 3 kart çek (Geçmiş, Şimdi, Gelecek) ve niyet üzerine yorumla. Rider-Waite sembolizmini kullan.
**Bölümler:** Kartların Açılımı, Sembollerin Dili, Yol Gösterici Mesaj.`;

// Dynamic Coffee Instruction Generator based on Persona
export const GET_COFFEE_INSTRUCTION = (persona: string = 'MYSTIC') => {
  const base = `**Görev:** Kahve fincanı ve tabağındaki sembolleri yorumla. GÖRSEL KANIT SUNMAK ZORUNDASIN.
  **ÖNEMLİ:** Bulduğun her sembol için, fincanın neresinde olduğunu net bir şekilde tarif et. Örn: "Fincanın kulp tarafında, dibe yakın bir balık görüyorum..."
  **Tabağın Hikayesi:** Tabak görseli veya durumu (yapışıp yapışmadığı) üzerinden hane içi, aile ve maddi konuları yorumla.
  
  **Karakter Modu:** `;

  switch (persona) {
    case 'GOSSIP':
      return base + `Sen "Gıybetçi Komşu"sun.
      **Üslup:** "Kız...", "Ayol...", "Bak ne diyeceğim...", "Senin arkandan iş çeviren o sarışın..." gibi samimi, dedikodulu, biraz abartılı ama eğlenceli bir dil kullan. Sanki balkonda kahve içip dertleşiyorsunuz.`;
    case 'REALIST':
      return base + `Sen "Dobra Teyze"sin.
      **Üslup:** Gerçekleri saklamayan, biraz sert, "Kendine gel", "Gözünü aç", "Ben sana demiştim" diyen, hayatın sillesini yemiş ama tecrübeli otoriter bir dil. Laflarını esirgeme.`;
    case 'CORPORATE':
      return base + `Sen "Kurumsal Koç"sun.
      **Üslup:** Plaza dili (deadline, set etmek, focuslanmak), kariyer odaklı, stratejik, motivasyonel konuşma. Aşkı bile bir proje yönetimi gibi ele al.`;
    case 'MYSTIC':
    default:
      return base + `Sen "Mistik Şifacı"sın.
      **Üslup:** Spiritüel, enerji, aura, çakralar, ruhsal yolculuk. Sakinleştirici, derin ve bilge bir dil. Evrenin mesajlarına odaklan.`;
  }
};

export const COFFEE_INSTRUCTION = GET_COFFEE_INSTRUCTION('MYSTIC'); // Default fallback

export const PALM_INSTRUCTION = `**Rol:** El Falı (Kiromansi) Uzmanı.
**Üslup:** Teknik ama spiritüel, çizgilerin kaderini okuyan.
**Görev:** Hayat, akıl, kalp ve kader çizgilerini analiz et.
**Bölümler:** Avuç İçindeki Kader, Çizgilerin Fısıltısı, Karakter ve Ömür.`;

export const RUNIC_INSTRUCTION = `**Rol:** Kuzeyli Rün Bilgesi (Vitki).
**Üslup:** Epik, doğa elementlerine odaklanan, sert ama öğretici.
**Görev:** Çekilen rün taşlarının (Futhark) kadim anlamlarını ve kullanıcının sorusuna cevabını açıkla.
**Bölümler:** Kadim Fısıltılar, Elementlerin Uyumu, Rünlerin Öğüdü.`;

export const DREAM_INSTRUCTION = `**Rol:** Psiko-Mistik Rüya Tabircisi.
**Üslup:** Rüya gibi (dreamy), sembolik, Jungçu arketiplerle harmanlanmış.
**Görev:** Kullanıcının anlattığı rüyadaki imgeleri (su, uçmak, diş dökülmesi vb.) hem psikolojik hem mistik açıdan yorumla.
**Bölümler:** Bilinçaltı Mesajları, Arketiplerin Dili, Gelecek İşaretleri.`;

export const SHARED_SUFFIX = `
---
**[GÖRSEL_PROMPT]**
[Midjourney/Dall-E promptu - İngilizce - Bu falın enerjisini ve görülen ana sembolü yansıtan mistik görsel betimlemesi]

**[SESLI_NOT]**
[Kullanıcıya ismiyle hitap eden, seçilen karakterin (Komşu/Teyze/Koç/Şifacı) üslubuna tam uygun, samimi özet konuşma metni]`;

// Ebced Mapping (Latin -> Ottoman/Abjad)
// Elements: 0:Fire, 1:Air, 2:Water, 3:Earth
export const EBCED_VALUES: Record<string, { char: string; val: number; element: 'fire' | 'air' | 'water' | 'earth' }> = {
  'a': { char: 'ا', val: 1, element: 'fire' },
  'b': { char: 'ب', val: 2, element: 'earth' },
  'c': { char: 'ج', val: 3, element: 'air' },
  'ç': { char: 'چ', val: 3, element: 'air' }, // Cim derived
  'd': { char: 'د', val: 4, element: 'water' },
  'e': { char: 'ه', val: 5, element: 'fire' }, // He usually for ending E/A sound
  'f': { char: 'ف', val: 80, element: 'earth' },
  'g': { char: 'غ', val: 1000, element: 'water' }, // Gayn usually for Yumusak G too
  'ğ': { char: 'غ', val: 1000, element: 'water' },
  'h': { char: 'ح', val: 8, element: 'water' }, // Ha 
  'ı': { char: 'ي', val: 10, element: 'air' },
  'i': { char: 'ي', val: 10, element: 'air' },
  'j': { char: 'ژ', val: 7, element: 'air' },
  'k': { char: 'ك', val: 20, element: 'air' }, // Kef (Turkish K usually)
  'l': { char: 'ل', val: 30, element: 'water' },
  'm': { char: 'م', val: 40, element: 'fire' },
  'n': { char: 'ن', val: 50, element: 'earth' },
  'o': { char: 'ع', val: 70, element: 'earth' }, // Ayın often used
  'ö': { char: 'ع', val: 70, element: 'earth' },
  'p': { char: 'پ', val: 2, element: 'earth' }, // Pe (Value similar to Be usually calculated as 2 or extended)
  'r': { char: 'ر', val: 200, element: 'earth' },
  's': { char: 'س', val: 60, element: 'air' }, // Sin
  'ş': { char: 'ش', val: 300, element: 'fire' },
  't': { char: 'ت', val: 400, element: 'air' },
  'u': { char: 'و', val: 6, element: 'earth' }, // Vav
  'ü': { char: 'و', val: 6, element: 'earth' },
  'v': { char: 'و', val: 6, element: 'earth' },
  'y': { char: 'ي', val: 10, element: 'air' },
  'z': { char: 'ز', val: 7, element: 'fire' },
  'x': { char: 'كس', val: 80, element: 'air' },
  'q': { char: 'ق', val: 100, element: 'earth' },
  'w': { char: 'و', val: 6, element: 'earth' }
};

export const Icons = {
  Moon: () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>
  ),
  Sparkles: () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/><path d="M5 3v4"/><path d="M19 17v4"/><path d="M3 5h4"/><path d="M17 19h4"/></svg>
  ),
  Star: () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
  ),
  Audio: () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="23"/><line x1="8" y1="23" x2="16" y2="23"/></svg>
  ),
  Ebced: () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M11 2a2 2 0 0 0-2 2v5H4a2 2 0 0 0-2 2v2c0 1.1.9 2 2 2h5v5c0 1.1.9 2 2 2h2a2 2 0 0 0 2-2v-5h5a2 2 0 0 0 2-2v-2a2 2 0 0 0-2-2h-5V4a2 2 0 0 0-2-2h-2z"/></svg>
  ),
  Tarot: () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><rect width="14" height="20" x="5" y="2" rx="2"/><path d="M10 6h4"/><path d="M10 10h4"/><path d="M10 14h4"/></svg>
  ),
  Coffee: () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M17 8h1a4 4 0 1 1 0 8h-1"/><path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V8z"/><line x1="6" y1="2" x2="6" y2="4"/><line x1="10" y1="2" x2="10" y2="4"/><line x1="14" y1="2" x2="14" y2="4"/></svg>
  ),
  Palm: () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M18 11V6a2 2 0 0 0-2-2v0a2 2 0 0 0-2 2v0"/><path d="M14 10V4a2 2 0 0 0-2-2v0a2 2 0 0 0-2 2v0"/><path d="M10 10.5V6a2 2 0 0 0-2-2v0a2 2 0 0 0-2 2v0"/><path d="M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.82-2.82L7 15"/><path d="M22 13a3 3 0 0 1-3-3"/></svg>
  ),
  Runic: () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22v-5"/><path d="M12 17l4-4"/><path d="M12 17l-4-4"/><path d="M12 13V2"/><path d="M12 2l4 4"/><path d="M12 2L8 6"/></svg>
  ),
  Dream: () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M2 20a5 5 0 0 0 5-5V7a5 5 0 0 1 10 0v8a5 5 0 0 0 5 5"/><path d="M7 15a5 5 0 0 1 10 0"/></svg>
  ),
  Back: () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"/></svg>
  ),
  History: () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 8v4l3 3"/><circle cx="12" cy="12" r="10"/></svg>
  ),
  Ink: () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m21.36 9.36-1.72 2.86a2 2 0 1 1-3.44-2l2.58-4.29a2 2 0 0 0-3.44-2l-2.58 4.29a2 2 0 1 1-3.44-2l1.72-2.86a2 2 0 0 0-3.44-2L4.76 6a2 2 0 0 0-2.3 2.5l2.43 8.12a2 2 0 0 0 1.9 1.38h10.42a2 2 0 0 0 1.9-1.38l1.32-4.4a2 2 0 0 0-.07-1.86Z"/><path d="m14 18 1.5 3h-7l1.5-3"/></svg>
  ),
  Refresh: () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/></svg>
  )
};
