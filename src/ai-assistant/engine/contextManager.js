export function getConversationContext(messages, maxMessages) {
  const recentMessages = messages.slice(-maxMessages);
  const lastAssistantMessage = [...recentMessages]
    .reverse()
    .find((message) => message.role === 'assistant');
  const lastUserMessage = [...recentMessages]
    .reverse()
    .find((message) => message.role === 'user');

  const previousTopic = recentMessages
    .slice()
    .reverse()
    .find((message) => message.topic)?.topic
    ?? recentMessages
      .slice()
      .reverse()
      .find((message) => message.role === 'assistant')
      ?.intent
    ?? null;
  const pendingClarification = recentMessages
    .slice()
    .reverse()
    .find((message) => message.pendingClarification)?.pendingClarification
    ?? null;

  const entities = [...new Set(recentMessages
    .flatMap((message) => message.entities ?? []))];

  return {
    language: lastUserMessage?.language ?? null,
    previousIntent: lastAssistantMessage?.intent ?? lastUserMessage?.intent ?? null,
    previousTopic,
    pendingClarification,
    entities,
    recentMessages,
  };
}
