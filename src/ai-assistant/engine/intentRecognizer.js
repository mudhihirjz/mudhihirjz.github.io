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

function meaningfulTokens(message) {
  return tokenizeMessage(message).filter((token) => token.length > 2 && !stopWords.has(token));
}

function scoreIntent(message, intent) {
  const normalized = ` ${normalizeMessage(message)} `;
  const tokens = new Set(tokenizeMessage(message));
  const phrases = intent.phrases.map(normalizeMessage);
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

  const matchedKeywords = intent.keywords.filter((keyword) => {
    const normalizedKeyword = normalizeMessage(keyword);
    return normalizedKeyword.includes(' ')
      ? normalized.includes(` ${normalizedKeyword} `)
      : tokens.has(normalizedKeyword);
  });
  const keywordScore = Math.min(0.3, matchedKeywords.length * 0.08);

  const inputTokens = new Set(meaningfulTokens(message));
  let exampleScore = 0;
  for (const example of intent.examples) {
    const exampleTokens = new Set(meaningfulTokens(example));
    const overlap = [...exampleTokens].filter((token) => inputTokens.has(token)).length;
    if (overlap < 2 || exampleTokens.size === 0) continue;

    const coverage = overlap / exampleTokens.size;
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

  const ranked = intents
    .map((intent) => ({ intent: intent.id, confidence: scoreIntent(message, intent) }))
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
