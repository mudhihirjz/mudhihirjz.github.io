function MessageBubble({ message }) {
  return (
    <div
      className={`chat-message chat-message--${message.role}`}
      lang={message.language === 'sw' ? 'sw' : 'en'}
    >
      {message.content}
    </div>
  );
}

export default MessageBubble;
