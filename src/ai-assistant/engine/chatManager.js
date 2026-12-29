import chatConfig from '../config/chat-config.json' with { type: 'json' };

export function createFreshContext(language = 'english') {
  return {
    currentLanguage: language,
    previousIntent: null,
    currentTopic: null,
    identifiedEntities: [],
    pendingClarification: null,
    recentIntentHistory: [],
    lastContextUpdateAt: new Date().toISOString(),
  };
}

export function generateConversationId() {
  return `chat_${crypto.randomUUID()}`;
}

export function generateMessageId() {
  return `msg_${crypto.randomUUID()}`;
}

export function generateAutomaticTitle(firstMessage) {
  const text = typeof firstMessage === 'string' ? firstMessage.trim() : '';
  if (!text) return 'New Conversation';
  const keepQuestionMark = /^who is\b/i.test(text);
  const patterns = [
    /^tell me about (.+)$/i,
    /^what is (.+)$/i,
    /^i want to learn (.+)$/i,
    /^i want to (.+)$/i,
  ];
  let candidate = text;
  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match) {
      candidate = match[1];
      break;
    }
  }
  candidate = candidate
    .replace(/[?!.,]+$/g, (punctuation) => (
      keepQuestionMark && punctuation.includes('?') ? '?' : ''
    ))
    .replace(/\s+/g, ' ')
    .trim();
  const maxLength = chatConfig.chat.maxTitleLength;
  if (candidate.length > maxLength) {
    return `${candidate.slice(0, maxLength - 1).trim()}…`;
  }
  return candidate || 'New Conversation';
}

export function createConversation(language = 'english') {
  const now = new Date().toISOString();
  return {
    id: generateConversationId(),
    title: 'New Conversation',
    titleSource: 'automatic',
    createdAt: now,
    updatedAt: now,
    messageCount: 0,
    userMessageCount: 0,
    messages: [],
    context: createFreshContext(language),
    recommendation: {
      shownThresholds: [],
      dismissedThresholds: [],
      lastShownAt: null,
    },
  };
}

export function updateConversationContext(conversation, recognition, language, entities = []) {
  const now = new Date().toISOString();
  const history = [
    ...(conversation.context?.recentIntentHistory ?? []),
    recognition.intent,
  ].slice(-12);
  const identifiedEntities = [
    ...(conversation.context?.identifiedEntities ?? []),
  ];
  for (const entity of entities) {
    if (!identifiedEntities.includes(entity)) identifiedEntities.push(entity);
  }

  return {
    currentLanguage: language === 'sw' ? 'kiswahili' : 'english',
    previousIntent: recognition.intent,
    currentTopic: recognition.topic ?? recognition.intent,
    identifiedEntities,
    pendingClarification: recognition.needsClarification
      ? recognition.intent
      : null,
    recentIntentHistory: history,
    lastContextUpdateAt: now,
  };
}

export function addMessage(conversation, sender, text, options = {}) {
  const timestamp = options.timestamp ?? new Date().toISOString();
  const message = {
    id: generateMessageId(),
    sender,
    text,
    timestamp,
    status: options.status ?? 'sent',
    language: options.language,
    intent: options.intent,
    entities: options.entities ?? [],
    topic: options.topic,
  };
  conversation.messages.push(message);
  conversation.messageCount = conversation.messages.length;
  if (sender === 'user') {
    conversation.userMessageCount += 1;
  }
  conversation.updatedAt = timestamp;
  return message;
}

export function getRecommendationThreshold(conversation) {
  if (!chatConfig.recommendations.enabled) return null;
  for (const threshold of chatConfig.recommendations.thresholds) {
    if (
      conversation.userMessageCount >= threshold
      && !conversation.recommendation.shownThresholds.includes(threshold)
      && !conversation.recommendation.dismissedThresholds.includes(threshold)
    ) {
      return threshold;
    }
  }
  return null;
}
