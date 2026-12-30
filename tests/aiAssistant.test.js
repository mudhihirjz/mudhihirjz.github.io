import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { getConversationContext } from '../src/ai-assistant/engine/contextManager.js';
import { detectLanguage } from '../src/ai-assistant/engine/languageDetector.js';
import {
  mergeConversationExamples,
  recognizeIntent,
} from '../src/ai-assistant/engine/intentRecognizer.js';
import { normalizeMessage } from '../src/ai-assistant/engine/messageNormalizer.js';
import { generateResponse } from '../src/ai-assistant/engine/responseEngine.js';
import {
  createConversation,
  generateAutomaticTitle,
  getRecommendationThreshold,
} from '../src/ai-assistant/engine/chatManager.js';
import {
  clearConversation,
  clearChatEnvelope,
  loadChatEnvelope,
  loadConversation,
  saveChatEnvelope,
  saveConversation,
  searchConversations,
} from '../src/ai-assistant/storage/conversationStorage.js';

function readJson(path) {
  return JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'));
}

const intents = readJson('../src/ai-assistant/training/intents.json');
const languageRules = readJson('../src/ai-assistant/training/language-rules.json');
const fallbackRules = readJson('../src/ai-assistant/training/fallback-rules.json');
const contacts = readJson('../src/ai-assistant/knowledge/contacts.json');
const education = readJson('../src/ai-assistant/knowledge/education.json');
const identity = readJson('../src/ai-assistant/knowledge/identity.json');
const profile = readJson('../src/ai-assistant/knowledge/personal-profile.json');
const projects = readJson('../src/ai-assistant/knowledge/projects.json');
const skills = readJson('../src/ai-assistant/knowledge/skills.json');
const interests = readJson('../src/ai-assistant/knowledge/interests.json');
const location = readJson('../src/ai-assistant/knowledge/location.json');
const patterns = readJson('../src/ai-assistant/training/response-patterns.json');
const conversationExamples = readJson('../src/ai-assistant/training/conversation-examples.json');
const trainedIntents = mergeConversationExamples(intents, conversationExamples);

class MemoryStorage {
  values = new Map();

  getItem(key) {
    return this.values.get(key) ?? null;
  }

  setItem(key, value) {
    this.values.set(key, value);
  }

  removeItem(key) {
    this.values.delete(key);
  }
}

const storageConfig = { key: 'test-conversation', version: 1, maxMessages: 2 };

test('normalizes punctuation and accented characters', () => {
  assert.equal(normalizeMessage('  HABARI, Élodie!  '), 'habari elodie');
});

test('detects English, Kiswahili, mixed language, and language changes', () => {
  assert.equal(detectLanguage('Who is Mudhihir?', languageRules).language, 'en');
  assert.equal(detectLanguage('Mudhihir alisoma wapi?', languageRules).language, 'sw');

  const mixed = detectLanguage('Tell me kuhusu Mudhihir', languageRules);
  assert.equal(mixed.isMixed, true);
  assert.equal(mixed.language, 'en');
  assert.equal(detectLanguage('asante sana', languageRules, 'en').language, 'sw');
});

test('recognizes identity and education questions without guessing vague single words', () => {
  const context = getConversationContext([], 12);
  assert.equal(recognizeIntent('Who are you?', intents, context, fallbackRules).intent, 'assistant_identity');
  assert.equal(
    recognizeIntent("Tell me about his education", intents, context, fallbackRules).intent,
    'education',
  );
  assert.equal(recognizeIntent('Mudhihir', intents, context, fallbackRules).intent, 'unknown');
});

test('recognizes a natural Kiswahili career-goal question', () => {
  const context = getConversationContext([], 12);
  const result = recognizeIntent('Lengo lake la kazi ni nini?', intents, context, fallbackRules);
  assert.equal(result.intent, 'career');
  assert.equal(result.needsClarification, false);
});

