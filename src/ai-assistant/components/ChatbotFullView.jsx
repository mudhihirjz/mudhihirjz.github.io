import { useEffect, useRef, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowLeft, faRobot, faTrashCan } from '@fortawesome/free-solid-svg-icons';
import assistantConfig from '../config/assistant-config.json';
import storageConfig from '../config/storage-config.json';
import contacts from '../knowledge/contacts.json';
import education from '../knowledge/education.json';
import identity from '../knowledge/identity.json';
import interests from '../knowledge/interests.json';
import location from '../knowledge/location.json';
import personalProfile from '../knowledge/personal-profile.json';
import projects from '../knowledge/projects.json';
import skills from '../knowledge/skills.json';
import fallbackRules from '../training/fallback-rules.json';
import intents from '../training/intents.json';
import languageRules from '../training/language-rules.json';
import responsePatterns from '../training/response-patterns.json';
import { getConversationContext } from '../engine/contextManager.js';
import { detectLanguage } from '../engine/languageDetector.js';
import { recognizeIntent } from '../engine/intentRecognizer.js';
import { recognizeEntities } from '../engine/entityRecognizer.js';
import { generateResponse } from '../engine/responseEngine.js';
import AssistantAvatar from './AssistantAvatar.jsx';
import {
  clearConversation,
  loadConversation,
  saveConversation,
} from '../storage/conversationStorage.js';
import ChatInput from './ChatInput.jsx';
import MessageBubble from './MessageBubble.jsx';

function isStorageException(error) {
  return error instanceof DOMException
    && ['QuotaExceededError', 'SecurityError'].includes(error.name);
}

