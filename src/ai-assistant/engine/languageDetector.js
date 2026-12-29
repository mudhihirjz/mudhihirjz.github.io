import { tokenizeMessage } from './messageNormalizer.js';

export function detectLanguage(message, rules, previousLanguage = rules.default) {
  const tokens = new Set(tokenizeMessage(message));
  const scores = {
    en: rules.en.filter((word) => tokens.has(word)).length,
    sw: rules.sw.filter((word) => tokens.has(word)).length,
  };
  const isMixed = scores.en > 0 && scores.sw > 0;

  let language;
  if (scores.en === 0 && scores.sw === 0) {
    language = rules[previousLanguage] ? previousLanguage : rules.default;
  } else if (scores.en === scores.sw) {
    language = rules[previousLanguage] ? previousLanguage : rules.default;
  } else {
    language = scores.en > scores.sw ? 'en' : 'sw';
  }

  return { language, isMixed, scores };
}