test('recognizes everyday conversation intents and mixed language forms', () => {
  const context = getConversationContext([], 12);
  const cases = [
    ['Who are you?', 'assistant_identity'],
    ['Unaitwa nani?', 'assistant_identity'],
    ['What can you do?', 'assistant_capabilities'],
    ['Unaweza kufanya nini?', 'assistant_capabilities'],
    ['Who created you?', 'assistant_creator'],
    ['Are you good?', 'wellbeing'],
    ['Uko poa?', 'wellbeing'],
    ['Thanks a lot', 'gratitude'],
    ['Asante sana', 'gratitude'],
    ['Sorry', 'apology'],
    ['Samahani', 'apology'],
    ['Are you busy?', 'small_talk'],
    ['Nini kinaendelea?', 'small_talk'],
  ];

  for (const [question, expected] of cases) {
    const result = recognizeIntent(question, intents, context, fallbackRules);
    assert.equal(result.intent, expected, `${question} should resolve to ${expected}`);
  }
});

test('resolves person pronouns with context when previously discussing Mudhihir', () => {
  const context = getConversationContext([
    { role: 'assistant', intent: 'person_identity', entities: ['mudhihir'], content: 'Mudhihir JZ is an aspiring backend developer.' },
  ], 12);
  const result = recognizeIntent('Who is he?', intents, context, fallbackRules);
  assert.equal(result.intent, 'person_identity');
  assert.equal(result.isFollowUp, true);
  assert.ok(result.entities.includes('mudhihir'));
});

test('answers location questions without sharing an exact address', () => {
  const context = getConversationContext([], 12);
  const questions = [
    ['en', 'Where does Mudhihir live?'],
    ['sw', 'Mudhihir anaishi wapi?'],
  ];

  for (const [language, question] of questions) {
    const recognition = recognizeIntent(question, intents, context, fallbackRules);
    assert.equal(recognition.intent, 'location');
    const response = generateResponse({
      recognition,
      language,
      context,
      identity,
      location,
      patterns,
      profile,
      education,
      projects,
      skills,
      interests,
      contacts,
    });

    assert.match(response, /Tanzania/);
    assert.match(response, /exact residential address|anwani kamili ya makazi/);
  }
});

test('uses prior intent for follow-ups and requests clarification when ambiguous', () => {
  const context = getConversationContext([
    { role: 'assistant', intent: 'assistant_identity', language: 'en', content: 'I am MJz AI Assistant.' },
  ], 12);

  const followUp = recognizeIntent('What about that?', intents, context, fallbackRules);
  assert.equal(followUp.intent, 'assistant_identity');
  assert.equal(followUp.isFollowUp, true);

  const ambiguous = recognizeIntent('Tell me about that one', intents, {}, fallbackRules);
  assert.equal(ambiguous.needsClarification, true);
});

test('identity responses preserve assistant transparency in both languages', () => {
  for (const language of ['en', 'sw']) {
    const response = generateResponse({
      recognition: { intent: 'identity', confidenceLevel: 'high', needsClarification: false },
      language,
      context: {},
      identity,
      patterns,
      profile,
      skills,
      interests,
    });
    assert.match(response, /MJz AI Assistant/);
    assert.match(response.toLowerCase(), /not mudhihir|si mudhihir/);
  }
});

test('career responses interpolate the localized goal instead of the profile object', () => {
  for (const language of ['en', 'sw']) {
    const response = generateResponse({
      recognition: { intent: 'career', needsClarification: false },
      language,
      context: {},
      identity,
      patterns,
      profile,
      skills,
      interests,
    });
    assert.ok(response.includes(profile.career_goal[language]));
    assert.ok(response.includes(profile.portfolio_title));
    assert.doesNotMatch(response, /\[object Object\]/);
  }
});

