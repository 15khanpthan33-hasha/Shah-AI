import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  FlatList,
  StyleSheet,
  Platform,
  StatusBar,
  KeyboardAvoidingView,
  useWindowDimensions,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';

/* ------------------------------------------------------------------
   COLORS (change these to restyle the whole app)
------------------------------------------------------------------ */
const COLORS = {
  blue: '#3B82F6',
  indigo: '#4F46E5',
  purple: '#8B5CF6',
  dark: '#1E1B4B',
  text: '#1F2937',
  muted: '#6B7280',
  bg: '#F5F6FF',
  white: '#FFFFFF',
  border: '#E5E7EB',
};

const GRADIENT = [COLORS.blue, COLORS.indigo, COLORS.purple];

const TOP_SPACE =
  Platform.OS === 'android' ? (StatusBar.currentHeight || 24) : 50;

let _idCounter = 0;
const uid = () => String(Date.now()) + '-' + _idCounter++;

/* ------------------------------------------------------------------
   BACKEND SETTINGS
   Leave BACKEND_URL empty ('') to use demo mode.
   Later, paste your server address between the quotes.
   NEVER put API keys in this file.
------------------------------------------------------------------ */
const BACKEND_URL = 'https://shah-ai.15khanpthan33.workers.dev';
const BACKEND_TIMEOUT_MS = 20000;

async function askBackend(mode, history) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), BACKEND_TIMEOUT_MS);
  try {
    const res = await fetch(BACKEND_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mode, messages: history }),
      signal: controller.signal,
    });
    if (!res.ok) throw new Error('Server error ' + res.status);
    const data = await res.json();
    if (!data.reply) throw new Error('Empty reply');
    return data.reply;
  } finally {
    clearTimeout(timer);
  }
}

/* ------------------------------------------------------------------
   FEATURES (the six cards)
------------------------------------------------------------------ */
const FEATURES = [
  {
    id: 'chat',
    title: 'AI Chat',
    desc: 'Ask me anything',
    icon: 'chatbubbles',
    colors: ['#3B82F6', '#6366F1'],
    greeting:
      "Hello! I'm Sha AI, your personal learning assistant. What would you like to learn today?",
  },
  {
    id: 'english',
    title: 'English Tutor',
    desc: 'Grammar & speaking',
    icon: 'language',
    colors: ['#6366F1', '#8B5CF6'],
    greeting:
      "Welcome to English Tutor! Type any sentence and I'll check it for mistakes, or tap a button below to start a lesson or a quiz.",
  },
  {
    id: 'islamic',
    title: 'Islamic Studies',
    desc: 'Learn with respect',
    icon: 'moon',
    colors: ['#8B5CF6', '#A855F7'],
    greeting:
      'Assalamu Alaikum! Welcome to Islamic Studies. Ask me about the pillars of Islam, prayer, Ramadan, the Quran and more, or tap a button below.',
  },
  {
    id: 'homework',
    title: 'Homework Help',
    desc: 'Step-by-step answers',
    icon: 'create',
    colors: ['#2563EB', '#3B82F6'],
    greeting:
      'Homework Help is ready! Type a math problem like 12 x 8 + 5, or ask about a topic, and we will solve it step by step.',
  },
  {
    id: 'notes',
    title: 'Study Notes',
    desc: 'Short, clear notes',
    icon: 'document-text',
    colors: ['#7C3AED', '#6366F1'],
    greeting:
      'Study Notes mode! Give me a topic and I will turn it into short, easy notes.',
  },
  {
    id: 'quiz',
    title: 'Quiz Generator',
    desc: 'Test yourself',
    icon: 'help-circle',
    colors: ['#4F46E5', '#8B5CF6'],
    greeting:
      'Quiz time! Tap a subject below (or type Science, Math, Islamic or English) and I will ask you a question.',
  },
];

const getFeature = (id) => FEATURES.find((f) => f.id === id) || FEATURES[0];

/* ------------------------------------------------------------------
   QUICK BUTTONS shown above the message box in each mode
------------------------------------------------------------------ */
const QUICK_PROMPTS = {
  chat: [
    { label: 'Study tips', text: 'Give me study tips' },
    { label: 'Photosynthesis', text: 'Explain photosynthesis' },
    { label: 'Quiz me', text: 'Quiz me' },
    { label: 'Motivate me', text: 'I need motivation' },
  ],
  english: [
    { label: 'Quiz me', text: 'Quiz me' },
    { label: 'Check my sentence', text: 'She go to school every day' },
    { label: 'Tenses', text: 'Explain tenses' },
    { label: 'Articles a/an', text: 'Explain articles a and an' },
    { label: 'New word', text: 'Teach me a new word' },
  ],
  islamic: [
    { label: 'Pillars of Islam', text: 'What are the pillars of Islam?' },
    { label: 'How to pray', text: 'How do I pray salah?' },
    { label: 'Wudu steps', text: 'How to perform wudu?' },
    { label: 'Ramadan', text: 'Tell me about Ramadan' },
    { label: 'The Quran', text: 'Tell me about the Quran' },
    { label: 'Quiz me', text: 'Quiz me' },
  ],
  homework: [
    { label: '12 × 8 + 5', text: '12 x 8 + 5' },
    { label: 'Fractions', text: 'Explain fractions' },
    { label: 'Essay help', text: 'How do I write an essay?' },
    { label: 'Area of rectangle', text: 'How to find the area of a rectangle' },
  ],
  notes: [
    { label: 'Photosynthesis', text: 'Photosynthesis' },
    { label: 'Water cycle', text: 'Water cycle' },
    { label: 'Pillars of Islam', text: 'Pillars of Islam' },
  ],
  quiz: [
    { label: 'Science', text: 'Quiz me on science' },
    { label: 'Math', text: 'Quiz me on math' },
    { label: 'Islamic', text: 'Quiz me on Islamic studies' },
    { label: 'English', text: 'Quiz me on English' },
  ],
};

/* ------------------------------------------------------------------
   DEMO CONTENT (all sample data, no internet needed)
------------------------------------------------------------------ */
const VOCAB = [
  { word: 'resilient', meaning: 'able to recover quickly after difficulties', example: 'She is resilient and never gives up.' },
  { word: 'diligent', meaning: 'careful and hard-working', example: 'A diligent student reviews notes every day.' },
  { word: 'curious', meaning: 'eager to learn or know something', example: 'Curious students ask many questions.' },
  { word: 'generous', meaning: 'happy to give and share with others', example: 'He is generous and helps his neighbours.' },
  { word: 'confident', meaning: 'sure about your own abilities', example: 'I feel confident about my English test.' },
];

const REMINDERS = [
  { title: 'Patience (Sabr)', prompt: 'Tell me about patience in Islam' },
  { title: 'Honesty', prompt: 'Tell me about honesty in Islam' },
  { title: 'Gratitude (Shukr)', prompt: 'Tell me about gratitude in Islam' },
];

