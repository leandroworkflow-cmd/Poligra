export type Language = {
  code: string; // código BCP-47 usado na voz (fala e reconhecimento)
  name: string; // nome em inglês, usado no prompt
  label: string; // nome mostrado na interface
  flag: string;
};

export const LANGUAGES: Language[] = [
  { code: "en-US", name: "English", label: "Inglês", flag: "🇺🇸" },
  { code: "es-ES", name: "Spanish", label: "Espanhol", flag: "🇪🇸" },
  { code: "fr-FR", name: "French", label: "Francês", flag: "🇫🇷" },
  { code: "de-DE", name: "German", label: "Alemão", flag: "🇩🇪" },
  { code: "it-IT", name: "Italian", label: "Italiano", flag: "🇮🇹" },
  { code: "ja-JP", name: "Japanese", label: "Japonês", flag: "🇯🇵" },
  { code: "ko-KR", name: "Korean", label: "Coreano", flag: "🇰🇷" },
  { code: "zh-CN", name: "Mandarin Chinese", label: "Chinês", flag: "🇨🇳" },
];

export type Level = {
  id: string;
  label: string;
  hint: string;
  prompt: string; // instrução de nível para o tutor
  speechRate: number;
};

export const LEVELS: Level[] = [
  {
    id: "beginner",
    label: "Iniciante",
    hint: "Frases curtas e vocabulário básico",
    prompt:
      "The learner is a complete beginner (CEFR A1). Use very short, simple sentences, present tense and the 500 most common words. Ask one easy question at a time.",
    speechRate: 0.8,
  },
  {
    id: "elementary",
    label: "Básico",
    hint: "Situações do dia a dia",
    prompt:
      "The learner is elementary (CEFR A2). Use simple sentences, common everyday vocabulary and mostly present, past and future simple tenses.",
    speechRate: 0.88,
  },
  {
    id: "intermediate",
    label: "Intermediário",
    hint: "Conversas mais naturais",
    prompt:
      "The learner is intermediate (CEFR B1-B2). Speak naturally with a varied vocabulary, some idioms and a mix of tenses, but avoid very rare words.",
    speechRate: 0.95,
  },
  {
    id: "advanced",
    label: "Avançado",
    hint: "Fluência, nuances e gírias",
    prompt:
      "The learner is advanced (CEFR C1). Speak like a native: natural pace, idioms, nuance and richer topics. Challenge the learner with follow-up questions.",
    speechRate: 1,
  },
];

export type Scenario = {
  id: string;
  label: string;
  emoji: string;
  prompt: string;
};

export const SCENARIOS: Scenario[] = [
  {
    id: "free",
    label: "Conversa livre",
    emoji: "💬",
    prompt:
      "Have a friendly, open conversation. Start by greeting the learner and asking how their day is going, then follow their interests.",
  },
  {
    id: "restaurant",
    label: "No restaurante",
    emoji: "🍽️",
    prompt:
      "Roleplay: you are a waiter/waitress at a restaurant and the learner is a customer. Greet them, offer the menu, take the order, suggest dishes and handle the bill.",
  },
  {
    id: "travel",
    label: "Viagem e aeroporto",
    emoji: "✈️",
    prompt:
      "Roleplay: you are an airport or hotel staff member helping a traveler with check-in, directions, delays and bookings.",
  },
  {
    id: "interview",
    label: "Entrevista de emprego",
    emoji: "💼",
    prompt:
      "Roleplay: you are a hiring manager interviewing the learner for a job. Ask about experience, strengths and goals, one question at a time.",
  },
  {
    id: "shopping",
    label: "Fazendo compras",
    emoji: "🛍️",
    prompt:
      "Roleplay: you are a shop assistant. Help the learner find items, talk about sizes, colors, prices and payment.",
  },
  {
    id: "doctor",
    label: "No médico",
    emoji: "🩺",
    prompt:
      "Roleplay: you are a friendly doctor. Ask the learner about symptoms and give simple advice. Keep it light and non-alarming.",
  },
];

export const TUTOR_NAME = "Lia";
