import AssistantAvatar from './AssistantAvatar.jsx';

function MessageBubble({ message }) {
  return (
    <div
      className={`chat-message chat-message--${message.role}`}
      lang={message.language === 'sw' ? 'sw' : 'en'}
    >
      {message.role === 'assistant' && <AssistantAvatar className="chat-message-avatar" />}
      <div className="chat-message-content">{message.content}</div>
    </div>
  );
}

export default MessageBubble;
