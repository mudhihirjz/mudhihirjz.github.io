export function normalizeMessage(message) {
  if (typeof message !== 'string') {
    throw new TypeError('Chat messages must be strings.');
  }

  return message
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .replace(/\b(u're|you are)\b/g, 'you are')
    .replace(/\b(what's|whats)\b/g, 'what is')
    .replace(/\b(who's|whos)\b/g, 'who is')
    .replace(/\b(how's|hows)\b/g, 'how is')
    .replace(/\b(can't|cant)\b/g, 'cannot')
    .replace(/\b(wont)\b/g, 'will not')
    .replace(/\b(dont)\b/g, 'do not')
    .replace(/\b(asante|ahsante)\b/g, 'asante')
    .replace(/[’']/g, '')
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function tokenizeMessage(message) {
  return normalizeMessage(message).split(' ').filter(Boolean);
}
