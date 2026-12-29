# MJz AI ASSISTANT
## Architecture & Manual Training Specification

**Version:** 1.1  
**Architecture:** Frontend-only, Hybrid JSON + localStorage  
**Backend:** None  
**External AI APIs:** None  
**Processing:** Client-side JavaScript

---

## 1. ARCHITECTURE OVERVIEW

MJz AI Assistant shall operate entirely within the portfolio frontend.

The system will consist of:

1. Static JSON knowledge files.
2. JavaScript conversation engine.
3. Intent recognition system.
4. Response management system.
5. Conversation context manager.
6. Browser localStorage.

There must be no dependency on an external AI provider, backend server, hosted database or API.

### Architecture principle

JSON provides the assistant's predefined knowledge and configuration.

JavaScript processes visitor messages, recognizes their intent, evaluates available information and selects appropriate responses.

localStorage preserves conversation-related information between visits on the same browser.

---

## 2. PROJECT FILE ORGANIZATION

Keep AI-related resources separated from the main portfolio components.

Suggested structure:

```text
src/
├── ai-assistant/
│   ├── components/
│   │   ├── ChatbotLauncher.jsx
│   │   ├── GreetingPopup.jsx
│   │   ├── ChatInterface.jsx
│   │   ├── MessageBubble.jsx
│   │   └── ChatInput.jsx
│   │
│   ├── engine/
│   │   ├── intentRecognizer.js
│   │   ├── responseEngine.js
│   │   ├── languageDetector.js
│   │   ├── contextManager.js
│   │   ├── messageNormalizer.js
│   │   └── confidenceEvaluator.js
│   │
│   ├── knowledge/
│   │   ├── identity.json
│   │   ├── personal-profile.json
│   │   ├── education.json
│   │   ├── skills.json
│   │   ├── projects.json
│   │   ├── interests.json
│   │   └── contact.json
│   │
│   ├── training/
│   │   ├── intents.json
│   │   ├── conversation-examples.json
│   │   ├── response-patterns.json
│   │   ├── language-rules.json
│   │   └── fallback-rules.json
│   │
│   ├── storage/
│   │   ├── conversationStorage.js
│   │   └── settingsStorage.js
│   │
│   └── config/
│       ├── assistant-config.json
│       └── storage-config.json
```

This is a proposed organization. The developer may adjust filenames where necessary without changing the architecture.

---

## 3. JSON KNOWLEDGE BASE

The knowledge base is the primary source of information about Mudhihir JZ.

Each knowledge category must be independently maintainable.

### 3.1 Identity

Contains:
- Assistant name.
- Assistant identity.
- Personality.
- Introduction.
- Communication rules.
- Primary responsibilities.

### 3.2 Personal Profile

Contains verified information about Mudhihir JZ.

Examples:
- Full name.
- Professional interests.
- Personal introduction.
- Location where appropriate.
- Career aspirations.

### 3.3 Education

Contains:
- Educational background.
- Institutions.
- Qualifications.
- Current academic information.
- Relevant educational interests.

Only verified information should be included.

### 3.4 Skills

Contains:
- Programming languages.
- Frameworks.
- Databases.
- Development tools.
- Technical interests.
- Learning progress.

Important: The assistant must distinguish between technologies Mudhihir has learned, technologies he is currently learning and technologies he is merely interested in.

### 3.5 Projects

Each project should have:
- Project name.
- Description.
- Purpose.
- Technologies.
- Development status.
- Relevant links, if available.

The assistant must never describe an unfinished project as completed.

### 3.6 Interests

Contains personal and professional interests that Mudhihir has approved for public disclosure.

### 3.7 Contact

Contains approved public contact methods and portfolio links.

Private contact information must not be exposed.

---

## 4. INTENT RECOGNITION ENGINE

The assistant must identify what the visitor wants before selecting a response.

Initial intent categories:

| Intent | Purpose |
|---|---|
| greeting | Greetings and introductions |
| identity | Questions about Mudhihir |
| education | Educational background |
| skills | Technical abilities |
| projects | Project information |
| career | Professional aspirations |
| interests | Personal interests |
| contact | Contact information |
| technology | General technology questions |
| programming | Programming discussions |
| general | General conversations |
| follow_up | Questions referring to previous messages |
| unknown | Unrecognized questions |

### Recognition process

1. Receive visitor message.
2. Normalize the text.
3. Identify the language.
4. Extract relevant keywords and phrases.
5. Compare against known intent patterns.
6. Calculate matching confidence.
7. Select the most appropriate intent.
8. Pass the result to the response engine.

### Important rule

Do not rely on a single keyword to determine the entire meaning of a sentence.

The system should consider multiple matching terms, phrases and contextual information.

---

## 5. MANUAL TRAINING DATA

Training data will be created manually and stored in JSON.

This is configuration and rule-based training, not machine-learning model training.

### 5.1 Intent examples

Example:

```json
{
  "id": "identity_001",
  "intent": "identity",
  "language": "en",
  "examples": [
    "Who is Mudhihir?",
    "Tell me about Mudhihir",
    "Who are you representing?",
    "Can you introduce him?"
  ],
  "keywords": [
    "who",
    "Mudhihir",
    "introduction",
    "about"
  ]
}
```

The examples will help establish which types of questions belong to each intent.

### 5.2 Response patterns

Responses should be separately maintained from intent recognition.

Example:

```json
{
  "intent": "greeting",
  "responses": {
    "en": [
      "Hello! Welcome. How can I help you today?"
    ],
    "sw": [
      "Habari! Karibu. Nikusaidie nini leo?"
    ]
  }
}
```

Multiple response variations may be added to avoid repetitive conversations.

### 5.3 Conversation examples

We will also prepare complete question-and-answer scenarios.

