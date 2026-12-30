import { evaluateConfidence } from './confidenceEvaluator.js';
import { normalizeMessage, tokenizeMessage } from './messageNormalizer.js';
import { recognizeEntities } from './entityRecognizer.js';

const stopWords = new Set([
  'a', 'about', 'are', 'can', 'did', 'do', 'does', 'for', 'he', 'his', 'i', 'is', 'it',
  'me', 'of', 'on', 'the', 'to', 'was', 'what', 'when', 'where', 'who', 'why', 'with',
  'you', 'your', 'wa', 'ni', 'na', 'ya', 'yake', 'yako', 'huyu', 'hiyo', 'hilo', 'huyo',
  'je', 'gani', 'nini', 'nani', 'wapi', 'kwa', 'kuhusu', 'ana', 'alisoma', 'mimi', 'wewe',
]);

const singleWordIntents = new Set(['greeting', 'thanks', 'goodbye']);
const intentCache = new WeakMap();

function getIntentCache(intents) {
  let cache = intentCache.get(intents);
  if (cache) return cache;

  cache = intents.map((intent) => ({
    id: intent.id,
    normalizedPhrases: (intent.phrases ?? []).map(normalizeMessage),
    normalizedKeywords: (intent.keywords ?? []).map(normalizeMessage),
    examples: (intent.examples ?? []).map((example) => {
      const tokens = new Set(meaningfulTokens(example));
      return { tokens, size: tokens.size };
    }),
  }));
  intentCache.set(intents, cache);
  return cache;
}

export function mergeConversationExamples(intents, conversationExamples) {
  const merged = intents.map((intent) => ({
    ...intent,
    phrases: [...(intent.phrases ?? [])],
    keywords: [...(intent.keywords ?? [])],
    examples: [...(intent.examples ?? [])],
  }));

  for (const conversation of conversationExamples ?? []) {
    for (const turn of conversation.turns ?? []) {
      if (!turn.user || typeof turn.intent !== 'string') continue;
      const intent = merged.find((item) => item.id === turn.intent);
      if (!intent) continue;
      const phrase = turn.user.trim();
      if (!intent.phrases.includes(phrase)) intent.phrases.push(phrase);
      if (!intent.examples.includes(phrase)) intent.examples.push(phrase);
    }
  }

  return merged;
}

function meaningfulTokens(message) {
  return tokenizeMessage(message).filter((token) => token.length > 2 && !stopWords.has(token));
}

function scoreIntent(message, intent, cachedIntent) {
  const normalized = ` ${normalizeMessage(message)} `;
  const tokens = new Set(tokenizeMessage(message));
  const phrases = cachedIntent.normalizedPhrases;
  let phraseScore = 0;

  for (const phrase of phrases) {
    const phraseLength = phrase.split(' ').length;
    if (phraseLength === 1 && !singleWordIntents.has(intent.id)) continue;
    if (!normalized.includes(` ${phrase} `)) continue;
    if (phraseLength === 1 && singleWordIntents.has(intent.id)
      && normalizeMessage(message) !== phrase) continue;

    const exactPhraseMatch = normalizeMessage(message) === phrase;
    const score = exactPhraseMatch
      ? 0.76
      : phraseLength === 1 ? 0.76 : 0.58 + Math.min(phraseLength, 4) * 0.05;
    phraseScore = Math.max(phraseScore, score);
  }

  const matchedKeywords = cachedIntent.normalizedKeywords.filter((normalizedKeyword) => {
    return normalizedKeyword.includes(' ')
      ? normalized.includes(` ${normalizedKeyword} `)
      : tokens.has(normalizedKeyword);
  });
  const keywordScore = Math.min(0.3, matchedKeywords.length * 0.08);

  const inputTokens = new Set(meaningfulTokens(message));
  let exampleScore = 0;
  for (const example of cachedIntent.examples) {
    const overlap = [...example.tokens].filter((token) => inputTokens.has(token)).length;
    if (overlap < 2 || example.size === 0) continue;

    const coverage = overlap / example.size;
    const precision = overlap / Math.max(1, inputTokens.size);
    exampleScore = Math.max(exampleScore, 0.25 + coverage * 0.24 + precision * 0.18);
  }

  return Math.min(0.99, Math.max(phraseScore + keywordScore, exampleScore + keywordScore));
}

