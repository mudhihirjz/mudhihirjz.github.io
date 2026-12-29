function isMessage(value) {
  return value
    && typeof value.id === 'string'
    && (value.role === 'user' || value.role === 'assistant')
    && typeof value.content === 'string'
    && typeof value.timestamp === 'string'
    && typeof value.language === 'string'
    && typeof value.intent === 'string';
}

export function loadConversation(config, storage = globalThis.localStorage) {
  const serialized = storage.getItem(config.key);
  if (serialized === null) return { messages: [], issue: null };

  let record;
  try {
    record = JSON.parse(serialized);
  } catch (error) {
    if (error instanceof SyntaxError) {
      return {
        messages: [],
        issue: 'Saved history is unreadable; new messages will not be saved until you clear it.',
      };
    }
    throw error;
  }

  if (
    record?.version !== config.version
    || !Array.isArray(record.messages)
    || !record.messages.every(isMessage)
  ) {
    return {
      messages: [],
      issue: 'Saved history has an unsupported format; clear it before starting a saved conversation.',
    };
  }

  return {
    messages: record.messages.slice(-config.maxMessages),
    issue: null,
  };
}

export function saveConversation(messages, config, storage = globalThis.localStorage) {
  const record = {
    version: config.version,
    messages: messages.slice(-config.maxMessages),
  };
  storage.setItem(config.key, JSON.stringify(record));
}

export function clearConversation(config, storage = globalThis.localStorage) {
  storage.removeItem(config.key);
}