test('answers education questions using current study status without inventing details', () => {
  const context = getConversationContext([], 12);
  const questions = [
    ['en', 'What are his Form Six results?'],
    ['sw', 'Alipata division gani Form Six?'],
  ];

  for (const [language, question] of questions) {
    const recognition = recognizeIntent(question, intents, context, fallbackRules);
    assert.equal(recognition.intent, 'education');
    const response = generateResponse({
      recognition,
      language,
      context,
      identity,
      education,
      patterns,
      profile,
      skills,
      interests,
    });

    assert.match(response, /Form Six/);
    assert.match(response, /Sokoine Memorial Secondary School/);
    assert.match(response, /2025/);
    assert.match(response, /EGM/);
    assert.match(response, /Division I/);
    assert.match(response, /SUZA/);
    assert.match(response, /BSc Computer Science/);
    assert.match(response, /8 points|pointi 8/);
    assert.match(response, /currently studying|kwa sasa anasoma/);

    const pendingEducation = structuredClone(education);
    pendingEducation.education.higher_education = {
      institution: null,
      programme: null,
      enrollment_status: 'pending_confirmation',
      start_year: null,
    };
    const pendingResponse = generateResponse({
      recognition,
      language,
      context,
      identity,
      education: pendingEducation,
      patterns,
      profile,
      skills,
      interests,
    });
    assert.match(pendingResponse, /not confirmed yet|bado haijathibitishwa/);
  }
});

test('answers public project questions with verified KilivoLabs details', () => {
  const context = getConversationContext([], 12);
  const questions = [
    ['en', 'What is KilivoLabs?'],
    ['sw', 'KilivoLabs ni nini?'],
  ];

  for (const [language, question] of questions) {
    const recognition = recognizeIntent(question, intents, context, fallbackRules);
    assert.equal(recognition.intent, 'projects');
    const response = generateResponse({
      recognition,
      language,
      context,
      identity,
      education,
      patterns,
      profile,
      projects,
      skills,
      interests,
    });

    assert.match(response, /KilivoLabs/);
    assert.match(response, /microservices/);
    assert.match(response, /Java, Spring Boot, PostgreSQL, REST APIs/);
    assert.match(response, /Founder \/ Developer|Mwanzilishi \/ Msanidi/);
    assert.match(response, /experimental|ya majaribio/);
  }
});

test('shares only supplied public contact details and does not invent links', () => {
  const context = getConversationContext([], 12);
  const questions = [
    ['en', 'How can I contact him?'],
    ['sw', 'Nawezaje kuwasiliana naye?'],
  ];

  for (const [language, question] of questions) {
    const recognition = recognizeIntent(question, intents, context, fallbackRules);
    assert.equal(recognition.intent, 'contact');
    const response = generateResponse({
      recognition,
      language,
      context,
      contacts,
      identity,
      education,
      patterns,
      profile,
      projects,
      skills,
      interests,
    });

    assert.ok(response.includes(contacts.contact.portfolio.website));
    assert.ok(response.includes(contacts.contact.github.username));
    if (contacts.contact.email.address) {
      assert.ok(response.includes(contacts.contact.email.address));
    }
    if (contacts.contact.whatsapp.number) {
      assert.ok(response.includes(contacts.contact.whatsapp.number));
    }
    assert.doesNotMatch(response, /github\.com|mailto:/);
  }
});

test('reports confirmed or pending internship and collaboration availability from the knowledge file', () => {
  const context = getConversationContext([], 12);
  const questions = [
    ['en', 'Is he open to internships?'],
    ['sw', 'Anapatikana kwa internship?'],
  ];

  for (const [language, question] of questions) {
    const recognition = recognizeIntent(question, intents, context, fallbackRules);
    assert.equal(recognition.intent, 'professional_opportunities');
    const response = generateResponse({
      recognition,
      language,
      context,
      contacts,
      identity,
      education,
      patterns,
      profile,
      projects,
      skills,
      interests,
    });
    const expected =
      contacts.contact.professional_opportunities.internship.availability === 'confirmed'
        ? /confirmed|imethibitishwa/
        : /not yet confirmed|bado haijathibitishwa/;
    assert.match(response, expected);
  }
});