export function recognizeIntent(message, intents, context, confidenceRules) {
  const normalized = normalizeMessage(message);
  if (!normalized) {
    return {
      intent: 'unknown',
      confidence: 0,
      confidenceLevel: 'low',
      needsClarification: false,
      isFollowUp: false,
      entities: [],
      matchingMethod: 'none',
    };
  }

  const entities = recognizeEntities(normalized);
  const explicitAmbiguities = [
    'that one', 'tell me about that', 'tell me about that one',
    'which one', 'the previous one', 'choose for me',
  ];
  if (explicitAmbiguities.includes(normalized)) {
    return {
      intent: 'ambiguous',
      confidence: 0.5,
      confidenceLevel: 'medium',
      needsClarification: true,
      isFollowUp: false,
      entities,
      matchedPatterns: ['explicit-ambiguity'],
      matchingMethod: 'clarification-rule',
    };
  }
  const gratitudeExpressions = [
    'thank you', 'thank you very much', 'thanks', 'thanks a lot',
    'asante', 'asante sana', 'ahsante', 'shukran',
  ];
  if (gratitudeExpressions.includes(normalized)) {
    return {
      intent: 'gratitude',
      confidence: 0.95,
      confidenceLevel: 'high',
      needsClarification: false,
      isFollowUp: false,
      entities,
      matchedPatterns: ['gratitude-expression'],
      matchingMethod: 'exact-expression',
    };
  }
  const apologyExpressions = ['sorry', 'i am sorry', 'apologies', 'samahani', 'pole', 'sori', 'excuse me'];
  if (apologyExpressions.includes(normalized)) {
    return {
      intent: 'apology',
      confidence: 0.95,
      confidenceLevel: 'high',
      needsClarification: false,
      isFollowUp: false,
      entities,
      matchedPatterns: ['apology-expression'],
      matchingMethod: 'exact-expression',
    };
  }
  const greetingExpressions = [
    'niaje', 'niaje boss', 'mambo', 'mambo vipi', 'vipi',
    'sasa', 'freshi', 'poa', 'oya', 'oya vipi', 'shikamoo',
    'sup', 'yo', 'long time',
  ];
  if (greetingExpressions.includes(normalized)) {
    return {
      intent: 'greeting',
      confidence: 0.95,
      confidenceLevel: 'high',
      needsClarification: false,
      isFollowUp: false,
      entities,
      matchedPatterns: ['exact-greeting'],
      matchingMethod: 'exact-expression',
    };
  }
  const exactEverydayExpressions = {
    assistant_capabilities: [
      'what can you do', 'what can you help me with', 'how can you help',
      'what are your capabilities', 'unaweza kufanya nini',
      'unaweza kunisaidia aje', 'bro unaweza kunisaidia',
      'hii assistant ina nguvu gani',
    ],
    about_mudhihir: [
      'mudhihir ni nani', 'huyu mudhihir ni nani', 'nani huyo mudhihir',
      'naomba kumfahamu mudhihir', 'nieleze kuhusu mudhihir',
      'naomba historia yake', 'nipe utambulisho wake', 'nataka kumjua zaidi',
    ],
    professional_overview: [
      'what does mudhihir do', 'what does he do', 'what is his professional focus',
      'mudhihir anafanya nini', 'anafanya kazi gani', 'shughuli zake ni zipi',
    ],
    education_background: [
      'what are you studying', 'where do you study', 'which university do you attend',
      'what course are you taking', 'are you a university student', 'unasoma',
      'unasoma chuo gani', 'elimu yako ikoje',
    ],
    education: [
      'tell me about mudhihirs education',
      'what is mudhihirs educational background',
      'mudhihir alisoma wapi',
      'what did mudhihir study',
    ],
    skills_technology: [
      'what programming languages do you know', 'what technologies do you use',
      'what is your tech stack', 'what are your technical skills',
      'unajua programming', 'una skills gani', 'ujuzi wako ni upi',
    ],
    project_portfolio_overview: [
      'what is your portfolio about', 'tell me about your projects',
      'what projects have you built', 'can i see your work',
      'una project gani', 'portfolio yako inahusu nini',
    ],
    location_information: [
      'where are you based', 'where do you live', 'where is mudhihir based',
      'which city is he in', 'unaishi wapi',
      'naweza kumpata wapi',
    ],
    contact_information: [
      'how can i contact you', 'how can i reach mudhihir',
      'how can i contact mudhihir', 'do you have an email address',
      'can i get his contact details', 'nawezaje kuwasiliana',
      'nawezaje kuwasiliana na mudhihir',
    ],
    availability_opportunities: [
      'are you available for work', 'are you open to opportunities',
      'are you looking for an internship', 'can we collaborate',
      'can i work with you', 'unatafuta internship', 'una nafasi ya kushirikiana',
    ],
    advice_request: [
      'what do you think', 'what is your opinion', 'what do you suggest',
      'what should i do', 'give me some advice', 'unanishauri nini',
      'nifanye nini', 'ungependekeza nini',
    ],
    greeting_reply: [
      'niko poa', 'niko fresh', 'nipo salama', 'naendelea vizuri',
      'hali ni nzuri', 'all good', 'i am fine', 'i am good',
      'doing well', 'not bad', 'i am okay', 'life is good',
      'poa hivyo', 'poa tu', 'sawa tu', 'niko fresh kabisa',
      'fresh kabisa', 'vitu vyote poa', 'niko shwari', 'niko fine',
    ],
    small_talk_wellbeing: [
      'how are things', 'how is life', 'how is your day',
      'how is everything', 'are you doing okay', 'whats new',
      'kuna jipya', 'kuna habari gani', 'mambo yanaendaje',
      'siku yako imekuwaje', 'inakuaje', 'inakuwaje', 'vipi hapo',
      'vipi huku', 'mambo yakoje', 'kua aje', 'uko aje',
      'hali yako ikoje', 'maisha yanaendaje', 'niaje siku',
    ],
    availability_check: [
      'are you there', 'are you available', 'can we talk',
      'do you have a minute', 'can i ask you something',
      'upo', 'uko hapo', 'unaweza kuongea', 'una muda', 'nimekupata',
      'nimekupata sasa', 'uko online', 'una minute kidogo',
    ],
    request_assistance: [
      'i need help', 'i have a problem', 'can you help me',
      'please help me', 'i am stuck', 'i dont know what to do',
      'nina shida', 'nina tatizo', 'nahitaji msaada', 'naomba msaada',
      'nimekwama', 'sijui nifanye nini',
    ],
    farewell: [
      'goodbye', 'bye', 'kwa heri', 'tutaonana', 'tuonane baadaye',
      'baadaye', 'usiku mwema', 'good night', 'take care', 'gotta go',
    ],
    clarification_request: [
      'what do you mean', 'i dont understand', 'can you explain',
      'could you clarify', 'say that again', 'sijaelewa',
      'una maana gani', 'sielewi unachosema',
    ],
    agreement_disagreement: [
      'ndio', 'ndiyo kabisa', 'sawa', 'nakubaliana', 'uko sahihi',
      'ni kweli', 'exactly', 'i agree', 'correct', 'hapana',
      'sikubaliani', 'si kweli', 'not really', 'maybe', 'labda',
      'inawezekana', 'sina uhakika', 'i am not sure',
    ],
    language_and_repetition: [
      'jibu kwa kiswahili', 'tumia english', 'can you speak english',
      'ongea kiswahili', 'change to english', 'rudia kwa kiingereza',
      'make it simple', 'explain in swahili',
    ],
    conversation_continuation: [
      'halafu', 'kisha', 'endelea', 'tuendelee', 'niambie zaidi',
      'nini kingine', 'kuna zaidi', 'okay go on', 'tell me more',
      'what else', 'and then', 'continue', 'go ahead', 'im listening',
    ],
    follow_up_question: [
      'why', 'why is that', 'how come', 'how does that work',
      'can you give an example', 'kwa nini', 'inakuwaje',
      'unaweza kutoa mfano',
    ],
    compliment_and_joking: [
      'good job', 'well done', 'you are smart', 'that is impressive',
      'nice one', 'you are funny', 'haha', 'hahaha', 'lol',
      'unatania', 'are you joking', 'just kidding',
    ],
    emotional_expression: [
      'i am happy', 'i am tired', 'i am upset', 'i am confused',
      'i am frustrated', 'i am excited', 'i am stressed',
      'nimefurahi', 'nimechoka', 'nimekasirika', 'nimechanganyikiwa',
      'nimekata tamaa', 'nina stress',
    ],
    date_time_smalltalk: [
      'what time is it', 'whats todays date', 'what day is it today',
      'leo ni siku gani', 'tarehe ngapi leo', 'saa ngapi',
      'ni siku gani kesho',
    ],
    daily_life_smalltalk: [
      'what are you up to', 'any plans for today', 'how was your weekend',
      'whats happening today', 'busy today', 'maisha yakoje',
      'leo kuna nini', 'una mipango gani', 'una shughuli gani leo',
    ],
    preferences: [
      'what do you like', 'what is your favourite', 'what are your interests',
      'do you like music', 'what do you enjoy doing', 'what is your hobby',
      'unapenda nini', 'unapendelea nini', 'una hobby gani',
    ],
    definition_request: [
      'what does this mean', 'define this term', 'what is a project',
      'what does this word mean', 'can you define it', 'meaning of portfolio',
      'what is backend development', 'neno hili lina maana gani',
      'backend ni nini', 'maana ya project ni nini',
    ],
    assistant_learning_limits: [
      'can you learn new things', 'do you remember our conversation',
      'can you remember me', 'do you improve over time',
      'can i teach you something', 'can you update your knowledge',
      'unaweza kujifunza', 'unakumbuka mazungumzo yetu',
    ],
    understanding_check: [
      'do you understand', 'did you get that', 'are you following',
      'am i making sense', 'you get me', 'umenielewa',
      'unaelewa ninachosema', 'umenipata',
    ],
    response_style_request: [
      'give me a short answer', 'explain in detail', 'be brief',
      'keep it simple', 'give me more details', 'explain step by step',
      'just the answer', 'kwa kifupi', 'eleza kwa ufupi',
      'nipe maelezo zaidi', 'eleza kwa undani', 'jibu moja kwa moja',
    ],
    example_request: [
      'give me an example', 'show me an example', 'can you demonstrate',
      'give me a real life example', 'show a practical example',
      'nipe mfano', 'toa mfano', 'mfano mmoja', 'naomba mfano halisi',
    ],
    how_to_request: [
      'how do i do that', 'how can i start', 'what are the steps',
      'walk me through it', 'guide me step by step', 'how can i get started',
      'nafanyaje', 'nianzie wapi', 'hatua zake ni zipi',
      'nawezaje kufanya hivyo', 'nielekeze hatua kwa hatua',
    ],
    answer_challenge: [
      'are you sure', 'is that correct', 'how do you know', 'whats your source',
      'can you verify that', 'i dont think thats right',
      'that doesnt sound correct', 'una uhakika', 'hiyo ni kweli',
      'umeipata wapi hiyo taarifa', 'una ushahidi',
    ],
  };

  for (const [intentId, expressions] of Object.entries(exactEverydayExpressions)) {
    if (expressions.includes(normalized)) {
      return {
        intent: intentId,
        confidence: 0.95,
        confidenceLevel: 'high',
        needsClarification: false,
        isFollowUp: false,
        entities,
        matchedPatterns: [`exact-${intentId}`],
        matchingMethod: 'exact-expression',
      };
    }
  }
  if (
    /^(who is he|who is him|who is this person|yeye ni nani|huyu ni nani)\s*$/.test(normalized)
  ) {
    if (context.entities?.includes('mudhihir') || context.previousIntent) {
      return {
        intent: 'person_identity',
        confidence: 0.92,
        confidenceLevel: 'high',
        needsClarification: false,
        isFollowUp: true,
        entities: ['mudhihir'],
        matchedPatterns: ['person-pronoun'],
        matchingMethod: 'context-pronoun',
      };
    }
  }

  const cachedIntents = getIntentCache(intents);
  const ranked = intents
    .map((intent, index) => ({
      intent: intent.id,
      confidence: scoreIntent(message, intent, cachedIntents[index]),
    }))
    .sort((left, right) => right.confidence - left.confidence);
  const followUpMatch = ranked.find((match) => match.intent === 'follow_up');
  const previousIntent = context.previousIntent;

  if (
    followUpMatch
    && evaluateConfidence(followUpMatch.confidence, confidenceRules.confidence) === 'high'
  ) {
    if (previousIntent && previousIntent !== 'unknown' && previousIntent !== 'follow_up') {
      return {
        intent: previousIntent,
        confidence: followUpMatch.confidence,
        confidenceLevel: 'high',
        needsClarification: false,
        isFollowUp: true,
        entities,
        matchingMethod: 'context-follow-up',
        matchedPatterns: ['follow_up'],
      };
    }

    return {
      intent: 'follow_up',
      confidence: followUpMatch.confidence,
      confidenceLevel: 'high',
      needsClarification: false,
      isFollowUp: true,
      entities,
      matchingMethod: 'context-follow-up',
      matchedPatterns: ['follow_up'],
    };
  }

  const bestMatch = ranked.find((match) => match.intent !== 'follow_up');
  if (!bestMatch) {
    return {
      intent: 'unknown',
      confidence: 0,
      confidenceLevel: 'low',
      needsClarification: false,
      isFollowUp: false,
      entities,
      matchingMethod: 'none',
    };
  }

  const confidenceLevel = evaluateConfidence(bestMatch.confidence, confidenceRules.confidence);
  if (confidenceLevel === 'low') {
    return {
      intent: 'unknown',
      confidence: bestMatch.confidence,
      confidenceLevel,
      needsClarification: false,
      isFollowUp: false,
      entities,
      matchingMethod: 'low-confidence',
      matchedPatterns: [bestMatch.intent],
    };
  }

  const ambiguous = ranked[1]
    && ranked[1].intent !== 'follow_up'
    && ranked[1].confidence >= confidenceRules.confidence.medium
    && bestMatch.confidence - ranked[1].confidence < 0.12;

  const bestIntent = intents.find((intent) => intent.id === bestMatch.intent);
  const normalizedMessage = ` ${normalized} `;
  const exactBestPhrase = bestIntent?.phrases?.some((phrase) => {
    const normalizedPhrase = normalizeMessage(phrase);
    return normalizedMessage.includes(` ${normalizedPhrase} `);
  }) ?? false;

  if (ambiguous && !exactBestPhrase) {
    return {
      intent: 'ambiguous',
      confidence: bestMatch.confidence,
      confidenceLevel: 'medium',
      needsClarification: true,
      isFollowUp: false,
      entities,
      matchedPatterns: [bestMatch.intent, ranked[1].intent],
      matchingMethod: 'weighted-ambiguity',
    };
  }

  return {
    intent: bestMatch.intent,
    confidence: bestMatch.confidence,
    confidenceLevel,
    needsClarification: confidenceLevel === 'medium',
    isFollowUp: false,
    entities,
    matchedPatterns: [bestMatch.intent],
    matchingMethod: bestMatch.confidence >= confidenceRules.confidence.high
      ? 'weighted-phrase'
      : 'context-or-keyword',
  };
}
