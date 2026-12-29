import robotProfile from '../../../Glossy Futuristic Robot Mascot Waving.png';

function AssistantAvatar({ className = '' }) {
  return (
    <img
      className={`assistant-avatar ${className}`}
      src={robotProfile}
      alt=""
      aria-hidden="true"
    />
  );
}

export default AssistantAvatar;
