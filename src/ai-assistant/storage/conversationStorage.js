function createEmptyEnvelope(config) {
  return {
    schemaVersion: config.version,
    conversations: [],
    activeConversationId: null,
    lastUpdatedAt: new Date().toISOString(),
  };
}

function isMessage(value) {
  if (!value || typeof value.id !== 'string' || typeof value.timestamp !== 'string') return false;
  const sender = value.sender ?? (value.role === 'assistant' ? 'assistant' : value.role);
  if (!['user', 'assistant', 'system'].includes(sender)) return false;
  return typeof value.text === 'string' || typeof value.content === 'string';
}

function normalizeConversation(conversation) {
  if (!conversation || typeof conversation !== 'object' || typeof conversation.id !== 'string') return null;
  const now = new Date().toISOString();
  const messages = (Array.isArray(conversation.messages) ? conversation.messages : [])
    .filter(isMessage)
    .map((message) => ({
      id: message.id,
      sender: message.sender ?? (message.role === 'assistant' ? 'assistant' : 'user'),
      text: message.text ?? message.content,
      timestamp: message.timestamp,
      status: message.status === 'error' ? 'error' : 'sent',
      language: typeof message.language === 'string' ? message.language : 'en',
      intent: typeof message.intent === 'string' ? message.intent : null,
      entities: Array.isArray(message.entities) ? message.entities : [],
      topic: typeof message.topic === 'string' ? message.topic : null,
    }));
  return {
    id: conversation.id,
    title: typeof conversation.title === 'string' && conversation.title.trim()
      ? conversation.title
      : 'New Conversation',
    titleSource: conversation.titleSource === 'manual' ? 'manual' : 'automatic',
    createdAt: conversation.createdAt ?? now,
    updatedAt: conversation.updatedAt ?? now,
    messageCount: messages.length,
    userMessageCount: messages.filter((message) => message.sender === 'user').length,
    messages,
    context: conversation.context && typeof conversation.context === 'object'
      ? conversation.context
      : {
        currentLanguage: 'english',
        previousIntent: null,
        currentTopic: null,
        identifiedEntities: [],
        pendingClarification: null,
        recentIntentHistory: [],
        lastContextUpdateAt: now,
      },
    recommendation: {
      shownThresholds: Array.isArray(conversation.recommendation?.shownThresholds)
        ? conversation.recommendation.shownThresholds
        : [],
      dismissedThresholds: Array.isArray(conversation.recommendation?.dismissedThresholds)
        ? conversation.recommendation.dismissedThresholds
        : [],
      lastShownAt: conversation.recommendation?.lastShownAt ?? null,
    },
  };
}

export function saveChatEnvelope(envelope, config, storage = globalThis.localStorage) {
  const next = {
    schemaVersion: config.version,
    conversations: envelope.conversations,
    activeConversationId: envelope.activeConversationId,
    lastUpdatedAt: new Date().toISOString(),
  };
  storage.setItem(config.key, JSON.stringify(next));
  return next;
}