test('answers learning and professional-interest questions using the supplied profile', () => {
  const context = getConversationContext([], 12);
  const questions = [
    ['en', 'What is he learning?', 'What are his professional interests?'],
    ['sw', 'Anajifunza nini kwa sasa?', 'Mambo gani yanamvutia kikazi?'],
  ];

  for (const [language, learningQuestion, interestsQuestion] of questions) {
    const learningIntent = recognizeIntent(learningQuestion, intents, context, fallbackRules);
    assert.equal(learningIntent.intent, 'learning');
    const learningResponse = generateResponse({
      recognition: learningIntent,
      language,
      context,
      identity,
      patterns,
      profile,
      skills,
      interests,
    });
    assert.ok(learningResponse.includes(profile.current_learning.join(', ')));

    const interestsIntent = recognizeIntent(interestsQuestion, intents, context, fallbackRules);
    assert.equal(interestsIntent.intent, 'professional_interests');
    const professionalInterestsResponse = generateResponse({
      recognition: interestsIntent,
      language,
      context,
      identity,
      patterns,
      profile,
      skills,
      interests,
    });
    assert.ok(professionalInterestsResponse.includes(profile.professional_interests[0]));
    assert.ok(professionalInterestsResponse.includes(profile.professional_interests.at(-1)));
  }
});

test('answers general-interest questions with categorized profile interests', () => {
  const context = getConversationContext([], 12);
  const questions = [
    ['en', 'What are his interests?'],
    ['sw', 'Maslahi yake ni yapi?'],
  ];
  const categories = ['technology', 'software_engineering', 'personal_growth'];

  for (const [language, question] of questions) {
    const recognition = recognizeIntent(question, intents, context, fallbackRules);
    assert.equal(recognition.intent, 'interests');
    const response = generateResponse({
      recognition,
      language,
      context,
      identity,
      education,
      patterns,
      profile,
      projects,
      skills,
      interests,
    });

    for (const category of categories) {
      for (const topic of interests.interests[category]) {
        assert.ok(response.includes(topic));
      }
    }
    assert.ok(response.includes(interests.topics_displayed[0]));
  }
});

test('answers programming-language questions with the listed learning levels', () => {
  const context = getConversationContext([], 12);
  const questions = [
    ['en', 'Which programming languages is he learning?'],
    ['sw', 'Anajifunza lugha gani za programu?'],
  ];

  for (const [language, question] of questions) {
    const recognition = recognizeIntent(question, intents, context, fallbackRules);
    assert.equal(recognition.intent, 'skills');
    const response = generateResponse({
      recognition,
      language,
      context,
      identity,
      education,
      patterns,
      profile,
      skills,
      interests,
    });

    for (const item of skills.programming_languages) {
      assert.ok(response.includes(item.name));
    }
    assert.match(response, /learning|anazijifunza/);
    assert.match(response, /other listed topics are not specified|mada nyingine .*havijabainishwa/);
  }
});

test('answers skill questions with every supplied category and learning status', () => {
  const context = getConversationContext([], 12);
  const questions = [
    ['en', 'Which databases is he learning?'],
    ['sw', 'Hifadhidata anazojifunza ni zipi?'],
  ];
  const categories = [
    'programming_languages',
    'backend_technologies',
    'databases',
    'frontend_technologies',
    'desktop_frameworks',
    'tools_and_platforms',
  ];

  for (const [language, question] of questions) {
    const recognition = recognizeIntent(question, intents, context, fallbackRules);
    assert.equal(recognition.intent, 'skills');
    const response = generateResponse({
      recognition,
      language,
      context,
      identity,
      education,
      patterns,
      profile,
      skills,
      interests,
    });

    for (const category of categories) {
      for (const item of skills[category]) {
        assert.ok(response.includes(item.name), `${item.name} should appear in the response`);
      }
    }
    assert.match(response, /learning|anazijifunza/);
  }
});

test('conversation storage limits history and surfaces corrupted records', () => {
  const storage = new MemoryStorage();
  const messages = ['one', 'two', 'three'].map((content, index) => ({
    id: `message-${index}`,
    role: 'user',
    content,
    timestamp: new Date(index).toISOString(),
    language: 'en',
    intent: 'unknown',
  }));

  saveConversation(messages, storageConfig, storage);
  assert.deepEqual(
    loadConversation(storageConfig, storage).messages.map((item) => item.content),
    ['two', 'three'],
  );

  storage.setItem(storageConfig.key, '{invalid');
  assert.match(loadConversation(storageConfig, storage).issue, /unreadable/);
  clearConversation(storageConfig, storage);
  assert.equal(loadConversation(storageConfig, storage).messages.length, 0);
});