const QUIZ_BANK = {
  english: [
    { q: 'Choose the correct word:\n"She ___ to school every day."', options: ['go', 'goes', 'going', 'gone'], correct: 1, explain: 'With she, he and it we add -s or -es to the verb: she goes.' },
    { q: 'What is the plural of "child"?', options: ['childs', 'childes', 'children', 'childrens'], correct: 2, explain: 'Child has an irregular plural: children.' },
    { q: 'What is the past tense of "eat"?', options: ['eated', 'ate', 'eaten', 'eating'], correct: 1, explain: 'Eat → ate (past) → eaten (past participle).' },
    { q: 'Choose the correct article:\n"I have ___ umbrella."', options: ['a', 'an', 'the', 'no article'], correct: 1, explain: 'Umbrella starts with a vowel sound, so we use "an".' },
    { q: 'Which word is the opposite of "ancient"?', options: ['old', 'modern', 'broken', 'large'], correct: 1, explain: 'Ancient means very old, and modern means new or recent.' },
    { q: 'Which word is a noun?', options: ['quickly', 'happiness', 'run', 'beautiful'], correct: 1, explain: 'Happiness names a feeling, so it is a noun.' },
  ],
  islamic: [
    { q: 'How many pillars of Islam are there?', options: ['3', '4', '5', '6'], correct: 2, explain: 'The five pillars are Shahada, Salah, Zakat, Sawm and Hajj.' },
    { q: 'In which month do Muslims fast?', options: ['Muharram', 'Ramadan', 'Rajab', 'Shawwal'], correct: 1, explain: 'Muslims fast from dawn to sunset during Ramadan.' },
    { q: 'What is the first pillar of Islam?', options: ['Salah', 'Zakat', 'Shahada', 'Hajj'], correct: 2, explain: 'Shahada is the declaration of faith.' },
    { q: 'Which direction do Muslims face when praying?', options: ['North', 'The Kaaba in Makkah', 'The Sun', 'East'], correct: 1, explain: 'Muslims face the Qiblah, the direction of the Kaaba in Makkah.' },
    { q: 'How many daily prayers are obligatory?', options: ['3', '5', '7', '2'], correct: 1, explain: 'Fajr, Dhuhr, Asr, Maghrib and Isha.' },
    { q: 'How many surahs (chapters) are in the Quran?', options: ['100', '114', '120', '99'], correct: 1, explain: 'The Quran has 114 surahs.' },
  ],
  science: [
    { q: 'At what temperature does water boil at sea level?', options: ['90°C', '100°C', '110°C', '120°C'], correct: 1, explain: 'Water boils at 100°C at sea level.' },
    { q: 'Which planet is known as the Red Planet?', options: ['Venus', 'Jupiter', 'Mars', 'Saturn'], correct: 2, explain: 'Mars looks red because of iron oxide (rust) on its surface.' },
    { q: 'Which gas do plants take in for photosynthesis?', options: ['Oxygen', 'Nitrogen', 'Carbon dioxide', 'Hydrogen'], correct: 2, explain: 'Plants use carbon dioxide, water and sunlight to make food.' },
    { q: 'Which is the closest star to Earth?', options: ['The Moon', 'The Sun', 'Mars', 'Polaris'], correct: 1, explain: 'The Sun is our closest star.' },
    { q: 'What is the chemical formula of water?', options: ['CO2', 'H2O', 'O2', 'NaCl'], correct: 1, explain: 'Water has 2 hydrogen atoms and 1 oxygen atom: H2O.' },
  ],
  math: [
    { q: 'What is 12 × 8?', options: ['86', '96', '98', '108'], correct: 1, explain: '12 × 8 = 96.' },
    { q: 'What is 15% of 200?', options: ['20', '25', '30', '35'], correct: 2, explain: '10% of 200 is 20 and 5% is 10, so 15% is 30.' },
    { q: 'What is the square root of 81?', options: ['7', '8', '9', '10'], correct: 2, explain: '9 × 9 = 81.' },
    { q: 'What is 7 + 8 × 2?', options: ['30', '23', '22', '16'], correct: 1, explain: 'Multiply first (BODMAS): 8 × 2 = 16, then 7 + 16 = 23.' },
  ],
  general: [
    { q: 'What is the capital of Pakistan?', options: ['Karachi', 'Lahore', 'Islamabad', 'Peshawar'], correct: 2, explain: 'Islamabad is the capital city of Pakistan.' },
    { q: 'How many days are in a leap year?', options: ['365', '366', '364', '360'], correct: 1, explain: 'A leap year has 366 days.' },
    { q: 'Which is the largest ocean?', options: ['Atlantic', 'Indian', 'Arctic', 'Pacific'], correct: 3, explain: 'The Pacific Ocean is the largest and deepest ocean.' },
    { q: 'How many continents are there?', options: ['5', '6', '7', '8'], correct: 2, explain: 'The seven continents are Asia, Africa, North America, South America, Antarctica, Europe and Australia.' },
  ],
};

const NOTES = [
  {
    keys: ['photosynthesis'],
    text:
      '📒 Study Notes: Photosynthesis\n\n• What: plants make their own food using sunlight\n• Needs: sunlight, water, carbon dioxide\n• Where: chloroplasts (they contain chlorophyll)\n• Makes: glucose (food) and oxygen\n• Equation: carbon dioxide + water → glucose + oxygen\n\n💡 Remember: plants "eat" light!',
  },
  {
    keys: ['water cycle'],
    text:
      '📒 Study Notes: The Water Cycle\n\n• Evaporation: the sun heats water and it rises as vapour\n• Condensation: vapour cools and forms clouds\n• Precipitation: water falls as rain, snow or hail\n• Collection: water gathers in rivers, lakes and oceans\n\n💡 Remember: E-C-P-C, and the cycle repeats!',
  },
  {
    keys: ['pillar'],
    text:
      '📒 Study Notes: Five Pillars of Islam\n\n1. Shahada: declaration of faith\n2. Salah: five daily prayers\n3. Zakat: giving charity\n4. Sawm: fasting in Ramadan\n5. Hajj: pilgrimage to Makkah\n\n💡 Remember: Faith, Prayer, Charity, Fasting, Pilgrimage.',
  },
];

/* ------------------------------------------------------------------
   SMALL HELPERS
------------------------------------------------------------------ */
// True if the text contains any of the words (matched at the start of a word)
const has = (lower, words) =>
  words.some((w) => new RegExp('\\b' + w).test(lower));

const reply = (text) => ({ text });

// A tiny, safe calculator (no eval). Returns a number or null.
function calc(expr) {
  const t = expr.match(/\d*\.?\d+|[+\-*/()]/g);
  if (!t) return null;
  let i = 0;
  const peek = () => t[i];
  function parseExpr() {
    let v = parseTerm();
    while (peek() === '+' || peek() === '-') {
      const op = t[i++];
      const r = parseTerm();
      v = op === '+' ? v + r : v - r;
    }
    return v;
  }
  function parseTerm() {
    let v = parseFactor();
    while (peek() === '*' || peek() === '/') {
      const op = t[i++];
      const r = parseFactor();
      v = op === '*' ? v * r : v / r;
    }
    return v;
  }
  function parseFactor() {
    const tok = t[i++];
    if (tok === '-') return -parseFactor();
    if (tok === '+') return parseFactor();
    if (tok === '(') {
      const v = parseExpr();
      if (t[i++] !== ')') throw new Error('bad');
      return v;
    }
    const n = parseFloat(tok);
    if (isNaN(n)) throw new Error('bad');
    return n;
  }
  try {
    const v = parseExpr();
    if (i !== t.length || !isFinite(v)) return null;
    return v;
  } catch (e) {
    return null;
  }
}

// If the text is a math expression, return the answer, otherwise null
function tryMath(text) {
  const expr = text.replace(/[x×]/gi, '*').replace(/÷/g, '/');
  if (!/^[\d\s+\-*/().]+$/.test(expr)) return null;
  if (!/[+\-*/]/.test(expr)) return null;
  const v = calc(expr);
  if (v === null) return null;
  return { expr: expr.replace(/\s+/g, ' ').trim(), value: Math.round(v * 1000000) / 1000000 };
}