These will cover:
- Initial greetings.
- Questions about Mudhihir.
- Questions about projects.
- Technical discussions.
- Follow-up questions.
- Unclear questions.
- Unrelated conversations.

---

## 6. LANGUAGE DETECTION

The assistant must support automatic language detection.

Initial supported languages:
- English.
- Kiswahili.

Language detection should consider the actual message, not merely individual words.

Rules:
- Maintain the current conversation language where appropriate.
- Detect when the visitor changes language.
- Support mixed English and Kiswahili.
- Use the appropriate response library.
- Never force language selection.

---

## 7. CONVERSATION CONTEXT MANAGEMENT

The assistant should maintain enough context to understand follow-up questions.

Example:

Visitor: Tell me about Mudhihir.

Assistant: Mudhihir is an aspiring backend developer...

Visitor: What technologies does he use?

The assistant should understand that "he" refers to Mudhihir.

Context management should track:
- Recent messages.
- Current conversation topic.
- Previous recognized intent.
- Relevant entities.
- Current language.
- Relevant previous answers.

Context must have a defined size limit to prevent unnecessary storage growth.

The assistant should not assume that every new question refers to the previous topic.

---

## 8. RESPONSE ENGINE

The response engine is responsible for producing the final answer.

Processing sequence:

1. Receive recognized intent.
2. Retrieve relevant knowledge.
3. Evaluate conversation context.
4. Select the appropriate response pattern.
5. Insert verified information where necessary.
6. Apply language rules.
7. Return the response.

### Response selection

The system should prioritize:

1. Verified knowledge-based responses.
2. Specific manually prepared responses.
3. Appropriate general conversation responses.
4. Fallback responses when no reliable match exists.

The assistant must not invent information to fill missing knowledge.

---

## 9. CONFIDENCE AND FALLBACK MANAGEMENT

Not every visitor question will match existing training data.

The engine should use confidence levels to determine whether it has identified the correct intent.

Suggested initial thresholds:

- High confidence: 0.75–1.00
- Medium confidence: 0.45–0.74
- Low confidence: Below 0.45

These are initial engineering thresholds, not measured model accuracy.

### High confidence
Provide the matched response.

### Medium confidence
Use context to improve matching. If ambiguity remains, ask a clarification question.

### Low confidence
Avoid inventing an answer.

Example fallback:

"I'm not completely sure I understood your question. Could you explain a little more?"

Kiswahili:

"Sina uhakika kama nimeelewa vizuri swali lako. Unaweza kulieleza kwa ufupi zaidi?"

---

## 10. LOCAL STORAGE MANAGEMENT

localStorage will be used for visitor-specific runtime information.

### Suggested storage keys

| Key | Purpose |
|---|---|
| mjz_ai_conversations | Conversation history |
| mjz_ai_settings | Visitor preferences |
| mjz_ai_language | Last selected/detected language |
| mjz_ai_session | Conversation session metadata |

### Storage rules

- Save conversation messages locally.
- Restore the conversation when the visitor returns.
- Allow visitors to start a new conversation.
- Allow visitors to clear conversation history.
- Handle missing or corrupted storage safely.
- Implement a storage version to support future changes.
- Never store API keys or confidential information.

### Important distinction

JSON knowledge files are the assistant's predefined knowledge.

localStorage is not the authoritative knowledge base. It stores runtime data and visitor preferences.

localStorage is browser-specific. Conversations will not automatically synchronize across devices or browsers.

---

## 11. KNOWLEDGE AND TRAINING UPDATES

The assistant's knowledge will be updated manually.

When new information is added:

1. Update the relevant JSON file.
2. Validate the JSON structure.
3. Check for conflicting or duplicated entries.
4. Test the related intents.
5. Rebuild and deploy the portfolio.

No remote training process is required.

Updates to static JSON files should be deployed with the frontend.

---

## 12. PRIVACY AND SECURITY

Because the assistant operates entirely in the browser:

- Do not include private information in public JSON files.
- Do not store passwords or sensitive personal information.
- Do not treat localStorage as secure storage.
- Do not assume conversation history is private from someone with access to the same browser.
- Provide a clear-history option.
- Avoid collecting unnecessary visitor information.

---

## 13. TECHNICAL LIMITATIONS

The developer must understand the following:

1. This system is not a generative AI model.
2. It does not perform neural-network training.
3. It cannot independently learn new facts from conversations.
4. It cannot answer every arbitrary question like ChatGPT.
5. It relies on manually maintained knowledge, examples, rules and response patterns.
6. It cannot synchronize conversations between devices without an external service.
7. General responses must be limited to the capabilities of the locally implemented engine.

Do not advertise this as a full generative AI model.

---

## 14. ACCEPTANCE CRITERIA

The implementation will be considered compliant when:

- The portfolio operates without a backend.
- No external AI API is required.
- Knowledge is loaded from local JSON files.
- Intent recognition works locally.
- English and Kiswahili are supported.
- Conversation context is maintained.
- Follow-up questions can be recognized.
- Responses are selected using predefined knowledge and rules.
- Unknown questions receive appropriate fallback responses.
- Conversation history is saved in localStorage.
- Visitors can clear their history.
- The system handles missing or corrupted storage.
- The assistant remains functional without an internet connection after the portfolio assets have loaded.

---

## 15. FINAL DEVELOPMENT DIRECTIVE

Build MJz AI Assistant as a lightweight, frontend-only, manually configured conversational system.

Do not introduce:
- Backend services.
- External AI APIs.
- Cloud databases.
- External AI model dependencies.
- Unnecessary infrastructure.

Preserve the approved assistant identity and chatbot UI.

The architecture must prioritize simplicity, maintainability, predictable behavior and the ability to expand the knowledge base over time.

**End of Specification v1.1**
