import { useEffect, useRef, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faArrowLeft,
  faBars,
  faMagnifyingGlass,
  faPen,
  faPlus,
  faTrashCan,
  faXmark,
} from '@fortawesome/free-solid-svg-icons';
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
import conversationExamples from '../training/conversation-examples.json';
import { getConversationContext } from '../engine/contextManager.js';
import { detectLanguage } from '../engine/languageDetector.js';
import { mergeConversationExamples, recognizeIntent } from '../engine/intentRecognizer.js';
import { recognizeEntities } from '../engine/entityRecognizer.js';
import { generateResponse } from '../engine/responseEngine.js';
import {
  addMessage,
  createConversation,
  generateAutomaticTitle,
  getRecommendationThreshold,
  updateConversationContext,
} from '../engine/chatManager.js';
import {
  clearChatEnvelope,
  loadChatEnvelope,
  saveChatEnvelope,
  searchConversations,
} from '../storage/conversationStorage.js';
import AssistantAvatar from './AssistantAvatar.jsx';
import ChatInput from './ChatInput.jsx';
import MessageBubble from './MessageBubble.jsx';

const trainedIntents = mergeConversationExamples(intents, conversationExamples);

function isStorageException(error) {
  return error instanceof DOMException
    && ['QuotaExceededError', 'SecurityError'].includes(error.name);
}

function getDateGroup(updatedAt) {
  const now = new Date();
  const date = new Date(updatedAt);
  const startToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const diffDays = Math.round((startToday - startDate) / 86400000);
  if (diffDays <= 0) return 'Today';
  if (diffDays === 1) return 'Yesterday';
  if (diffDays <= 7) return 'Previous 7 Days';
  if (diffDays <= 30) return 'Previous 30 Days';
  return 'Older';
}