function ChatbotFullView({ onClose }) {
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState([]);
  const [historyReady, setHistoryReady] = useState(false);
  const [storageIssue, setStorageIssue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isStreaming, setIsStreaming] = useState(false);
  const chatRef = useRef(null);
  const conversationRef = useRef(null);
  const typingTimerRef = useRef(null);

  useEffect(() => {
    try {
      const result = loadConversation(storageConfig);
      setMessages(result.messages);
      if (result.issue) {
        console.warn(result.issue);
        setStorageIssue(result.issue);
      }
    } catch (error) {
      if (!isStorageException(error)) throw error;
      console.error('Could not read the saved chat history.', error);
      setStorageIssue('Browser storage is unavailable. This conversation will not be saved.');
    } finally {
      setHistoryReady(true);
    }
  }, []);

  useEffect(() => {
    if (!historyReady || storageIssue || isTyping || messages.length === 0) return;

    try {
      saveConversation(messages, storageConfig);
    } catch (error) {
      if (!isStorageException(error)) throw error;
      console.error('Could not save the chat history.', error);
      setStorageIssue('Browser storage is unavailable. This conversation will not be saved.');
    }
  }, [historyReady, isTyping, messages, storageIssue]);

  useEffect(() => () => {
    if (typingTimerRef.current !== null) {
      clearTimeout(typingTimerRef.current);
    }
  }, []);

  useEffect(() => {
    const chat = chatRef.current;
    const viewport = window.visualViewport;
    if (!chat || !viewport) return undefined;

    function syncToVisualViewport() {
      chat.style.setProperty('--chat-viewport-top', `${viewport.offsetTop}px`);
      chat.style.setProperty('--chat-viewport-height', `${viewport.height}px`);
    }

    syncToVisualViewport();
    viewport.addEventListener('resize', syncToVisualViewport);
    viewport.addEventListener('scroll', syncToVisualViewport);
    window.addEventListener('resize', syncToVisualViewport);

    return () => {
      viewport.removeEventListener('resize', syncToVisualViewport);
      viewport.removeEventListener('scroll', syncToVisualViewport);
      window.removeEventListener('resize', syncToVisualViewport);
    };
  }, []);

  useEffect(() => {
    if (conversationRef.current) {
      conversationRef.current.scrollTop = conversationRef.current.scrollHeight;
    }
  }, [messages]);

  function sendMessage(event) {
    event.preventDefault();
    const content = message.trim();
    if (!content || isTyping) return;

    const context = getConversationContext(messages, assistantConfig.maxContextMessages);
    const detectedLanguage = detectLanguage(
      content,
      languageRules,
      context.language ?? assistantConfig.defaultLanguage,
    );
    const recognition = recognizeIntent(content, intents, context, fallbackRules);
    const entities = recognizeEntities(content);
    const response = generateResponse({
      recognition,
      language: detectedLanguage.language,
      context,
      contacts,
      identity,
      education,
      patterns: responsePatterns,
      profile: personalProfile,
      projects,
      skills,
      interests,
      location,
      conversationCount: messages.filter((item) => item.role === 'assistant').length,
    });
    const timestamp = new Date().toISOString();
    const common = {
      language: detectedLanguage.language,
      intent: recognition.intent,
      confidenceLevel: recognition.confidenceLevel,
      entities,
      matchingMethod: recognition.matchingMethod,
      topic: recognition.intent,
    };
    const userMessage = { ...common, id: crypto.randomUUID(), role: 'user', content, timestamp };
    const assistantMessage = {
      ...common,
      id: crypto.randomUUID(),
      role: 'assistant',
      content: response,
      timestamp,
    };
    const messagesBeforeResponse = [...messages, userMessage];
    const responseCharacters = Array.from(response);
    let characterIndex = 0;

    function typeNextCharacter() {
      const content = responseCharacters.slice(0, characterIndex + 1).join('');
      const isComplete = characterIndex === responseCharacters.length - 1;
      const nextAssistantMessage = {
        ...assistantMessage,
        content,
        isStreaming: !isComplete,
      };

      setMessages(
        [...messagesBeforeResponse, nextAssistantMessage].slice(-storageConfig.maxMessages),
      );
      characterIndex += 1;

      if (isComplete) {
        setIsTyping(false);
        setIsStreaming(false);
        typingTimerRef.current = null;
        return;
      }

      const currentCharacter = responseCharacters[characterIndex - 1];
      const characterDelay = /[.!?,]/u.test(currentCharacter) ? 90 : 18;
      typingTimerRef.current = setTimeout(typeNextCharacter, characterDelay);
    }

    setMessages(messagesBeforeResponse.slice(-storageConfig.maxMessages));
    setIsTyping(true);
    typingTimerRef.current = setTimeout(() => {
      setIsStreaming(true);
      typeNextCharacter();
    }, 450);
    setMessage('');
  }

  function clearHistory() {
    try {
      clearConversation(storageConfig);
      if (typingTimerRef.current !== null) {
        clearTimeout(typingTimerRef.current);
        typingTimerRef.current = null;
      }
      setMessages([]);
      setIsTyping(false);
      setIsStreaming(false);
      setStorageIssue('');
    } catch (error) {
      if (!isStorageException(error)) throw error;
      console.error('Could not clear the saved chat history.', error);
      setStorageIssue('Could not clear chat history from this browser.');
    }
  }

  return (
    <section
      className="chat-fullview"
      role="dialog"
      aria-modal="true"
      aria-label="AI chat"
      ref={chatRef}
    >
      <header className="chat-header">
        <button
          type="button"
          onClick={onClose}
          aria-label="Back to portfolio"
          disabled={isTyping}
        >
          <FontAwesomeIcon icon={faArrowLeft} />
        </button>
        <div className="chat-assistant">
          <AssistantAvatar className="chat-assistant-avatar" />
          <div>
            <strong>{identity.assistant.name}</strong>
            <small>Portfolio assistant</small>
          </div>
        </div>
        <button
          className="chat-clear"
          type="button"
          onClick={clearHistory}
          aria-label="Clear conversation history"
          title="Clear conversation history"
        >
          <FontAwesomeIcon icon={faTrashCan} />
        </button>
      </header>
      <div className="chat-conversation" aria-live="polite" ref={conversationRef}>
        {storageIssue && <p className="chat-storage-notice" role="status">{storageIssue}</p>}
        {!historyReady ? (
          <p className="chat-loading">Loading saved conversation...</p>
        ) : messages.length === 0 ? (
          <div className="chat-empty">
            <AssistantAvatar className="chat-empty-avatar" />
            <h2>Hello, I'm {identity.assistant.name}</h2>
            <p>
              {identity.assistant.transparency}
              {' '}
              I answer using verified information included with this portfolio.
            </p>
          </div>
        ) : (
          messages.map((item) => <MessageBubble key={item.id} message={item} />)
        )}
        {historyReady && isTyping && !isStreaming && (
          <div
            className="chat-message chat-message--assistant chat-message--typing"
            role="status"
            aria-label={`${identity.assistant.name} is typing`}
          >
            <AssistantAvatar className="chat-message-avatar" />
            <div className="chat-message-content">
              <span className="chat-typing-dots" aria-hidden="true">
                <span />
                <span />
                <span />
              </span>
            </div>
          </div>
        )}
      </div>
      <ChatInput
        value={message}
        onChange={setMessage}
        onSubmit={sendMessage}
        maxLength={assistantConfig.maxMessageLength}
        disabled={!historyReady}
        isTyping={isTyping}
      />
    </section>
  );
}

export default ChatbotFullView;
