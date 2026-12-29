import AssistantAvatar from './AssistantAvatar.jsx';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faUser } from '@fortawesome/free-solid-svg-icons';

function MessageBubble({ message }) {
  return (
    <div
      className={`chat-message chat-message--${message.role}`}
      lang={message.language === 'sw' ? 'sw' : 'en'}
      aria-live={message.isStreaming ? 'off' : undefined}
    >
      {message.role === 'assistant' ? (
        <>
          <AssistantAvatar className="chat-message-avatar" />
          <div className="chat-message-content">{message.content}</div>
        </>
      ) : (
        <>
          <div className="chat-message-content">{message.content}</div>
          <span className="chat-message-avatar chat-message-avatar--user" aria-hidden="true">
            <FontAwesomeIcon icon={faUser} />
          </span>
        </>
      )}
    </div>
  );
}

export default MessageBubble;
