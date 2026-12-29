export function normalizeMessage(message) {
  if (typeof message !== 'string') {
    throw new TypeError('Chat messages must be strings.');
  }

  return message
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .replace(/[’']/g, '')
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function tokenizeMessage(message) {
  return normalizeMessage(message).split(' ').filter(Boolean);
}
