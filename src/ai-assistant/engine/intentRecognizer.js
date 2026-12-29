import { evaluateConfidence } from './confidenceEvaluator.js';
import { normalizeMessage, tokenizeMessage } from './messageNormalizer.js';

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

    const score = phraseLength === 1 ? 0.76 : 0.58 + Math.min(phraseLength, 4) * 0.05;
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
    };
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
      };
    }

    return {
      intent: 'follow_up',
      confidence: followUpMatch.confidence,
      confidenceLevel: 'high',
      needsClarification: false,
      isFollowUp: true,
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
    };
  }

  return {
    intent: bestMatch.intent,
    confidence: bestMatch.confidence,
    confidenceLevel,
    needsClarification: confidenceLevel === 'medium',
    isFollowUp: false,
  };
}