export function loadChatEnvelope(config, storage = globalThis.localStorage) {
  const serialized = storage.getItem(config.key);
  if (serialized === null) {
    const legacy = storage.getItem(config.legacyKey);
    if (legacy !== null) {
      let record;
      try {
        record = JSON.parse(legacy);
      } catch (error) {
        if (!(error instanceof SyntaxError)) throw error;
        return {
          envelope: createEmptyEnvelope(config),
          issue: 'Saved history is unreadable; new messages will not be saved until you clear it.',
          migrated: false,
        };
      }

      if (Array.isArray(record?.messages)) {
        const now = new Date().toISOString();
        const migrated = normalizeConversation({
          id: `chat_${crypto.randomUUID()}`,
          title: 'Previous Conversation',
          titleSource: 'automatic',
          createdAt: now,
          updatedAt: now,
          messages: record.messages,
          context: {},
          recommendation: {},
        });
        const envelope = createEmptyEnvelope(config);
        envelope.conversations = [migrated];
        envelope.activeConversationId = migrated.id;
        try {
          saveChatEnvelope(envelope, config, storage);
        } catch (error) {
          if (!(error instanceof DOMException)
            || !['QuotaExceededError', 'SecurityError'].includes(error.name)) {
            throw error;
          }
          return {
            envelope,
            issue: 'Could not save migrated chat history. This conversation is available only until the page closes.',
            migrated: true,
          };
        }
        try {
          storage.removeItem(config.legacyKey);
        } catch (error) {
          if (!(error instanceof DOMException)
            || !['QuotaExceededError', 'SecurityError'].includes(error.name)) {
            throw error;
          }
          return {
            envelope,
            issue: 'Migrated chat history was saved, but the old history copy could not be removed.',
            migrated: true,
          };
        }
        return { envelope, issue: null, migrated: true };
      }
      return {
        envelope: createEmptyEnvelope(config),
        issue: 'Saved chat history has an unsupported format; new messages will not be saved until you clear it.',
        migrated: false,
      };
    }
    return { envelope: createEmptyEnvelope(config), issue: null, migrated: false };
  }

  let record;
  try {
    record = JSON.parse(serialized);
  } catch (error) {
    if (error instanceof SyntaxError) {
      return {
        envelope: createEmptyEnvelope(config),
        issue: 'Saved history is unreadable; new messages will not be saved until you clear it.',
        migrated: false,
      };
    }
    throw error;
  }

  if (record?.schemaVersion !== config.version || !Array.isArray(record.conversations)) {
    return {
      envelope: createEmptyEnvelope(config),
      issue: 'Saved chat history has an unsupported format.',
      migrated: false,
    };
  }

  const conversations = record.conversations.map(normalizeConversation).filter(Boolean);
  const activeConversationId = conversations.some((chat) => chat.id === record.activeConversationId)
    ? record.activeConversationId
    : conversations[0]?.id ?? null;

  return {
    envelope: {
      schemaVersion: config.version,
      conversations,
      activeConversationId,
      lastUpdatedAt: record.lastUpdatedAt ?? new Date().toISOString(),
    },
    issue: null,
    migrated: false,
  };
}

export function clearChatEnvelope(config, storage = globalThis.localStorage) {
  storage.removeItem(config.key);
  storage.removeItem(config.legacyKey);
}

export function searchConversations(envelope, query) {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return envelope.conversations;
  return envelope.conversations.filter((conversation) => (
    conversation.title.toLowerCase().includes(normalized)
    || conversation.messages.some((message) => (
      message.text.toLowerCase().includes(normalized)
    ))
  ));
}

export function loadConversation(config, storage = globalThis.localStorage) {
  const result = loadChatEnvelope(config, storage);
  if (result.issue) return { messages: [], issue: result.issue };
  const active = result.envelope.conversations.find(
    (chat) => chat.id === result.envelope.activeConversationId,
  );
  return {
    messages: (active?.messages ?? []).map((message) => ({
      id: message.id,
      role: message.sender === 'assistant' ? 'assistant' : 'user',
      content: message.text,
      timestamp: message.timestamp,
      status: message.status,
      language: message.language,
      intent: message.intent,
      entities: message.entities,
      topic: message.topic,
    })),
    issue: null,
  };
}

export function saveConversation(messages, config, storage = globalThis.localStorage) {
  const result = loadChatEnvelope(config, storage);
  let envelope = result.envelope;
  if (result.issue) throw new Error(result.issue);
  let active = envelope.conversations.find((chat) => chat.id === envelope.activeConversationId);
  if (!active) {
    const now = new Date().toISOString();
    active = {
      id: `chat_${crypto.randomUUID()}`,
      title: 'New Conversation',
      titleSource: 'automatic',
      createdAt: now,
      updatedAt: now,
      messageCount: 0,
      userMessageCount: 0,
      messages: [],
      context: {},
      recommendation: { shownThresholds: [], dismissedThresholds: [], lastShownAt: null },
    };
    envelope.conversations = [active];
    envelope.activeConversationId = active.id;
  }
  active.messages = messages.slice(-config.maxMessages).map((message) => ({
    id: message.id,
    sender: message.role === 'assistant' ? 'assistant' : 'user',
    text: message.content,
    timestamp: message.timestamp,
    status: message.status === 'error' ? 'error' : 'sent',
    language: message.language,
    intent: message.intent,
    entities: message.entities ?? [],
    topic: message.topic,
  }));
  active.messageCount = active.messages.length;
  active.userMessageCount = active.messages.filter((message) => message.sender === 'user').length;
  active.updatedAt = new Date().toISOString();
  saveChatEnvelope(envelope, config, storage);
}

export function clearConversation(config, storage = globalThis.localStorage) {
  clearChatEnvelope(config, storage);
}
