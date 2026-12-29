import identity from '../knowledge/identity.json';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faComments, faXmark } from '@fortawesome/free-solid-svg-icons';

function GreetingPopup({ onClose, onOpen }) {
  return (
    <aside className="chat-greeting" role="dialog" aria-label={`${identity.assistant.name} greeting`}>
      <div className="greeting-card">
        <button className="greeting-close" type="button" onClick={onClose} aria-label="Close greeting">
          <FontAwesomeIcon icon={faXmark} />
        </button>
        <h2>Hello! <span aria-hidden="true">👋</span></h2>
        <p>
          I'm {identity.assistant.name}, representing Mudhihir JZ, not Mudhihir himself.
          <br />
          How can I help you today?
        </p>
        <button className="greeting-action" type="button" onClick={onOpen}>
          <FontAwesomeIcon icon={faComments} />
          Chat with me
        </button>
      </div>
    </aside>
  );
}

export default GreetingPopup;