/* ------------------------------------------------------------------
   DEMO AI BRAIN
   LATER: replace getReply() with a call to your secure backend.
   Your app talks to YOUR server, and only your server holds the
   secret AI key. Never put keys inside the app.
------------------------------------------------------------------ */
function makeQuiz(mode, lower, n) {
  let key = 'general';
  if (mode === 'english') key = 'english';
  else if (mode === 'islamic') key = 'islamic';
  else if (has(lower, ['islam', 'quran', 'ramadan', 'pray', 'salah'])) key = 'islamic';
  else if (has(lower, ['english', 'grammar', 'vocab'])) key = 'english';
  else if (has(lower, ['math', 'maths', 'mathematics', 'arithmetic'])) key = 'math';
  else if (has(lower, ['science', 'physics', 'biology', 'chemistry'])) key = 'science';
  else if (mode === 'homework') key = 'math';
  const bank = QUIZ_BANK[key];
  const q = bank[n % bank.length];
  return {
    text: '📝 Question ' + (n + 1) + ':\n' + q.q,
    quiz: { options: q.options, correct: q.correct, explain: q.explain, picked: null },
  };
}

/* ---------- English Tutor ---------- */
const GRAMMAR_RULES = [
  { test: (t) => /^[a-z]/.test(t.trim()), tip: 'Start every sentence with a capital letter.' },
  { test: (t) => /(^|\s)i(\s|'|$)/.test(t), tip: 'Always write the word "I" as a capital letter.' },
  { test: (t) => /\b(he|she|it)\s+(go|do|have|like|want|need|play|eat|read|write|live|work|study|make|take|come|run|know|think|watch|speak)\b/i.test(t), tip: 'With he, she or it, the verb needs -s or -es (she goes, he has, it works).' },
  { test: (t) => /\b(he|she|it)\s+don'?t\b/i.test(t), tip: 'Use "doesn\'t" with he, she and it.' },
  { test: (t) => /\b(i|you|we|they)\s+is\b/i.test(t), tip: 'Use "am" with I, and "are" with you, we and they (not "is").' },
  { test: (t) => /\b(he|she|it)\s+are\b/i.test(t), tip: 'Use "is" with he, she and it.' },
  { test: (t) => /\b(we|they|you)\s+was\b/i.test(t), tip: 'Use "were" with we, you and they.' },
  { test: (t) => /\bmore (better|faster|bigger|smaller|easier|taller)\b/i.test(t), tip: 'Do not use "more" with -er words. Say "better", not "more better".' },
  { test: (t) => /\ba\s+(apple|orange|hour|egg|umbrella|elephant|idea|island|engine|animal|exam|answer|email)\b/i.test(t), tip: 'Use "an" before a vowel sound (an apple, an hour).' },
  { test: (t) => /\ban\s+(book|car|school|dog|cat|house|boy|girl|pen|table|student|teacher|friend)\b/i.test(t), tip: 'Use "a" before a consonant sound (a book, a student).' },
  { test: (t) => /\b(dont|doesnt|cant|wont|didnt|isnt|arent|im|ive)\b/i.test(t), tip: "Add an apostrophe in short forms (don't, can't, I'm)." },
  { test: (t) => /\b(childs|mans|womans|foots|tooths|peoples)\b/i.test(t), tip: 'Some plurals are irregular: children, men, women, feet, teeth, people.' },
  { test: (t) => /\b(goed|eated|buyed|comed|writed|taked|runned|speaked|seed)\b/i.test(t), tip: 'Some verbs change completely in the past: went, ate, bought, came, wrote, took, ran, spoke, saw.' },
  { test: (t) => !/[.!?]["')]?$/.test(t.trim()), tip: 'End your sentence with a full stop (.), question mark (?) or exclamation mark (!).' },
];

function checkSentence(text) {
  const issues = GRAMMAR_RULES.filter((r) => r.test(text)).map((r) => r.tip);
  if (issues.length === 0) {
    return reply(
      '✅ Great job! Your sentence looks correct.\n\n🎯 Challenge: make it longer using "because" or "but", then send it again.'
    );
  }
  const list = issues.map((tip, i) => i + 1 + '. ' + tip).join('\n');
  return reply(
    'Nice try! Here is what I noticed:\n\n' +
      list +
      '\n\nFix these and send your sentence again. I will check it once more. 💪'
  );
}

function englishReply(text, lower, count) {
  if (has(lower, ['tense'])) {
    return reply(
      '⏰ English Tenses (simple)\n\n• Present: I study every day.\n• Past: I studied yesterday.\n• Future: I will study tomorrow.\n\nTip: use the present simple for habits and facts, and the past simple for finished actions.\n\nTry it: write one sentence about yesterday!'
    );
  }
  if (has(lower, ['article', 'a/an'])) {
    return reply(
      '📖 Articles: a, an, the\n\n• a: before a consonant sound (a book, a school)\n• an: before a vowel sound (an apple, an hour)\n• the: for something specific (the sun, the book on the table)\n\nTry it: write a sentence using "an".'
    );
  }
  if (has(lower, ['plural'])) {
    return reply(
      '📚 Plurals\n\n• Most nouns: add -s (book → books)\n• Ending in s, x, ch, sh: add -es (box → boxes)\n• Consonant + y: change to -ies (city → cities)\n• Irregular: child → children, man → men, foot → feet\n\nTry it: what is the plural of "tooth"?'
    );
  }
  if (has(lower, ['preposition'])) {
    return reply(
      '📍 Prepositions\n\n• in: inside / months / years (in the room, in May)\n• on: surfaces / days (on the table, on Monday)\n• at: exact places / times (at the door, at 5 o\'clock)\n\nTry it: "The book is ___ the table."'
    );
  }
  if (has(lower, ['synonym', 'antonym'])) {
    return reply(
      '🔁 Synonyms & Antonyms\n\n• happy → synonym: glad, antonym: sad\n• big → synonym: large, antonym: small\n• begin → synonym: start, antonym: finish\n\nUsing synonyms makes your writing more interesting!'
    );
  }
  if (has(lower, ['idiom'])) {
    return reply(
      '🎭 Idiom of the day\n\n"Piece of cake" means something very easy.\nExample: "The English quiz was a piece of cake!"\n\nTry it: use this idiom in your own sentence.'
    );
  }
  if (has(lower, ['essay', 'paragraph', 'writing'])) {
    return reply(
      '✍️ Writing a good paragraph\n\n1. Topic sentence: your main idea\n2. Supporting sentences: facts and examples\n3. Concluding sentence: sum it up\n\nTry it: write your topic sentence and I will check it.'
    );
  }
  if (has(lower, ['pronounc', 'speaking', 'speak'])) {
    return reply(
      '🗣️ Speaking tips\n\n• Read aloud for 10 minutes every day\n• Speak slowly and clearly first, speed comes later\n• Record yourself and listen back\n• Learn new words in full sentences'
    );
  }
  const wantsWord = has(lower, ['teach', 'meaning', 'define', 'vocab', 'new word', 'word of']);
  if (wantsWord) {
    const found = VOCAB.find((v) => lower.includes(v.word));
    const v = found || VOCAB[count % VOCAB.length];
    return reply(
      '📘 Word: ' + v.word.charAt(0).toUpperCase() + v.word.slice(1) + '\n\nMeaning: ' + v.meaning + '\nExample: ' + v.example + '\n\nTry it: write your own sentence with "' + v.word + '" and I will check it!'
    );
  }
  const words = text.trim().split(/\s+/).length;
  if (words >= 3) return checkSentence(text);
  return reply(
    'Type a full sentence and I will check it, or ask about tenses, articles, plurals, prepositions, vocabulary or idioms. You can also say "quiz".'
  );
}

/* ---------- Islamic Studies ---------- */
const ISLAMIC_TOPICS = [
  {
    keys: ['pillar'],
    text:
      '🕌 The Five Pillars of Islam\n\n1. Shahada: declaring faith in one God and in Muhammad as His messenger\n2. Salah: the five daily prayers\n3. Zakat: giving charity to those in need\n4. Sawm: fasting during Ramadan\n5. Hajj: pilgrimage to Makkah for those who are able\n\nWant to know more? Ask about any one of them.',
  },
  {
    keys: ['wudu', 'ablution'],
    text:
      '💧 How to perform Wudu (ablution)\n\n1. Make the intention and say Bismillah\n2. Wash both hands 3 times\n3. Rinse the mouth 3 times\n4. Rinse the nose 3 times\n5. Wash the face 3 times\n6. Wash the arms up to the elbows 3 times (right, then left)\n7. Wipe the head once (and the ears)\n8. Wash both feet up to the ankles 3 times (right, then left)\n\nA teacher can show you in person to make it easy to remember.',
  },
  {
    keys: ['salah', 'salat', 'pray', 'prayer', 'namaz'],
    text:
      '🕌 The Five Daily Prayers\n\n1. Fajr (dawn): 2 rakat\n2. Dhuhr (midday): 4 rakat\n3. Asr (afternoon): 4 rakat\n4. Maghrib (after sunset): 3 rakat\n5. Isha (night): 4 rakat\n\nBefore praying: perform wudu, wear clean clothes, and face the Qiblah (the direction of the Kaaba in Makkah).\n\nEach rakat includes standing, bowing (ruku) and prostration (sujood). Ask a teacher to show you the movements in person.',
  },
  {
    keys: ['ramadan', 'fast', 'sawm', 'roza'],
    text:
      '🌙 Ramadan\n\nRamadan is the 9th month of the Islamic calendar. Muslims fast from dawn (Fajr) to sunset (Maghrib), with no food or drink, and focus on prayer, reading the Quran, charity and kindness.\n\n• Suhoor: the meal before dawn\n• Iftar: the meal that breaks the fast\n• Eid al-Fitr: the celebration at the end of Ramadan',
  },
  {
    keys: ['zakat', 'charity', 'sadaqa'],
    text:
      '💝 Zakat\n\nZakat is obligatory charity and the third pillar of Islam. In general it is 2.5% of qualifying savings held for a full lunar year above a minimum amount (called nisab). It helps people in need and purifies wealth.\n\nThe exact calculation depends on a person\'s situation, so please ask a qualified scholar.',
  },
  {
    keys: ['hajj', 'pilgrim'],
    text:
      '🕋 Hajj\n\nHajj is the pilgrimage to Makkah in the month of Dhul Hijjah. It is required once in a lifetime for Muslims who are physically and financially able.\n\nMain parts: Ihram, Tawaf (circling the Kaaba), Sa\'i (walking between Safa and Marwah), standing at Arafah. It ends with Eid al-Adha.',
  },
  {
    keys: ['quran', "qur'an", 'surah', 'koran'],
    text:
      '📖 The Quran\n\nMuslims believe the Quran is the word of Allah, revealed to Prophet Muhammad (peace be upon him) over about 23 years.\n\n• It has 114 surahs (chapters)\n• The first surah is Al-Fatiha\n• The first revealed word was "Iqra" (Read!)\n\nMuslims recite it, memorise it and try to live by its guidance.',
  },
  {
    keys: ['shahada', 'kalima', 'declaration'],
    text:
      '☝️ The Shahada\n\nThe Shahada is the declaration of faith: "There is no god but Allah, and Muhammad is the Messenger of Allah."\n\nIt is the first pillar of Islam.',
  },
  {
    keys: ['prophet', 'muhammad', 'nabi'],
    text:
      '🌟 The Prophets\n\nProphet Muhammad (peace be upon him) was born in Makkah around 570 CE and is the final messenger in Islam.\n\nMuslims also honour earlier prophets such as Ibrahim, Musa, Dawud and Isa (peace be upon them all).',
  },
  {
    keys: ['eid'],
    text:
      '🎉 The Two Eids\n\n• Eid al-Fitr: celebrated after Ramadan\n• Eid al-Adha: celebrated at the time of Hajj, remembering Prophet Ibrahim\'s sacrifice\n\nMuslims pray together, wear their best clothes, share food and give to others.',
  },
  {
    keys: ['patien', 'sabr'],
    text:
      '🌿 Patience (Sabr)\n\nSabr means staying calm and steady during difficulty, doing what is right, and trusting Allah. The Quran often encourages patience.\n\nIn daily life: stay calm when you feel frustrated, keep studying even when it is hard, and avoid rushing into anger.\n\n💬 Reflect: when did patience help you?',
  },
  {
    keys: ['honest', 'truthful'],
    text:
      '⭐ Honesty\n\nIslam places great importance on truthfulness. A Muslim is encouraged to be honest in words, in trade, in exams and in promises.\n\nIn daily life: tell the truth even when it is hard, keep your promises, and never cheat.\n\n💬 Reflect: how can you be more honest today?',
  },
  {
    keys: ['gratitude', 'grateful', 'shukr', 'thankful'],
    text:
      '🌸 Gratitude (Shukr)\n\nShukr means thanking Allah for His blessings and showing it in how we live, with kind words, good deeds and sharing with others.\n\nIn daily life: say Alhamdulillah, thank people who help you, and notice the good things around you.\n\n💬 Reflect: name three blessings you have today.',
  },
  {
    keys: ['kindness', 'character', 'akhlaq', 'manners'],
    text:
      '💛 Good Character (Akhlaq)\n\nIslam teaches kindness, respect for parents, helping neighbours, honesty and good manners with everyone.\n\nA simple goal for today: do one kind thing for someone without being asked.',
  },
];

function islamicReply(lower) {
  const topic = ISLAMIC_TOPICS.find((t) => has(lower, t.keys));
  if (topic) return reply(topic.text);
  return reply(
    'That is a thoughtful question. In this demo I can talk about: Pillars of Islam, Salah, Wudu, Ramadan, Zakat, Hajj, the Quran, the Prophets, Shahada, Eid and good character.\n\nFor detailed rulings, please ask a qualified scholar or teacher.'
  );
}

/* ---------- Homework Help ---------- */
function homeworkReply(text, lower) {
  const m = tryMath(text);
  if (m) {
    return reply(
      '🧮 Let us solve it step by step.\n\nProblem: ' + m.expr + '\n\nRule (BODMAS): Brackets, Orders, Division & Multiplication, then Addition & Subtraction.\n\n✅ Answer: ' + m.value
    );
  }
  if (has(lower, ['fraction'])) {
    return reply(
      '🍕 Fractions\n\nA fraction has a top number (numerator) and a bottom number (denominator).\n\n• Adding with the same denominator: 1/5 + 2/5 = 3/5\n• Different denominators: find a common denominator first\n• Simplify by dividing top and bottom by the same number: 4/8 = 1/2\n\nTry it: what is 1/4 + 2/4?'
    );
  }
  if (has(lower, ['essay'])) {
    return reply(
      '📝 How to write an essay\n\n1. Plan: write your main idea and 3 points\n2. Introduction: hook the reader and state your idea\n3. Body: one paragraph for each point, with examples\n4. Conclusion: sum up your ideas\n5. Check: spelling, grammar and punctuation'
    );
  }
  if (has(lower, ['area', 'perimeter'])) {
    return reply(
      '📐 Area and Perimeter\n\n• Area of a rectangle = length × width\n• Perimeter of a rectangle = 2 × (length + width)\n\nExample: length 8, width 5 → area = 40, perimeter = 26.'
    );
  }
  if (has(lower, ['percent', '%'])) {
    return reply(
      '💯 Percentages\n\nPercent means "out of 100".\n\nTo find 20% of 150: 150 × 20 ÷ 100 = 30.\n\nType a calculation like 150 x 20 / 100 and I will solve it!'
    );
  }
  return reply(
    'Here is a method that works for any homework question:\n\n1. Read the question carefully\n2. Write down what you know\n3. Choose the method or formula\n4. Solve step by step\n5. Check your answer\n\nTry typing a math problem like (15 + 5) x 3, or ask about fractions, percentages, area or essays.'
  );
}

/* ---------- Study Notes ---------- */
function notesReply(text, lower) {
  const note = NOTES.find((n) => has(lower, n.keys));
  if (note) return reply(note.text);
  let title = text.trim().replace(/^(notes? (on|about)|make notes (on|about))\s+/i, '');
  if (title.length > 40) title = title.slice(0, 40) + '...';
  title = title.charAt(0).toUpperCase() + title.slice(1);
  return reply(
    '📒 Study Notes: ' + title + '\n\n• Main idea: write it in one line\n• Key point 1: ...\n• Key point 2: ...\n• Key point 3: ...\n• Example: one simple example\n• Self-test: one question to ask yourself\n\n(Demo template. The full version will write real notes for any topic.)\n\nTry: Photosynthesis, Water cycle or Pillars of Islam.'
  );
}

/* ---------- General AI Chat ---------- */
function generalReply(text, lower, count) {
  if (/^(hi|hello|hey)\b/.test(lower) && lower.split(/\s+/).length <= 3) {
    return reply('Hello! 👋 What would you like to learn today?');
  }
  if (has(lower, ['assalam', 'salam'])) {
    return reply('Wa Alaikum Assalam wa Rahmatullah! 😊 How can I help you learn today?');
  }
  if (has(lower, ['thank', 'shukria', 'jazak'])) {
    return reply("You're welcome! Keep up the great work. 🌟");
  }
  if (has(lower, ['who are you', 'your name'])) {
    return reply('I am Sha AI, your personal learning assistant. I can help with English, Islamic studies, homework, notes and quizzes.');
  }
  if (has(lower, ['help', 'what can you do'])) {
    return reply('I can: check your English, explain Islamic basics, solve simple math, make study notes and give quizzes. Try the buttons below!');
  }
  if (has(lower, ['study tip', 'how to study', 'focus', 'concentrat'])) {
    return reply(
      '📚 Study tips\n\n1. Study in 25-minute sessions, then rest for 5 minutes\n2. Put your phone away while studying\n3. Test yourself instead of only re-reading\n4. Review your notes the next day\n5. Sleep well, because your brain stores memories while you sleep'
    );
  }
  if (has(lower, ['exam', 'test prep', 'revision'])) {
    return reply(
      '📝 Exam plan\n\n• Make a timetable with all subjects\n• Start with the hardest topic\n• Do past papers\n• Rest well the night before\n\nWant a quick practice quiz? Type "quiz".'
    );
  }
  if (has(lower, ['motivat', 'tired', 'lazy', 'bored', 'give up'])) {
    return reply(
      '💪 Small steps count. Start with just 10 minutes of studying, because starting is the hardest part. Every expert was once a beginner. You can do this!'
    );
  }
  if (has(lower, ['photosynthesis', 'water cycle'])) return notesReply(text, lower);
  return reply(
    [
      "That's a great question! In the full version of Sha AI, a real AI will answer it in detail. For now this is a demo reply.",
      'Good thinking! Try breaking the topic into small parts and learning one part at a time.',
      'Try asking me about study tips, photosynthesis, English grammar or Islamic basics, or say "quiz".',
    ][count % 3]
  );
}

/* ---------- Main reply picker ---------- */
function getReply(mode, text, count, quizCount) {
  const lower = text.toLowerCase().trim();

  // Quiz request works in every mode
  if (has(lower, ['quiz', 'test me', 'question me'])) {
    return makeQuiz(mode, lower, quizCount);
  }

  // Greetings and thanks work everywhere
  if (/^(hi|hello|hey)\b/.test(lower) && lower.split(/\s+/).length <= 3) {
    return reply(mode === 'islamic' ? 'Hello! Assalamu Alaikum 😊 What would you like to learn?' : 'Hello! 👋 What would you like to learn today?');
  }
  if (has(lower, ['assalam', 'salam'])) {
    return reply('Wa Alaikum Assalam wa Rahmatullah! 😊 How can I help you learn today?');
  }
  if (has(lower, ['thank', 'shukria', 'jazak'])) {
    return reply("You're welcome! Keep up the great work. 🌟");
  }

  switch (mode) {
    case 'english':
      return englishReply(text, lower, count);
    case 'islamic':
      return islamicReply(lower);
    case 'homework':
      return homeworkReply(text, lower);
    case 'notes':
      return notesReply(text, lower);
    case 'quiz':
      return reply('Tap a subject below, or type Science, Math, Islamic or English, and I will ask you a question. You can also type "quiz".');
    default: {
      if (tryMath(text)) return homeworkReply(text, lower);
      if (has(lower, ['islam', 'quran', 'salah', 'ramadan', 'prayer', 'hajj', 'zakat', 'wudu'])) {
        return islamicReply(lower);
      }
      if (has(lower, ['grammar', 'tense', 'vocabulary', 'plural', 'preposition'])) {
        return englishReply(text, lower, count);
      }
      return generalReply(text, lower, count);
    }
  }
}

/* ------------------------------------------------------------------
   HOME SCREEN
------------------------------------------------------------------ */
function HomeScreen({ openChat, goToTab }) {
  const { width } = useWindowDimensions();
  const cardWidth = (width - 20 * 2 - 12) / 2;

  return (
    <ScrollView
      style={styles.flex}
      contentContainerStyle={{ paddingBottom: 24 }}
      showsVerticalScrollIndicator={false}
    >
      <LinearGradient
        colors={GRADIENT}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.hero, { paddingTop: TOP_SPACE + 16 }]}
      >
        <View style={styles.logoRow}>
          <View style={styles.logoCircle}>
            <Ionicons name="sparkles" size={22} color={COLORS.indigo} />
          </View>
          <Text style={styles.logoText}>Sha AI</Text>
        </View>
        <Text style={styles.welcome}>Welcome back! 👋</Text>
        <Text style={styles.tagline}>Your Personal AI Learning Assistant.</Text>

        <TouchableOpacity
          style={styles.heroButton}
          activeOpacity={0.85}
          onPress={() => openChat('chat')}
        >
          <Ionicons name="chatbubble-ellipses" size={18} color={COLORS.indigo} />
          <Text style={styles.heroButtonText}>Start Chatting</Text>
        </TouchableOpacity>
      </LinearGradient>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>What do you want to learn?</Text>
        <TouchableOpacity onPress={() => goToTab('learn')}>
          <Text style={styles.link}>See all</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.grid}>
        {FEATURES.map((f) => (
          <TouchableOpacity
            key={f.id}
            activeOpacity={0.85}
            onPress={() => openChat(f.id)}
            style={[styles.card, { width: cardWidth }]}
          >
            <LinearGradient colors={f.colors} style={styles.cardIcon}>
              <Ionicons name={f.icon} size={24} color="#fff" />
            </LinearGradient>
            <Text style={styles.cardTitle}>{f.title}</Text>
            <Text style={styles.cardDesc}>{f.desc}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </ScrollView>
  );
}

/* ------------------------------------------------------------------
   CHAT SCREEN
------------------------------------------------------------------ */
function ChatScreen({ mode, setMode, chats, typing, onSend, onPick, onClear }) {
  const [input, setInput] = useState('');
  const listRef = useRef(null);
  const feature = getFeature(mode);
  const messages = chats[mode] || [];
  const isTyping = !!typing[mode];

  const send = () => {
    const text = input.trim();
    if (!text || isTyping) return;
    onSend(mode, text);
    setInput('');
  };

  const confirmClear = () => {
    if (messages.length === 0) return;
    Alert.alert(
      'Clear chat history',
      'Delete all ' + feature.title + ' messages?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Clear', style: 'destructive', onPress: () => onClear(mode) },
      ]
    );
  };

  const renderMessage = ({ item }) => {
    const isUser = item.from === 'user';
    return (
      <View
        style={[
          styles.msgRow,
          { justifyContent: isUser ? 'flex-end' : 'flex-start' },
        ]}
      >
        {!isUser && (
          <LinearGradient colors={GRADIENT} style={styles.avatar}>
            <Ionicons name="sparkles" size={14} color="#fff" />
          </LinearGradient>
        )}
        {isUser ? (
          <LinearGradient
            colors={[COLORS.blue, COLORS.purple]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[styles.bubble, styles.userBubble]}
          >
            <Text style={styles.userText}>{item.text}</Text>
          </LinearGradient>
        ) : (
          <View style={[styles.bubble, styles.aiBubble, item.quiz && styles.quizBubble]}>
            <Text style={styles.aiText}>{item.text}</Text>
            {item.quiz && (
              <View style={{ marginTop: 10 }}>
                {item.quiz.options.map((opt, i) => {
                  const picked = item.quiz.picked;
                  const done = picked !== null;
                  const isCorrect = i === item.quiz.correct;
                  const isPicked = i === picked;
                  return (
                    <TouchableOpacity
                      key={i}
                      activeOpacity={0.8}
                      disabled={done}
                      onPress={() => onPick(mode, item.id, i)}
                      style={[
                        styles.optionBtn,
                        done && isCorrect && styles.optionCorrect,
                        done && isPicked && !isCorrect && styles.optionWrong,
                      ]}
                    >
                      <Text style={styles.optionLetter}>{String.fromCharCode(65 + i)}</Text>
                      <Text style={styles.optionText}>{opt}</Text>
                      {done && isCorrect && (
                        <Ionicons name="checkmark-circle" size={20} color="#16A34A" />
                      )}
                      {done && isPicked && !isCorrect && (
                        <Ionicons name="close-circle" size={20} color="#DC2626" />
                      )}
                    </TouchableOpacity>
                  );
                })}
              </View>
            )}
          </View>
        )}
      </View>
    );
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <LinearGradient
        colors={GRADIENT}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.chatHeader, { paddingTop: TOP_SPACE + 10 }]}
      >
        <View style={styles.chatHeaderIcon}>
          <Ionicons name={feature.icon} size={22} color={COLORS.indigo} />
        </View>
        <View style={styles.flex}>
          <Text style={styles.chatTitle}>{feature.title}</Text>
          <Text style={styles.chatSub}>Sha AI • Prototype mode</Text>
        </View>
        <TouchableOpacity
          onPress={confirmClear}
          activeOpacity={0.7}
          style={[styles.clearHeaderBtn, messages.length === 0 && { opacity: 0.4 }]}
        >
          <Ionicons name="trash-outline" size={20} color="#fff" />
        </TouchableOpacity>
      </LinearGradient>

      {/* Mode chips */}
      <View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chips}
        >
          {FEATURES.map((f) => {
            const active = f.id === mode;
            return (
              <TouchableOpacity
                key={f.id}
                onPress={() => setMode(f.id)}
                style={[styles.chip, active && styles.chipActive]}
              >
                <Text style={[styles.chipText, active && styles.chipTextActive]}>
                  {f.title}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      <FlatList
        ref={listRef}
        data={[{ id: 'greeting', from: 'ai', text: feature.greeting }, ...messages]}
        keyExtractor={(item) => item.id}
        renderItem={renderMessage}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ padding: 16, paddingBottom: 8 }}
        onContentSizeChange={() =>
          listRef.current && listRef.current.scrollToEnd({ animated: true })
        }
        ListFooterComponent={
          isTyping ? (
            <View style={styles.msgRow}>
              <View style={[styles.bubble, styles.aiBubble]}>
                <Text style={styles.aiText}>Sha AI is typing...</Text>
              </View>
            </View>
          ) : null
        }
      />

      {/* Quick buttons */}
      <View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.quickRow}
        >
          {(QUICK_PROMPTS[mode] || []).map((q) => (
            <TouchableOpacity
              key={q.label}
              activeOpacity={0.8}
              onPress={() => !isTyping && onSend(mode, q.text)}
              style={styles.quickChip}
            >
              <Text style={styles.quickChipText}>{q.label}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <View style={styles.inputBar}>
        <TextInput
          style={styles.input}
          placeholder="Type your message..."
          placeholderTextColor={COLORS.muted}
          value={input}
          onChangeText={setInput}
          onSubmitEditing={send}
          returnKeyType="send"
          multiline={false}
        />
        <TouchableOpacity onPress={send} activeOpacity={0.8}>
          <LinearGradient colors={[COLORS.blue, COLORS.purple]} style={styles.sendBtn}>
            <Ionicons name="send" size={18} color="#fff" />
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

/* ------------------------------------------------------------------
   LEARN SCREEN
------------------------------------------------------------------ */
function LearnScreen({ openChat }) {
  const today = new Date().getDate();
  const wordOfDay = VOCAB[today % VOCAB.length];
  const reminder = REMINDERS[today % REMINDERS.length];

  return (
    <ScrollView
      style={styles.flex}
      contentContainerStyle={{ paddingBottom: 24 }}
      showsVerticalScrollIndicator={false}
    >
      <LinearGradient
        colors={GRADIENT}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.smallHero, { paddingTop: TOP_SPACE + 16 }]}
      >
        <Text style={styles.heroTitle}>Learn</Text>
        <Text style={styles.heroSub}>Pick a subject and start learning</Text>
      </LinearGradient>

      <View style={styles.tipCard}>
        <Ionicons name="bulb" size={24} color={COLORS.purple} />
        <View style={styles.flex}>
          <Text style={styles.tipTitle}>Study tip of the day</Text>
          <Text style={styles.tipText}>
            Study in short sessions of 25 minutes, then take a 5 minute break.
          </Text>
        </View>
      </View>

      <TouchableOpacity
        activeOpacity={0.85}
        style={styles.dailyCard}
        onPress={() => openChat('english', 'Teach me the word ' + wordOfDay.word)}
      >
        <LinearGradient colors={['#6366F1', '#8B5CF6']} style={styles.learnIcon}>
          <Ionicons name="book" size={24} color="#fff" />
        </LinearGradient>
        <View style={styles.flex}>
          <Text style={styles.dailyLabel}>ENGLISH • WORD OF THE DAY</Text>
          <Text style={styles.cardTitle}>
            {wordOfDay.word.charAt(0).toUpperCase() + wordOfDay.word.slice(1)}
          </Text>
          <Text style={styles.cardDesc}>Tap to learn it and practise</Text>
        </View>
        <Ionicons name="chevron-forward" size={20} color={COLORS.muted} />
      </TouchableOpacity>

      <TouchableOpacity
        activeOpacity={0.85}
        style={styles.dailyCard}
        onPress={() => openChat('islamic', reminder.prompt)}
      >
        <LinearGradient colors={['#8B5CF6', '#A855F7']} style={styles.learnIcon}>
          <Ionicons name="moon" size={24} color="#fff" />
        </LinearGradient>
        <View style={styles.flex}>
          <Text style={styles.dailyLabel}>ISLAMIC • DAILY REMINDER</Text>
          <Text style={styles.cardTitle}>{reminder.title}</Text>
          <Text style={styles.cardDesc}>Tap to read and reflect</Text>
        </View>
        <Ionicons name="chevron-forward" size={20} color={COLORS.muted} />
      </TouchableOpacity>

      <Text style={[styles.sectionTitle, { marginHorizontal: 20, marginTop: 22 }]}>
        All subjects
      </Text>

      {FEATURES.map((f) => (
        <TouchableOpacity
          key={f.id}
          activeOpacity={0.85}
          style={styles.learnRow}
          onPress={() => openChat(f.id)}
        >
          <LinearGradient colors={f.colors} style={styles.learnIcon}>
            <Ionicons name={f.icon} size={24} color="#fff" />
          </LinearGradient>
          <View style={styles.flex}>
            <Text style={styles.cardTitle}>{f.title}</Text>
            <Text style={styles.cardDesc}>{f.desc}</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={COLORS.muted} />
        </TouchableOpacity>
      ))}
    </ScrollView>
  );
}

/* ------------------------------------------------------------------
   PROFILE SCREEN
------------------------------------------------------------------ */
function ProfileScreen({ chats, clearChats }) {
  const total = Object.values(chats).reduce(
    (sum, list) => sum + list.filter((m) => m.from === 'user').length,
    0
  );
  const rows = [
    { icon: 'notifications', label: 'Notifications' },
    { icon: 'color-palette', label: 'Appearance' },
    { icon: 'language', label: 'Language' },
    { icon: 'shield-checkmark', label: 'Privacy' },
  ];

  const confirmClearAll = () => {
    Alert.alert('Clear all chats', 'Delete the history of every chat?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Clear all', style: 'destructive', onPress: clearChats },
    ]);
  };

  return (
    <ScrollView
      style={styles.flex}
      contentContainerStyle={{ paddingBottom: 24 }}
      showsVerticalScrollIndicator={false}
    >
      <LinearGradient
        colors={GRADIENT}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.profileHero, { paddingTop: TOP_SPACE + 20 }]}
      >
        <View style={styles.profileAvatar}>
          <Ionicons name="person" size={44} color={COLORS.indigo} />
        </View>
        <Text style={styles.heroTitle}>Student</Text>
        <Text style={styles.heroSub}>Sha AI Learner</Text>
      </LinearGradient>

      <View style={styles.statsRow}>
        <View style={styles.statBox}>
          <Text style={styles.statNumber}>{total}</Text>
          <Text style={styles.statLabel}>Messages</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={styles.statNumber}>6</Text>
          <Text style={styles.statLabel}>Tools</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={styles.statNumber}>1</Text>
          <Text style={styles.statLabel}>Day streak</Text>
        </View>
      </View>

      {rows.map((r) => (
        <View key={r.label} style={styles.settingRow}>
          <Ionicons name={r.icon} size={22} color={COLORS.indigo} />
          <Text style={styles.settingText}>{r.label}</Text>
          <Text style={styles.soon}>Coming soon</Text>
        </View>
      ))}

      <TouchableOpacity style={styles.clearBtn} onPress={confirmClearAll}>
        <Ionicons name="trash" size={18} color="#DC2626" />
        <Text style={styles.clearText}>Clear all chats</Text>
      </TouchableOpacity>

      <Text style={styles.version}>Sha AI • Version 0.2 (Prototype)</Text>
    </ScrollView>
  );
}

