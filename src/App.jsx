import { useEffect, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faChartColumn,
  faCloud,
  faCode,
  faDatabase,
  faGamepad,
  faGlobe,
  faGraduationCap,
  faHeart,
  faLaptopCode,
  faLightbulb,
  faLeaf,
  faPeopleGroup,
} from '@fortawesome/free-solid-svg-icons';
import ChatbotFullView from './ai-assistant/components/ChatbotFullView.jsx';
import GreetingPopup from './ai-assistant/components/GreetingPopup.jsx';
import ChatbotLauncher from './ai-assistant/components/ChatbotLauncher.jsx';

const statements = [
  "Hello, I'm Mudhihir JZ.",
  'Backend Developer to Come.',
  'Learning. Building. Innovating.',
  'Turning Ideas Into Systems.',
];

const leftPills = [
  { label: 'Programming', icon: faCode },
  { label: 'Spring Boot', icon: faLeaf },
  { label: 'PostgreSQL', icon: faDatabase },
  { label: 'Cloud & APIs', icon: faCloud },
  { label: 'Data Science', icon: faChartColumn },
  { label: 'Learning', icon: faGraduationCap },
];

const rightPills = [
  { label: 'Innovation', icon: faLightbulb },
  { label: 'System Design', icon: faLaptopCode },
  { label: 'Community', icon: faPeopleGroup },
  { label: 'Charity', icon: faHeart },
  { label: 'Social Impact', icon: faGlobe },
  { label: 'Gaming', icon: faGamepad },
];

function HeroBanner() {
  const [text, setText] = useState('');
  const [statementIndex, setStatementIndex] = useState(0);
  const [phase, setPhase] = useState('typing');

  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const statement = statements[statementIndex];

    if (reducedMotion) {
      setText(statement);
      const nextTimer = window.setTimeout(() => {
        setStatementIndex((current) => (current + 1) % statements.length);
      }, 10000);
      return () => window.clearTimeout(nextTimer);
    }

    if (phase === 'typing') {
      if (text.length < statement.length) {
        const timer = window.setTimeout(() => setText(statement.slice(0, text.length + 1)), 65);
        return () => window.clearTimeout(timer);
      }

      const timer = window.setTimeout(() => setPhase('deleting'), 10000);
      return () => window.clearTimeout(timer);
    }

    if (text.length > 0) {
      const timer = window.setTimeout(() => setText(text.slice(0, -1)), 38);
      return () => window.clearTimeout(timer);
    }

    setPhase('typing');
    setStatementIndex((current) => (current + 1) % statements.length);
  }, [phase, statementIndex, text]);

  return (
    <header className="hero-banner" aria-label="Introduction">
      <div className="hero-copy">
        <h1 className="typewriter" aria-live="polite">
          {statementIndex === 0 && text.startsWith("Hello, I'm ") ? (
            <>
              {text.slice(0, "Hello, I'm ".length)}
              <span className="hero-name">{text.slice("Hello, I'm ".length)}</span>
            </>
          ) : text}
          <span className="typewriter-cursor" aria-hidden="true" />
        </h1>
        <p className="hero-subtitle">Backend Developer to Come...</p>
      </div>
    </header>
  );
}

function ActivityPills({ items, side }) {
  return (
    <div className={`activity-column activity-column--${side}`} aria-label={`${side} activities`}>
      {items.map((item) => (
        <div className="activity-pill" key={item.label}>
          <span className="activity-icon">
            <FontAwesomeIcon icon={item.icon} />
          </span>
          <span>{item.label}</span>
        </div>
      ))}
    </div>
  );
}

function IdentityContent() {
  return (
    <section className="identity-wrap" aria-label="Mudhihir JZ identity">
      <div className="identity-content">
        <div className="identity-inner">
          <div className="identity-logo" aria-label="MJz initials">
            <span>M</span>
            <span>Jz</span>
          </div>
          <h2>Mudhihir JZ</h2>
          <p>
            Backend Developer
            <br />
            to Come
          </p>
        </div>
      </div>
    </section>
  );
}

function App() {
  const [greetingVisible, setGreetingVisible] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setGreetingVisible(true), 900);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!greetingVisible) return undefined;

    const timer = window.setTimeout(() => setGreetingVisible(false), 5000);
    return () => window.clearTimeout(timer);
  }, [greetingVisible]);

  function closeGreeting() {
    setGreetingVisible(false);
  }

  function openChat() {
    setGreetingVisible(false);
    setChatOpen(true);
  }

  return (
    <main className="portfolio-page" aria-label="Mudhihir JZ portfolio">
      <div className="dashboard">
        <HeroBanner />

        <section className="identity-section" aria-label="Skills and interests">
          <ActivityPills items={leftPills} side="left" />
          <IdentityContent />
          <ActivityPills items={rightPills} side="right" />
        </section>

        <section className="personal-statement" aria-label="Personal statement">
          <FontAwesomeIcon icon={faGraduationCap} />
          <p>Learn <b>•</b> Build <b>•</b> Innovate <b>•</b> Create Impact</p>
        </section>

        <div className="chat-dock">
          {greetingVisible && <GreetingPopup onClose={closeGreeting} onOpen={openChat} />}
          <ChatbotLauncher onOpen={openChat} />
        </div>
      </div>

      {chatOpen && <ChatbotFullView onClose={() => setChatOpen(false)} />}
    </main>
  );
}

export default App;
