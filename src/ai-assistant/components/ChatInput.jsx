import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPaperPlane, faSpinner } from '@fortawesome/free-solid-svg-icons';

function ChatInput({ value, onChange, onSubmit, maxLength, disabled, isTyping }) {
  return (
    <form className="chat-compose" onSubmit={onSubmit}>
      <input
        autoFocus
        value={value}
        onChange={(event) => onChange(event.target.value)}
        maxLength={maxLength}
        placeholder="Type a message..."
        aria-label="Chat message"
        disabled={disabled || isTyping}
      />
      <button
        type="submit"
        aria-label={isTyping ? 'Assistant is typing' : 'Send message'}
        disabled={disabled || isTyping || !value.trim()}
      >
        <FontAwesomeIcon icon={isTyping ? faSpinner : faPaperPlane} spin={isTyping} />
      </button>
    </form>
  );
}

export default ChatInput;