/* ------------------------------------------------------------------
   MAIN APP
------------------------------------------------------------------ */
export default function App() {
  const [tab, setTab] = useState('home');
  const [mode, setMode] = useState('chat');
  const [chats, setChats] = useState({});
  const [typing, setTyping] = useState({});

  // Refs always hold the latest values (useful inside timers)
  const chatsRef = useRef({});
  chatsRef.current = chats;
  const typingRef = useRef({});
  const pickedRef = useRef({});

  const addMessage = (m, msg) =>
    setChats((prev) => ({ ...prev, [m]: [...(prev[m] || []), msg] }));

  // Send a message in a chat mode and get a demo reply
  const sendMessage = (m, text) => {
    const clean = text.trim();
    if (!clean || typingRef.current[m]) return;

    const existing = chatsRef.current[m] || [];
    const count = existing.length;
    const quizCount = existing.filter((x) => x.quiz).length;

    addMessage(m, { id: uid(), from: 'user', text: clean });
    typingRef.current[m] = true;
    setTyping((p) => ({ ...p, [m]: true }));

    const wantsQuiz = /\b(quiz|test me|question me)/.test(clean.toLowerCase());
    const useBackend = BACKEND_URL !== '' && !wantsQuiz;

    const finish = (r) => {
      addMessage(m, { id: uid(), from: 'ai', ...r });
      typingRef.current[m] = false;
      setTyping((p) => ({ ...p, [m]: false }));
    };

    if (!useBackend) {
      // Demo mode (also used for the tappable quizzes)
      setTimeout(() => finish(getReply(m, clean, count, quizCount)), 800);
      return;
    }

    // Real AI mode: send the last messages to your server
    const history = [...existing.slice(-10), { from: 'user', text: clean }].map((x) => ({
      role: x.from === 'user' ? 'user' : 'assistant',
      content: x.text,
    }));

    askBackend(m, history)
      .then((text) => finish({ text }))
      .catch(() => {
        const r = getReply(m, clean, count, quizCount);
        finish({
          text: r.text + '\n\n(Demo reply: could not reach the AI server.)',
          quiz: r.quiz,
        });
      });
  };

  // Called when the student taps a quiz answer
  const pickOption = (m, msgId, idx) => {
    if (pickedRef.current[msgId]) return;
    const msg = (chatsRef.current[m] || []).find((x) => x.id === msgId);
    if (!msg || !msg.quiz || msg.quiz.picked !== null) return;
    pickedRef.current[msgId] = true;

    setChats((prev) => ({
      ...prev,
      [m]: (prev[m] || []).map((x) =>
        x.id === msgId ? { ...x, quiz: { ...x.quiz, picked: idx } } : x
      ),
    }));

    const ok = idx === msg.quiz.correct;
    const feedback = ok
      ? '✅ Correct! ' + msg.quiz.explain
      : '❌ Not quite. The correct answer is "' +
        msg.quiz.options[msg.quiz.correct] +
        '". ' +
        msg.quiz.explain;

    setTimeout(() => {
      addMessage(m, {
        id: uid(),
        from: 'ai',
        text: feedback + '\n\nType "quiz" for another question.',
      });
    }, 500);
  };

  const clearChat = (m) =>
    setChats((prev) => {
      const next = { ...prev };
      delete next[m];
      return next;
    });

  // Opens the Chat tab in a mode, and can start with a message
  const openChat = (featureId, prompt) => {
    setMode(featureId);
    setTab('chat');
    if (prompt) sendMessage(featureId, prompt);
  };

  const tabs = [
    { id: 'home', label: 'Home', icon: 'home' },
    { id: 'chat', label: 'Chat', icon: 'chatbubbles' },
    { id: 'learn', label: 'Learn', icon: 'school' },
    { id: 'profile', label: 'Profile', icon: 'person' },
  ];

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />

      <View style={styles.flex}>
        {tab === 'home' && <HomeScreen openChat={openChat} goToTab={setTab} />}
        {tab === 'chat' && (
          <ChatScreen
            mode={mode}
            setMode={setMode}
            chats={chats}
            typing={typing}
            onSend={sendMessage}
            onPick={pickOption}
            onClear={clearChat}
          />
        )}
        {tab === 'learn' && <LearnScreen openChat={openChat} />}
        {tab === 'profile' && (
          <ProfileScreen chats={chats} clearChats={() => setChats({})} />
        )}
      </View>

      <View style={styles.navBar}>
        {tabs.map((t) => {
          const active = tab === t.id;
          return (
            <TouchableOpacity
              key={t.id}
              style={styles.navItem}
              onPress={() => setTab(t.id)}
              activeOpacity={0.7}
            >
              <Ionicons
                name={active ? t.icon : `${t.icon}-outline`}
                size={24}
                color={active ? COLORS.indigo : COLORS.muted}
              />
              <Text style={[styles.navLabel, active && styles.navLabelActive]}>
                {t.label}
              </Text>
              {active && <View style={styles.navDot} />}
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

/* ------------------------------------------------------------------
   STYLES
------------------------------------------------------------------ */
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  flex: { flex: 1 },

  // Hero (Home)
  hero: {
    paddingHorizontal: 20,
    paddingBottom: 30,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
  },
  logoRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
  logoCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  logoText: { color: '#fff', fontSize: 22, fontWeight: '800' },
  welcome: { color: '#fff', fontSize: 28, fontWeight: '800' },
  tagline: { color: 'rgba(255,255,255,0.9)', fontSize: 15, marginTop: 6 },
  heroButton: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: '#fff',
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 25,
    marginTop: 20,
  },
  heroButtonText: { color: COLORS.indigo, fontWeight: '700', marginLeft: 8 },

  // Sections
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginTop: 24,
    marginBottom: 12,
  },
  sectionTitle: { fontSize: 18, fontWeight: '800', color: COLORS.dark },
  link: { color: COLORS.indigo, fontWeight: '700' },

  // Cards
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 16,
    marginBottom: 12,
    elevation: 3,
    shadowColor: '#4F46E5',
    shadowOpacity: 0.12,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
  },
  cardIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  cardTitle: { fontSize: 15, fontWeight: '700', color: COLORS.text },
  cardDesc: { fontSize: 12, color: COLORS.muted, marginTop: 2 },

  // Chat
  chatHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 16,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  chatHeaderIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  chatTitle: { color: '#fff', fontSize: 18, fontWeight: '800' },
  chatSub: { color: 'rgba(255,255,255,0.85)', fontSize: 12 },
  clearHeaderBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.22)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  chips: { paddingHorizontal: 16, paddingVertical: 12 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 18,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: COLORS.border,
    marginRight: 8,
  },
  chipActive: { backgroundColor: COLORS.indigo, borderColor: COLORS.indigo },
  chipText: { color: COLORS.text, fontWeight: '600', fontSize: 13 },
  chipTextActive: { color: '#fff' },
  msgRow: { flexDirection: 'row', alignItems: 'flex-end', marginBottom: 12 },
  avatar: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  bubble: { maxWidth: '78%', padding: 12, borderRadius: 18 },
  quizBubble: { maxWidth: '86%' },
  userBubble: { borderBottomRightRadius: 4 },
  aiBubble: {
    backgroundColor: '#fff',
    borderBottomLeftRadius: 4,
    elevation: 1,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
  userText: { color: '#fff', fontSize: 15, lineHeight: 21 },
  aiText: { color: COLORS.text, fontSize: 15, lineHeight: 21 },

  // Quiz options
  optionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.bg,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 12,
    marginTop: 8,
  },
  optionCorrect: { backgroundColor: '#DCFCE7', borderColor: '#16A34A' },
  optionWrong: { backgroundColor: '#FEE2E2', borderColor: '#DC2626' },
  optionLetter: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: COLORS.indigo,
    color: '#fff',
    textAlign: 'center',
    lineHeight: 24,
    fontWeight: '700',
    fontSize: 12,
    marginRight: 10,
    overflow: 'hidden',
  },
  optionText: { flex: 1, color: COLORS.text, fontSize: 14, fontWeight: '600' },

  // Quick buttons
  quickRow: { paddingHorizontal: 12, paddingVertical: 8 },
  quickChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 18,
    backgroundColor: '#EDE9FE',
    marginRight: 8,
  },
  quickChipText: { color: COLORS.indigo, fontWeight: '700', fontSize: 13 },

  inputBar: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  input: {
    flex: 1,
    backgroundColor: COLORS.bg,
    borderRadius: 24,
    paddingHorizontal: 16,
    paddingVertical: Platform.OS === 'ios' ? 12 : 8,
    fontSize: 15,
    color: COLORS.text,
    marginRight: 10,
  },
  sendBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Learn
  smallHero: {
    paddingHorizontal: 20,
    paddingBottom: 24,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },
  heroTitle: { color: '#fff', fontSize: 26, fontWeight: '800' },
  heroSub: { color: 'rgba(255,255,255,0.9)', fontSize: 14, marginTop: 4 },
  tipCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EDE9FE',
    marginHorizontal: 20,
    marginTop: 20,
    marginBottom: 8,
    padding: 16,
    borderRadius: 18,
    gap: 12,
  },
  tipTitle: { fontWeight: '800', color: COLORS.dark, marginBottom: 2 },
  tipText: { color: COLORS.text, fontSize: 13, lineHeight: 18 },
  dailyCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    marginHorizontal: 20,
    marginTop: 12,
    padding: 14,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#DDD6FE',
    elevation: 2,
    shadowColor: '#4F46E5',
    shadowOpacity: 0.1,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
  },
  dailyLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.purple,
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  learnRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    marginHorizontal: 20,
    marginTop: 12,
    padding: 14,
    borderRadius: 18,
    elevation: 2,
    shadowColor: '#4F46E5',
    shadowOpacity: 0.1,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
  },
  learnIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },

  // Profile
  profileHero: {
    alignItems: 'center',
    paddingBottom: 28,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
  },
  profileAvatar: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    marginTop: 20,
    marginBottom: 8,
  },
  statBox: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: 'center',
    marginHorizontal: 4,
    elevation: 2,
  },
  statNumber: { fontSize: 22, fontWeight: '800', color: COLORS.indigo },
  statLabel: { fontSize: 12, color: COLORS.muted, marginTop: 2 },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    marginHorizontal: 20,
    marginTop: 10,
    padding: 16,
    borderRadius: 16,
  },
  settingText: { flex: 1, marginLeft: 14, fontSize: 15, color: COLORS.text, fontWeight: '600' },
  soon: { fontSize: 11, color: COLORS.muted },
  clearBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 20,
    marginTop: 20,
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#FECACA',
    backgroundColor: '#FEF2F2',
    gap: 8,
  },
  clearText: { color: '#DC2626', fontWeight: '700' },
  version: { textAlign: 'center', color: COLORS.muted, marginTop: 20, fontSize: 12 },

  // Bottom navigation
  navBar: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    paddingTop: 8,
    paddingBottom: Platform.OS === 'ios' ? 24 : 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    elevation: 12,
  },
  navItem: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  navLabel: { fontSize: 11, color: COLORS.muted, marginTop: 2, fontWeight: '600' },
  navLabelActive: { color: COLORS.indigo },
  navDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: COLORS.purple,
    marginTop: 3,
  },
});