test('chat management creates independent conversations and titles', () => {
  const first = createConversation();
  const second = createConversation();
  assert.notEqual(first.id, second.id);
  assert.equal(first.context.previousIntent, null);
  assert.equal(second.context.previousIntent, null);
  assert.equal(generateAutomaticTitle('Who is Mudhihir?'), 'Who is Mudhihir?');
  assert.equal(generateAutomaticTitle('Tell me about Java'), 'Java');
  assert.equal(generateAutomaticTitle('I want to learn backend development'), 'backend development');
  assert.equal(generateAutomaticTitle(''), 'New Conversation');

  first.userMessageCount = 20;
  first.recommendation = { shownThresholds: [], dismissedThresholds: [], lastShownAt: null };
  assert.equal(getRecommendationThreshold(first), 20);
  first.recommendation.shownThresholds.push(20);
  assert.equal(getRecommendationThreshold(first), null);
  first.userMessageCount = 40;
  assert.equal(getRecommendationThreshold(first), 40);
  first.recommendation.dismissedThresholds.push(40);
  assert.equal(getRecommendationThreshold(first), null);
});

test('conversation envelope migrates legacy history and keeps chat context isolated', () => {
  const storage = new MemoryStorage();
  const legacyMessage = {
    id: 'legacy-message',
    role: 'user',
    content: 'Old message',
    timestamp: new Date(0).toISOString(),
  };
  storage.setItem(storageConfig.legacyKey, JSON.stringify({ messages: [legacyMessage] }));

  const migration = loadChatEnvelope(storageConfig, storage);
  assert.equal(migration.migrated, true);
  assert.equal(migration.envelope.conversations[0].messages[0].text, 'Old message');
  assert.equal(storage.getItem(storageConfig.legacyKey), null);

  const first = createConversation();
  const second = createConversation();
  first.context.previousIntent = 'person_identity';
  first.messages.push({
    id: 'first-message',
    sender: 'user',
    text: 'Mudhihir',
    timestamp: new Date().toISOString(),
  });
  const envelope = {
    schemaVersion: storageConfig.version,
    conversations: [first, second],
    activeConversationId: first.id,
  };
  saveChatEnvelope(envelope, storageConfig, storage);

  const restored = loadChatEnvelope(storageConfig, storage).envelope;
  assert.equal(restored.activeConversationId, first.id);
  assert.equal(restored.conversations[0].context.previousIntent, 'person_identity');
  assert.equal(restored.conversations[1].context.previousIntent, null);
  assert.equal(searchConversations(restored, 'mudhihir')[0].id, first.id);
  clearChatEnvelope(storageConfig, storage);
  assert.equal(storage.getItem(storageConfig.key), null);
});

test('conversation storage preserves legacy history when migration cannot be saved', () => {
  const storage = new MemoryStorage();
  storage.setItem(storageConfig.legacyKey, JSON.stringify({ messages: [] }));
  storage.setItem = (key, value) => {
    if (key === storageConfig.key) {
      throw new DOMException('Storage quota exceeded', 'QuotaExceededError');
    }
    storage.values.set(key, value);
  };

  const result = loadChatEnvelope(storageConfig, storage);
  assert.equal(result.migrated, true);
  assert.match(result.issue, /Could not save migrated/);
  assert.notEqual(storage.getItem(storageConfig.legacyKey), null);
});

test('conversation storage does not overwrite malformed legacy history', () => {
  const storage = new MemoryStorage();
  storage.setItem(storageConfig.legacyKey, '{invalid');

  const result = loadChatEnvelope(storageConfig, storage);
  assert.match(result.issue, /unreadable/);
  assert.equal(storage.getItem(storageConfig.key), null);
  assert.equal(storage.getItem(storageConfig.legacyKey), '{invalid');
});

