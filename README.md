# Mudihir JZ — Portfolio

A responsive React portfolio for Mudihir JZ, built with Vite and deployed to
GitHub Pages.

## Run locally

```sh
npm install
npm run dev
```

## Build

```sh
npm run build
```

The production site is generated in `dist/`. The GitHub Actions workflow
publishes that directory to GitHub Pages when changes are pushed to `main`.

## Local AI assistant

The portfolio assistant is a client-side, rule-based system with no backend or
external AI API. Its verified profile knowledge is in
`src/ai-assistant/knowledge/`, and its intents, language rules and responses are
in `src/ai-assistant/training/`. Update those JSON files to maintain its answers.

Conversation history is stored in this browser's `localStorage`; use the clear
history button in chat to remove it. Run `npm test` to verify the conversation
engine and storage behavior.