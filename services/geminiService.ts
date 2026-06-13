
import { GoogleGenAI, Modality, Chat } from "@google/genai";
import { UserInfo, AnalysisTopic, FortuneType, ChatMessage } from "../types";
import { 
  EBCED_INSTRUCTION, 
  TAROT_INSTRUCTION, 
  GET_COFFEE_INSTRUCTION,
  PALM_INSTRUCTION, 
  RUNIC_INSTRUCTION,
  DREAM_INSTRUCTION,
  SHARED_SUFFIX 
} from "../constants";

function decode(base64: string) {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}

export const analyzeFortune = async (type: FortuneType, info: UserInfo, topics: AnalysisTopic[], extraData?: any) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  let instruction = "";
  switch(type) {
    case 'EBCED': instruction = EBCED_INSTRUCTION; break;
    case 'TAROT': instruction = TAROT_INSTRUCTION; break;
    case 'COFFEE': instruction = GET_COFFEE_INSTRUCTION(info.coffeePersona); break;
    case 'PALMISTRY': instruction = PALM_INSTRUCTION; break;
    case 'RUNIC': instruction = RUNIC_INSTRUCTION; break;
    case 'DREAM': instruction = DREAM_INSTRUCTION; break;
  }
  instruction += SHARED_SUFFIX;

  const parts: any[] = [];
  
  let promptText = `
    Kullanıcı Adı: ${info.firstName}
    Niyet Alanları: ${topics.join(", ")}
    Özel Soru/Rüya/Niyet: ${info.dreamDescription || info.specialQuestion || info.tarotIntent || "Belirtilmemiş"}
  `;

  if (extraData?.cards) {
    promptText += `\nÇekilen Tarot Kartları: ${extraData.cards.join(", ")}`;
  }

  if (type === 'COFFEE') {
    promptText += `
      -- KAHVE FALI DETAYLARI --
      Mod: ${info.isVirtualCoffee ? "Sanal Kahve (Rastgele Telve Yorumla)" : "Gerçek Fotoğraf Analizi"}
      Tabak Yapıştı mı?: ${info.isCupStuck ? "Evet (Dilek kabul oldu sayılır)" : "Hayır"}
      Seçilen Yorumcu Karakteri: ${info.coffeePersona || 'MYSTIC'} (Lütfen bu karakterin ağzından konuş)
    `;
  }

  if (type === 'EBCED') {
    promptText += `
      Doğum Tarihi: ${info.birthDate}
      Doğum Saati: ${info.birthTime}
      Doğum Yeri: ${info.birthPlace}
      Anne Adı: ${info.motherName}
      Baba Adı: ${info.fatherName}
      
      -- MATEMATİKSEL EBCED VERİLERİ --
      Kişinin Ebced Değeri: ${info.ebcedValue}
      Element Dengesi: Ateş %${info.elementalBalance?.fire || 0}, Hava %${info.elementalBalance?.air || 0}, Su %${info.elementalBalance?.water || 0}, Toprak %${info.elementalBalance?.earth || 0}
    `;

    if (info.isRelationshipAnalysis) {
      promptText += `
        -- İKİLİ UYUM ANALİZİ İSTENİYOR --
        Partner Adı: ${info.partnerName}
        Partner Anne Adı: ${info.partnerMotherName}
        Partner Doğum Tarihi: ${info.partnerBirthDate}
        Partner Ebced Değeri: ${info.partnerEbcedValue}
        Partner Element Dengesi: Ateş %${info.partnerElementalBalance?.fire || 0}, Hava %${info.partnerElementalBalance?.air || 0}, Su %${info.partnerElementalBalance?.water || 0}, Toprak %${info.partnerElementalBalance?.earth || 0}
      `;
    }
  }

  parts.push({ text: promptText });

  if (info.coffeeImage && type === 'COFFEE') {
    parts.push({
      inlineData: {
        data: info.coffeeImage.split(",")[1],
        mimeType: "image/jpeg"
      }
    });
  }

  if (info.plateImage && type === 'COFFEE') {
     parts.push({ text: "Aşağıdaki görsel tabağa aittir:" });
     parts.push({
      inlineData: {
        data: info.plateImage.split(",")[1],
        mimeType: "image/jpeg"
      }
    });
  }

  if (info.palmImage && type === 'PALMISTRY') {
    parts.push({
      inlineData: {
        data: info.palmImage.split(",")[1],
        mimeType: "image/jpeg"
      }
    });
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.1-pro-preview",
      contents: { parts },
      config: {
        systemInstruction: instruction,
        temperature: 1,
        thinkingConfig: { thinkingBudget: 32768 },
      },
    });
    return response.text;
  } catch (error: any) {
    if (error?.message?.includes("Requested entity was not found") || error?.message?.includes("permission")) {
      throw new Error("KEY_REQUIRED");
    }
    throw error;
  }
};

export const chatWithMysticRehber = async (history: ChatMessage[], message: string, systemInstruction: string) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const chat = ai.chats.create({
    model: "gemini-3.1-pro-preview",
    config: { systemInstruction }
  });
  
  const response = await chat.sendMessage({ message });
  return response.text;
};

export const generateMisticalImage = async (prompt: string) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3.1-flash-image',
      contents: {
        parts: [{ text: `A hyper-realistic mystical and spiritual symbolic scene: ${prompt}. Cinematic lighting, ethereal atmosphere, high resolution.` }],
      },
      config: { imageConfig: { aspectRatio: "16:9", imageSize: "1K" } },
    });
    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) return `data:image/png;base64,${part.inlineData.data}`;
    }
  } catch (error: any) {}
  return null;
};

export const speakAnalysis = async (text: string) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text: `Mistik ve bilge bir ses tonuyla, yavaş ve etkileyici bir tonda oku: ${text}` }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } } },
      },
    });
    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    return base64Audio || null;
  } catch (error: any) {
    return null;
  }
};

export const playAudioFromBase64 = async (base64Data: string) => {
  const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
  const audioBuffer = await decodeAudioData(decode(base64Data), audioContext, 24000, 1);
  const source = audioContext.createBufferSource();
  source.buffer = audioBuffer;
  source.connect(audioContext.destination);
  source.start();
};
