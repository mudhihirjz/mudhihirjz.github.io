import { normalizeMessage } from './messageNormalizer.js';

const personAliases = new Map([
  ['mudhihir', 'mudhihir'],
  ['mudhihir jz', 'mudhihir'],
  ['he', 'mudhihir'],
  ['him', 'mudhihir'],
  ['his', 'mudhihir'],
  ['yeye', 'mudhihir'],
  ['huyu', 'mudhihir'],
  ['huyo', 'mudhihir'],
]);

export function recognizeEntities(message) {
  const normalized = normalizeMessage(message);
  const entities = [];

  for (const [alias, entity] of personAliases) {
    if (` ${normalized} `.includes(` ${alias} `)) {
      if (!entities.includes(entity)) entities.push(entity);
    }
  }

  return entities;
}