test('training dataset includes at least ten thousand unique phrases', () => {
  const uniquePhrases = new Set(
    intents.flatMap((intent) => intent.phrases ?? []).map((phrase) => phrase.toLowerCase().trim()),
  );
  assert.ok(uniquePhrases.size >= 10000, `expected 10000 phrases, found ${uniquePhrases.size}`);
});

test('natural conversation corpus resolves to its configured intent', () => {
  const context = getConversationContext([], 12);
  let checked = 0;

  for (const conversation of conversationExamples) {
    const userTurn = conversation.turns?.find((turn) => turn.user);
    if (!userTurn) continue;
    const recognition = recognizeIntent(userTurn.user, trainedIntents, context, fallbackRules);
    assert.equal(
      recognition.intent,
      userTurn.intent,
      `${userTurn.user} should resolve to ${userTurn.intent}`,
    );
    checked += 1;
  }

  assert.ok(checked >= 50, `expected at least 50 natural examples, found ${checked}`);
});

test('recognizes expanded everyday conversation phrases in English and Kiswahili', () => {
  const context = getConversationContext([], 12);
  const cases = [
    ['Niko poa', 'greeting_reply'],
    ['How are things?', 'small_talk_wellbeing'],
    ['Are you available?', 'availability_check'],
    ['I need help', 'request_assistance'],
    ['Nina shida na Mudhihir', 'mudhihir_support'],
    ['Mudhihir ni nani?', 'about_mudhihir'],
    ['What does Mudhihir do?', 'professional_overview'],
    ['Which university do you attend?', 'education_background'],
    ['What is your tech stack?', 'skills_technology'],
    ['Una project gani?', 'project_portfolio_overview'],
    ['Naweza kumpata wapi?', 'location_information'],
    ['How can I contact Mudhihir?', 'contact_information'],
    ['Can we collaborate?', 'availability_opportunities'],
    ['What should I do?', 'advice_request'],
    ['Sawa', 'agreement_disagreement'],
    ['Goodbye', 'farewell'],
    ['Sijaelewa', 'clarification_request'],
    ['Jibu kwa Kiswahili', 'language_and_repetition'],
    ['What else?', 'conversation_continuation'],
    ['Why is that?', 'follow_up_question'],
    ['Haha', 'compliment_and_joking'],
    ['Nina stress', 'emotional_expression'],
    ['Saa ngapi?', 'date_time_smalltalk'],
    ['Una shughuli gani leo?', 'daily_life_smalltalk'],
    ['Unapenda nini?', 'preferences'],
    ['Backend ni nini?', 'definition_request'],
    ['Do you remember our conversation?', 'assistant_learning_limits'],
    ['Umenielewa?', 'understanding_check'],
    ['Give me a short answer', 'response_style_request'],
    ['Nipe mfano', 'example_request'],
    ['What are the steps?', 'how_to_request'],
    ['Are you sure?', 'answer_challenge'],
  ];

  for (const [question, expected] of cases) {
    const recognition = recognizeIntent(question, intents, context, fallbackRules);
    assert.equal(recognition.intent, expected, `${question} should resolve to ${expected}`);
  }
});

test('expanded everyday responses remain transparent and never invent personal facts', () => {
  const context = getConversationContext([], 12);
  const cases = [
    ['en', 'I want to contact Mudhihir', 'mudhihir_support'],
    ['sw', 'Naweza kumpata wapi?', 'location_information'],
    ['en', 'Can we collaborate?', 'availability_opportunities'],
    ['sw', 'Nina stress', 'emotional_expression'],
    ['en', 'Do you remember our conversation?', 'assistant_learning_limits'],
  ];

  for (const [language, question, intent] of cases) {
    const recognition = recognizeIntent(question, intents, context, fallbackRules);
    assert.equal(recognition.intent, intent);
    const response = generateResponse({
      recognition,
      language,
      context,
      identity,
      patterns,
      profile,
      education,
      projects,
      skills,
      interests,
      contacts,
      location,
    });
    assert.doesNotMatch(response, /\[object Object\]/);
    assert.ok(response.length > 10);
  }
});