function formatActivityTime(timestamp) {
  const date = new Date(timestamp);
  const seconds = Math.max(0, Math.floor((Date.now() - date.getTime()) / 1000));
  if (seconds < 60) return 'Just now';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hr ago`;
  const diffDays = Math.floor(hours / 24);
  if (diffDays === 1) return 'Yesterday';
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

function formatMessageTime(timestamp) {
  return new Date(timestamp).toLocaleTimeString(undefined, {
    hour: 'numeric',
    minute: '2-digit',
  });
}

function ChatbotFullView({ onClose }) {
  const [envelope, setEnvelope] = useState(null);
  const [historyReady, setHistoryReady] = useState(false);
  const [storageIssue, setStorageIssue] = useState('');
  const [message, setMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isStreaming, setIsStreaming] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(window.matchMedia('(min-width: 681px)').matches);
  const [searchQuery, setSearchQuery] = useState('');
  const [renameChat, setRenameChat] = useState(null);
  const [renameValue, setRenameValue] = useState('');
  const [deleteChat, setDeleteChat] = useState(null);
  const [clearHistoryOpen, setClearHistoryOpen] = useState(false);
  const [recommendation, setRecommendation] = useState(null);
  const chatRef = useRef(null);
  const conversationRef = useRef(null);
  const typingTimerRef = useRef(null);

  useEffect(() => {
    try {
      const result = loadChatEnvelope(storageConfig);
      let nextEnvelope = result.envelope;
      if (nextEnvelope.conversations.length === 0 && !result.issue) {
        const chat = createConversation();
        nextEnvelope = {
          ...nextEnvelope,
          conversations: [chat],
          activeConversationId: chat.id,
        };
        saveChatEnvelope(nextEnvelope, storageConfig);
      } else if (!nextEnvelope.activeConversationId) {
        nextEnvelope = {
          ...nextEnvelope,
          activeConversationId: nextEnvelope.conversations[0].id,
        };
      }
      setEnvelope(nextEnvelope);
      if (result.issue) setStorageIssue(result.issue);
    } catch (error) {
      if (!isStorageException(error)) throw error;
      setStorageIssue('Browser storage is unavailable. Conversations will remain only in this session.');
      const chat = createConversation();
      setEnvelope({
        schemaVersion: storageConfig.version,
        conversations: [chat],
        activeConversationId: chat.id,
        lastUpdatedAt: new Date().toISOString(),
      });
    } finally {
      setHistoryReady(true);
    }
  }, []);

  useEffect(() => () => {
    if (typingTimerRef.current !== null) clearTimeout(typingTimerRef.current);
  }, []);

  useEffect(() => {
    const chat = chatRef.current;
    const viewport = window.visualViewport;
    if (!chat || !viewport) return undefined;
    let scrollFrame = 0;
    function sync() {
      chat.style.setProperty('--chat-viewport-top', `${viewport.offsetTop}px`);
      chat.style.setProperty('--chat-viewport-height', `${viewport.height}px`);
      window.cancelAnimationFrame(scrollFrame);
      scrollFrame = window.requestAnimationFrame(() => {
        if (conversationRef.current) {
          conversationRef.current.scrollTop = conversationRef.current.scrollHeight;
        }
      });
    }
    sync();
    viewport.addEventListener('resize', sync);
    viewport.addEventListener('scroll', sync);
    window.addEventListener('resize', sync);
    return () => {
      window.cancelAnimationFrame(scrollFrame);
      viewport.removeEventListener('resize', sync);
      viewport.removeEventListener('scroll', sync);
      window.removeEventListener('resize', sync);
    };
  }, []);

  useEffect(() => {
    if (conversationRef.current) {
      conversationRef.current.scrollTop = conversationRef.current.scrollHeight;
    }
  }, [envelope?.activeConversationId, envelope?.conversations, isTyping, isStreaming]);

  useEffect(() => {
    const desktopQuery = window.matchMedia('(min-width: 681px)');
    function syncSidebarForViewport(event) {
      setSidebarOpen(event.matches);
    }
    desktopQuery.addEventListener('change', syncSidebarForViewport);
    return () => desktopQuery.removeEventListener('change', syncSidebarForViewport);
  }, []);

  function persistEnvelope(nextEnvelope) {
    try {
      saveChatEnvelope(nextEnvelope, storageConfig);
      setEnvelope(nextEnvelope);
      setStorageIssue('');
      return true;
    } catch (error) {
      if (!isStorageException(error)) throw error;
      setStorageIssue('Could not save the latest chat update. This change may be available only until the page closes.');
      setEnvelope(nextEnvelope);
      return false;
    }
  }

  function createNewChat() {
    if (!envelope || isTyping) return;
    const chat = createConversation();
    const nextEnvelope = {
      ...envelope,
      conversations: [chat, ...envelope.conversations],
      activeConversationId: chat.id,
    };
    persistEnvelope(nextEnvelope);
    setRecommendation(null);
    setSearchQuery('');
    if (window.matchMedia('(max-width: 680px)').matches) setSidebarOpen(false);
  }

  function openChat(chatId) {
    if (!envelope || isTyping) return;
    persistEnvelope({ ...envelope, activeConversationId: chatId });
    setRecommendation(null);
    if (window.matchMedia('(max-width: 680px)').matches) setSidebarOpen(false);
  }

  function sendMessage(event) {
    event.preventDefault();
    const content = message.trim();
    if (!content || isTyping || !envelope) return;

    let activeChat = envelope.conversations.find((chat) => chat.id === envelope.activeConversationId);
    if (!activeChat) {
      activeChat = createConversation();
    }
    const existingLegacyMessages = activeChat.messages.map((item) => ({
      id: item.id,
      role: item.sender === 'assistant' ? 'assistant' : 'user',
      content: item.text,
      timestamp: item.timestamp,
      language: item.language,
      intent: item.intent,
      entities: item.entities,
      topic: item.topic,
    }));
    const context = getConversationContext(existingLegacyMessages, assistantConfig.maxContextMessages);
    const detectedLanguage = detectLanguage(
      content,
      languageRules,
      context.language ?? assistantConfig.defaultLanguage,
    );
    const recognition = recognizeIntent(content, trainedIntents, context, fallbackRules);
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
      conversationCount: activeChat.messages.filter((item) => item.sender === 'assistant').length,
    });

    if (activeChat.titleSource === 'automatic' && activeChat.title === 'New Conversation') {
      activeChat.title = generateAutomaticTitle(content);
    }
    addMessage(activeChat, 'user', content, {
      timestamp: new Date().toISOString(),
      status: 'sent',
      language: detectedLanguage.language,
      intent: recognition.intent,
      entities,
      topic: recognition.intent,
    });
    activeChat.context = updateConversationContext(
      activeChat,
      { ...recognition, topic: recognition.intent },
      detectedLanguage.language,
      entities,
    );

    const nextEnvelope = {
      ...envelope,
      activeConversationId: activeChat.id,
      conversations: envelope.conversations.some((chat) => chat.id === activeChat.id)
        ? envelope.conversations.map((chat) =>
          chat.id === activeChat.id ? activeChat : chat,
        )
        : [activeChat, ...envelope.conversations],
    };
    persistEnvelope(nextEnvelope);
    setEnvelope(nextEnvelope);

    const assistantMessageCharacters = Array.from(response);
    let characterIndex = 0;
    setIsTyping(true);
    typingTimerRef.current = setTimeout(() => {
      setIsStreaming(true);
      function typeNextCharacter() {
        const partialText = assistantMessageCharacters.slice(0, characterIndex + 1).join('');
        const complete = characterIndex === assistantMessageCharacters.length - 1;
        const previewChat = {
          ...activeChat,
          messages: [
            ...activeChat.messages,
            {
              id: `msg_preview_${characterIndex}`,
              sender: 'assistant',
              text: partialText,
              timestamp: new Date().toISOString(),
              status: 'sent',
              language: detectedLanguage.language,
              intent: recognition.intent,
              entities,
              topic: recognition.intent,
              isStreaming: !complete,
            },
          ],
        };
        const previewEnvelope = {
          ...nextEnvelope,
          activeConversationId: previewChat.id,
          conversations: nextEnvelope.conversations.map((chat) =>
            chat.id === previewChat.id ? previewChat : chat,
          ),
        };
        if (!complete) {
          setEnvelope(previewEnvelope);
        }
        characterIndex += 1;
        if (complete) {
          const savedTimestamp = new Date().toISOString();
          const savedAssistant = addMessage(activeChat, 'assistant', response, {
            timestamp: savedTimestamp,
            status: 'sent',
            language: detectedLanguage.language,
            intent: recognition.intent,
            entities,
            topic: recognition.intent,
          });
          activeChat.context = updateConversationContext(
            activeChat,
            { ...recognition, topic: recognition.intent },
            detectedLanguage.language,
            entities,
          );
          activeChat.messageCount = activeChat.messages.length;
          activeChat.updatedAt = savedTimestamp;

          const savedEnvelope = {
            ...nextEnvelope,
            activeConversationId: activeChat.id,
            conversations: nextEnvelope.conversations.map((chat) =>
              chat.id === activeChat.id ? activeChat : chat,
            ),
          };
          persistEnvelope(savedEnvelope);
          setEnvelope(savedEnvelope);
          setIsTyping(false);
          setIsStreaming(false);
          typingTimerRef.current = null;
          const threshold = getRecommendationThreshold(activeChat);
          if (threshold !== null) {
            const showEnvelope = {
              ...savedEnvelope,
              conversations: savedEnvelope.conversations.map((chat) =>
                chat.id === activeChat.id
                  ? {
                    ...activeChat,
                    recommendation: {
                      ...activeChat.recommendation,
                      shownThresholds: [...activeChat.recommendation.shownThresholds, threshold],
                      lastShownAt: savedTimestamp,
                    },
                  }
                  : chat,
              ),
            };
            persistEnvelope(showEnvelope);
            setEnvelope(showEnvelope);
            setRecommendation({
              threshold,
              chatId: activeChat.id,
              language: detectedLanguage.language,
            });
          }
          return;
        }
        const currentCharacter = assistantMessageCharacters[characterIndex - 1];
        typingTimerRef.current = setTimeout(
          typeNextCharacter,
          /[.!?,]/u.test(currentCharacter) ? 90 : 18,
        );
      }
      typeNextCharacter();
    }, 450);
    setMessage('');
  }

  function openRename(chat) {
    setRenameChat(chat);
    setRenameValue(chat.title);
  }

  function submitRename(event) {
    event.preventDefault();
    const title = renameValue.trim();
    if (!title || !renameChat || !envelope) return;
    const nextEnvelope = {
      ...envelope,
      conversations: envelope.conversations.map((chat) =>
        chat.id === renameChat.id
          ? { ...chat, title, titleSource: 'manual', updatedAt: new Date().toISOString() }
          : chat,
      ),
    };
    persistEnvelope(nextEnvelope);
    setRenameChat(null);
    setRenameValue('');
  }

  function confirmDelete() {
    if (!deleteChat || !envelope) return;
    const remaining = envelope.conversations.filter((chat) => chat.id !== deleteChat.id);
    let nextConversations = remaining;
    if (remaining.length === 0) {
      nextConversations = [createConversation()];
    }
    const nextActiveId = envelope.activeConversationId === deleteChat.id
      ? nextConversations[0].id
      : envelope.activeConversationId;
    const nextEnvelope = {
      ...envelope,
      conversations: nextConversations,
      activeConversationId: nextActiveId,
    };
    persistEnvelope(nextEnvelope);
    setDeleteChat(null);
  }

  function clearAllHistory() {
    try {
      clearChatEnvelope(storageConfig);
    } catch (error) {
      if (!isStorageException(error)) throw error;
      setClearHistoryOpen(false);
      setStorageIssue('Could not clear chat history from this browser.');
      return;
    }

    const freshChat = createConversation();
    const freshEnvelope = {
      schemaVersion: storageConfig.version,
      conversations: [freshChat],
      activeConversationId: freshChat.id,
      lastUpdatedAt: new Date().toISOString(),
    };
    setEnvelope(freshEnvelope);
    setClearHistoryOpen(false);
    try {
      saveChatEnvelope(freshEnvelope, storageConfig);
      setStorageIssue('');
    } catch (error) {
      if (!isStorageException(error)) throw error;
      setStorageIssue('History was cleared, but the new empty conversation could not be saved.');
    }
  }

  function dismissRecommendation() {
    if (!recommendation || !envelope) return;
    const nextEnvelope = {
      ...envelope,
      conversations: envelope.conversations.map((chat) =>
        chat.id === recommendation.chatId
          ? {
            ...chat,
            recommendation: {
              ...chat.recommendation,
              dismissedThresholds: [
                ...new Set([...chat.recommendation.dismissedThresholds, recommendation.threshold]),
              ],
            },
          }
          : chat,
      ),
    };
    persistEnvelope(nextEnvelope);
    setRecommendation(null);
  }

  if (!envelope) return null;
  const activeChat = envelope.conversations.find((chat) => chat.id === envelope.activeConversationId);
  const visibleConversations = searchConversations(
    { ...envelope, conversations: [...envelope.conversations].sort((a, b) =>
      new Date(b.updatedAt) - new Date(a.updatedAt),
    ) },
    searchQuery,
  );
  const grouped = visibleConversations.reduce((groups, chat) => {
    const group = getDateGroup(chat.updatedAt);
    if (!groups[group]) groups[group] = [];
    groups[group].push(chat);
    return groups;
  }, {});
  const dateGroups = ['Today', 'Yesterday', 'Previous 7 Days', 'Previous 30 Days', 'Older'];

  return (
    <section
      className={`chat-fullview ${sidebarOpen ? 'chat-fullview--sidebar-open' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-label="AI chat"
      ref={chatRef}
    >
      <aside className="chat-sidebar" aria-label="Conversation history">
        <div className="chat-sidebar-brand">
          <AssistantAvatar className="chat-sidebar-avatar" />
          <strong>{identity.assistant.name}</strong>
          <button type="button" onClick={() => setSidebarOpen(false)} aria-label="Close conversation history">
            <FontAwesomeIcon icon={faXmark} />
          </button>
        </div>
        <button type="button" className="chat-new-button" onClick={createNewChat} disabled={isTyping}>
          <FontAwesomeIcon icon={faPlus} />
          New Chat
        </button>
        <label className="chat-search">
          <FontAwesomeIcon icon={faMagnifyingGlass} />
          <input
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Search conversations"
            aria-label="Search conversations"
          />
        </label>
        <div className="chat-history">
          {dateGroups.map((group) => (
            grouped[group]?.length ? (
              <section className="chat-history-group" key={group}>
                <h3>{group}</h3>
                {grouped[group].map((chat) => (
                  <div
                    className={`chat-history-item ${chat.id === envelope.activeConversationId ? 'chat-history-item--active' : ''}`}
                    key={chat.id}
                  >
                    <button
                      type="button"
                      className="chat-history-open"
                      onClick={() => openChat(chat.id)}
                      disabled={isTyping}
                    >
                      <strong>{chat.title}</strong>
                      <small>{chat.messages.at(-1)?.text || 'New conversation'}</small>
                      <time dateTime={chat.updatedAt}>{formatActivityTime(chat.updatedAt)}</time>
                    </button>
                    <div className="chat-history-actions">
                      <button type="button" onClick={() => openRename(chat)} aria-label={`Rename ${chat.title}`}>
                        <FontAwesomeIcon icon={faPen} />
                      </button>
                      <button type="button" onClick={() => setDeleteChat(chat)} aria-label={`Delete ${chat.title}`}>
                        <FontAwesomeIcon icon={faTrashCan} />
                      </button>
                    </div>
                  </div>
                ))}
              </section>
            ) : null
          ))}
          {visibleConversations.length === 0 && (
            <p className="chat-history-empty">No matching conversations.</p>
          )}
        </div>
      </aside>

      {sidebarOpen && <button type="button" className="chat-sidebar-backdrop" aria-label="Close conversation history" onClick={() => setSidebarOpen(false)} />}

      <section className="chat-main">
        <header className="chat-header">
          <button
            type="button"
            onClick={() => setSidebarOpen((open) => !open)}
            aria-label={sidebarOpen ? 'Close conversation history' : 'Open conversation history'}
            aria-expanded={sidebarOpen}
            className="chat-menu"
          >
            <FontAwesomeIcon icon={faBars} />
          </button>
          <button type="button" onClick={onClose} aria-label="Back to portfolio" disabled={isTyping}>
            <FontAwesomeIcon icon={faArrowLeft} />
          </button>
          <div className="chat-assistant">
            <div>
              <strong>{activeChat?.title || 'New Conversation'}</strong>
              <small>Portfolio assistant</small>
            </div>
          </div>
          <button type="button" className="chat-clear" onClick={() => setClearHistoryOpen(true)} aria-label="Clear all conversation history" title="Clear all conversation history">
            <FontAwesomeIcon icon={faTrashCan} />
          </button>
        </header>

        <div className="chat-conversation" aria-live="polite" ref={conversationRef}>
          {storageIssue && <p className="chat-storage-notice" role="status">{storageIssue}</p>}
          {!historyReady ? (
            <p className="chat-loading">Loading saved conversations...</p>
          ) : !activeChat || activeChat.messages.length === 0 ? (
            <div className="chat-empty">
              <AssistantAvatar className="chat-empty-avatar" />
              <h2>Hello, I'm {identity.assistant.name}</h2>
              <p>Start a new conversation. Ask me about Mudhihir, his projects, technology, or other topics.</p>
            </div>
          ) : (
            <>
              {activeChat.messages.map((item, index) => {
                const previous = activeChat.messages[index - 1];
                const showDate = !previous
                  || new Date(previous.timestamp).toLocaleDateString()
                  !== new Date(item.timestamp).toLocaleDateString();
                return (
                  <div key={item.id}>
                    {showDate && (
                      <div className="chat-date-separator">
                        {new Date(item.timestamp).toLocaleDateString(undefined, {
                          month: 'short',
                          day: 'numeric',
                          year: new Date(item.timestamp).getFullYear() !== new Date().getFullYear() ? 'numeric' : undefined,
                        })}
                      </div>
                    )}
                    <MessageBubble
                      message={{
                        role: item.sender === 'assistant' ? 'assistant' : 'user',
                        content: item.text,
                        language: item.language,
                        timestamp: item.timestamp,
                        isStreaming: item.isStreaming,
                      }}
                    />
                    {item.status === 'sent' && (
                      <time className={`chat-message-time chat-message-time--${item.sender}`}>
                        {formatMessageTime(item.timestamp)}
                      </time>
                    )}
                  </div>
                );
              })}
              {isTyping && !isStreaming && (
                <div className="chat-message chat-message--assistant chat-message--typing" role="status">
                  <AssistantAvatar className="chat-message-avatar" />
                  <div className="chat-message-content">
                    <span className="chat-typing-dots" aria-hidden="true"><span /><span /><span /></span>
                  </div>
                </div>
              )}
            </>
          )}
          {recommendation?.chatId === activeChat?.id && (
            <div className="chat-recommendation" role="status">
              <p>
                {recommendation.language === 'sw'
                  ? 'Tumekuwa na mazungumzo marefu! Unaweza kuendelea hapa au kuanzisha chat mpya ikiwa ungependa kuzungumzia mada nyingine.'
                  : "We've had quite a long conversation! You can continue here or start a new chat if you'd like to discuss a different topic."}
              </p>
              <div>
                <button type="button" onClick={dismissRecommendation}>Continue chatting</button>
                <button type="button" onClick={createNewChat}>Start new chat</button>
                <button type="button" onClick={dismissRecommendation}>Dismiss</button>
              </div>
            </div>
          )}
        </div>

        <ChatInput
          value={message}
          onChange={setMessage}
          onSubmit={sendMessage}
          maxLength={assistantConfig.maxMessageLength}
          disabled={!historyReady || !activeChat}
          isTyping={isTyping}
        />
      </section>

      {renameChat && (
        <div className="chat-dialog-backdrop" role="presentation">
          <form className="chat-dialog" onSubmit={submitRename} role="dialog" aria-modal="true" aria-label="Rename conversation">
            <h2>Rename conversation</h2>
            <input value={renameValue} onChange={(event) => setRenameValue(event.target.value)} autoFocus aria-label="Conversation title" />
            <div>
              <button type="button" onClick={() => setRenameChat(null)}>Cancel</button>
              <button type="submit" disabled={!renameValue.trim()}>Save</button>
            </div>
          </form>
        </div>
      )}
      {deleteChat && (
        <div className="chat-dialog-backdrop" role="presentation">
          <div className="chat-dialog" role="alertdialog" aria-modal="true" aria-label="Delete conversation">
            <h2>Delete conversation?</h2>
            <p>Are you sure you want to delete this conversation? This action cannot be undone.</p>
            <div>
              <button type="button" onClick={() => setDeleteChat(null)}>Cancel</button>
              <button type="button" className="chat-dialog-danger" onClick={confirmDelete}>Delete</button>
            </div>
          </div>
        </div>
      )}
      {clearHistoryOpen && (
        <div className="chat-dialog-backdrop" role="presentation">
          <div className="chat-dialog" role="alertdialog" aria-modal="true" aria-label="Clear conversation history">
            <h2>Clear all conversation history?</h2>
            <p>This will permanently delete all conversations from this browser. This action cannot be undone.</p>
            <div>
              <button type="button" onClick={() => setClearHistoryOpen(false)}>Cancel</button>
              <button type="button" className="chat-dialog-danger" onClick={clearAllHistory}>Clear history</button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export default ChatbotFullView;
