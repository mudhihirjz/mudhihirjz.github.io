import robotMascot from '../../assets/chatbot-mascot.png';

function ChatbotLauncher({ onOpen }) {
  return (
    <button className="chatbot-mascot-button" type="button" onClick={onOpen} aria-label="Open AI chat">
      <img src={robotMascot} alt="" />
    </button>
  );
}

export default ChatbotLauncher;
