export function getConversationContext(messages, maxMessages) {
  const recentMessages = messages.slice(-maxMessages);
  const lastAssistantMessage = [...recentMessages]
    .reverse()
    .find((message) => message.role === 'assistant');
  const lastUserMessage = [...recentMessages]
    .reverse()
    .find((message) => message.role === 'user');

  return {
    language: lastUserMessage?.language ?? null,
    previousIntent: lastAssistantMessage?.intent ?? lastUserMessage?.intent ?? null,
    recentMessages,
  };
}
