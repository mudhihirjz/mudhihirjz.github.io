import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPaperPlane } from '@fortawesome/free-solid-svg-icons';

function ChatInput({ value, onChange, onSubmit, maxLength, disabled }) {
  return (
    <form className="chat-compose" onSubmit={onSubmit}>
      <input
        autoFocus
        value={value}
        onChange={(event) => onChange(event.target.value)}
        maxLength={maxLength}
        placeholder="Type a message..."
        aria-label="Chat message"
        disabled={disabled}
      />
      <button type="submit" aria-label="Send message" disabled={disabled || !value.trim()}>
        <FontAwesomeIcon icon={faPaperPlane} />
      </button>
    </form>
  );
}

export default ChatInput;
