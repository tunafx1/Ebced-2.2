
export type FortuneType = 'EBCED' | 'TAROT' | 'COFFEE' | 'PALMISTRY' | 'RUNIC' | 'DREAM';

export type CoffeePersona = 'GOSSIP' | 'MYSTIC' | 'REALIST' | 'CORPORATE';

export interface UserInfo {
  firstName: string;
  lastName?: string;
  birthPlace?: string;
  birthDate?: string;
  birthTime?: string;
  motherName?: string;
  fatherName?: string;
  
  // Partner / Relationship Mode
  isRelationshipAnalysis?: boolean;
  partnerName?: string;
  partnerMotherName?: string;
  partnerBirthDate?: string;

  specialQuestion?: string;
  coffeeImage?: string; // base64 (Cup)
  plateImage?: string; // base64 (Saucer)
  isCupStuck?: boolean; // Did the cup stick to the saucer?
  palmImage?: string; // base64
  dreamDescription?: string;
  tarotIntent?: string;
  
  // Coffee Specific
  coffeePersona?: CoffeePersona;
  isVirtualCoffee?: boolean;
  
  // Calculated Data passed to AI
  ebcedValue?: number;
  elementalBalance?: { fire: number; air: number; water: number; earth: number };
  
  partnerEbcedValue?: number;
  partnerElementalBalance?: { fire: number; air: number; water: number; earth: number };
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}

export interface FortuneRecord {
  id: string;
  type: FortuneType;
  date: string;
  resultMarkdown: string;
  visualPrompt: string;
  audioText: string;
  imageUrl?: string | null;
  userName?: string;
  question?: string;
  chatHistory?: ChatMessage[];
}

export interface AnalysisState {
  isAnalyzing: boolean;
  resultMarkdown: string;
  visualPrompt: string;
  audioText: string;
  imageUrl: string | null;
  error: string | null;
  currentFortune: FortuneType | null;
  history: FortuneRecord[];
  googleSheetsUrl?: string;
  tarotPhase: 'INTENT' | 'BREATH' | 'SHUFFLE' | 'PICK' | 'RESULT';
  tarotChat: ChatMessage[];
}

export enum AnalysisTopic {
  RELATIONSHIP = "İlişki ve Aşk",
  FAMILY = "Aile ve Yuva",
  HEALTH = "Sıhhat ve Afiyet",
  CAREER = "Kariyer ve Kazanç",
  SEVEN_YEARS = "Gelecek Öngörüsü",
  SPIRITUAL = "Ruhsal Gelişim"
}
