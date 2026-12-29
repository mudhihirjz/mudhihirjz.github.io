# PORTFOLIO UI — INTERACTION & ANIMATION SPECIFICATION

**Document Type:** Frontend Implementation Guide  
**Purpose:** Define the exact UI behavior, animations and user interactions.  
**Priority:** Preserve the approved UI concept and layout.

---

## 1. GENERAL IMPLEMENTATION RULE

The existing UI sketch is the primary layout reference.

The developer must implement the interface according to the intended structure and behavior described in this document.

**Important restrictions:**
- Do not redesign the layout.
- Do not change the positioning or hierarchy of the main components.
- Do not introduce unrelated sections or features.
- Do not replace the central hexagon with another shape.
- Do not turn the activity pills into navigation menus unless explicitly requested.
- Do not make the chatbot a conventional floating circular button.
- Do not introduce unnecessary animations that compete with the main typing animation.

The objective is to bring the existing design to life through carefully implemented interactions.

## 2. MAIN BANNER — AUTOMATIC TYPING ANIMATION

### Purpose
The large banner at the top is the primary introduction area.

It should display introductory statements using an automatic typing and deletion effect.

### Required behavior

The text must:
1. Start typing automatically when the page loads.
2. Display characters one at a time.
3. Finish typing the complete statement.
4. Remain visible for exactly 10 seconds after typing is completed.
5. Start deleting characters one at a time.
6. Once completely deleted, automatically start typing the next statement.
7. Continue repeating the sequence.

### Animation sequence

`Typing → Completed → Wait 10 seconds → Deleting → Empty → Next statement`

### Visual requirements
- Use a smooth typewriter effect.
- Display a blinking cursor at the current typing position.
- Maintain the banner's dimensions throughout the animation.
- Avoid layout shifts when text changes.
- Do not allow the text to overflow outside the banner.

### Example statements

- Hello, I'm Mudhihir JZ.
- Backend Developer to Come.
- Learning. Building. Innovating.
- Turning Ideas Into Systems.

These are example statements. The content should be configurable without changing the animation implementation.

## 3. ACTIVITY / INTEREST PILLS

### Purpose
The small rounded horizontal elements surrounding the central hexagon represent activities, technologies, interests and areas of involvement.

They are informational elements, not necessarily navigation buttons.

### Required behavior
- Display the pills in the positions defined by the approved design.
- Maintain their left/right arrangement around the central hexagon.
- Preserve their different widths as shown in the design.
- Use consistent rounded corners and visual styling.
- They should remain readable and visually balanced.
- Do not make them expand, rearrange or move automatically.

### Example content

Possible categories include:

- Programming
- Spring Boot
- PostgreSQL
- Cloud & APIs
- Data Science
- Learning
- Innovation
- System Design
- Community
- Charity
- Social Impact
- Gaming

The content should be editable independently of the layout.

## 4. CENTRAL HEXAGON — PERSONAL IDENTITY

### Purpose
The large central hexagon represents the owner's personal identity.

It is one of the main visual focal points of the interface.

### Required content

The hexagon should contain:

- Personal acronym / initials: MJz
- Full name: Mudhihir JZ
- Aspiring professional title: Backend Developer to Come

### Visual behavior
- Maintain the hexagonal shape.
- Keep the content centered.
- Use clear typography and appropriate spacing.
- Maintain visual prominence compared with the surrounding pills.
- Do not replace it with a circular profile picture or conventional profile card.

The hexagon is primarily an identity element, not the chatbot launcher.

## 5. LOWER HORIZONTAL TAB — PERSONAL STATEMENT

### Purpose
The horizontal rounded tab below the main identity section is intended to display a short personal statement or guiding phrase.

Its content should communicate the owner's direction, interests or personal philosophy.

### Suggested text

**Learn • Build • Innovate • Create Impact**

### Visual behavior
- Maintain the horizontal rounded rectangular shape.
- Keep the text centered.
- Maintain the original position below the identity/activity section.
- Use a visually distinct background.
- Do not turn it into a navigation bar.

The statement must be easy to edit later.

## 6. CHATBOT — AUTOMATIC GREETING POPUP

### Purpose
The chatbot is an interactive personal assistant integrated into the portfolio.

Its launcher is represented by the lower hexagonal element in the original sketch.

It is separate from the central personal identity hexagon.

### 6.1 Automatic popup

When a visitor opens the portfolio:

- The chatbot should automatically display a greeting popup.
- The popup should appear after a short initial page-loading delay.
- The popup should contain a greeting message.
- The popup should introduce the assistant.
- The popup should provide a clear action for opening the chat interface.
- The popup must have a close button.

### Example greeting

**Hello! 👋**

I'm your AI Assistant.

How can I help you today?

### 6.2 Popup behavior

- The popup must not cover the main banner or central identity section.
- It should appear in a suitable lower area of the interface.
- It should have a smooth entrance animation.
- Closing the popup must not remove the chatbot launcher.
- The popup should not repeatedly reopen during the same page session after the visitor dismisses it.

### 6.3 Chatbot launcher

The bottom hexagonal element is the permanent chatbot launcher.

Requirements:

- Maintain its hexagonal shape.
- Include a suitable chat/message icon.
- Make it visually recognizable as an interactive chatbot.
- Keep it visible even when the greeting popup is closed.
- Use a subtle hover or interaction animation.
- Do not use the central identity hexagon as the launcher.

### 6.4 Opening the chatbot

When the visitor clicks either the chatbot launcher or the popup's chat action:

**Open a full-view chatbot interface.**

This must be a dedicated full-screen experience, not a small floating chat window.

The full-view interface should contain:

- Chatbot header.
- Assistant identity.
- Conversation area.
- Message input field.
- Send action.
- Appropriate close/back action.

The visitor should be able to return to the portfolio without losing the intended page experience.

The actual AI response integration is a separate implementation concern. Do not fabricate an AI backend or pretend that messages are being processed if no backend integration exists.

## 7. RESPONSIVE BEHAVIOR

The design must remain usable on desktop, tablet and mobile.

### Desktop
- Preserve the original arrangement.
- Keep the central hexagon between the two groups of pills.
- Keep the banner at the top.
- Keep the statement tab below the main content.
- Keep the chatbot launcher in the lower section.

### Mobile
- Adapt spacing and sizing to the available screen width.
- Avoid horizontal overflow.
- Keep the personal identity section visually prominent.
- Preserve the distinction between the central identity hexagon and chatbot launcher.
- Ensure the chatbot popup does not obstruct important content.
- The chatbot full-view interface must occupy the available screen.

Responsive adaptation must not introduce an entirely different design concept.

## 8. ANIMATION AND PERFORMANCE RULES

- Use CSS animations or appropriate frontend animation techniques.
- Avoid unnecessary continuous animations.
- Ensure the typing/deleting sequence works reliably.
- Clean up animation timers when components unmount.
- Avoid multiple simultaneous typing loops.
- Avoid animation-related layout shifts.
- Respect reduced-motion accessibility preferences where practical.
- Ensure the chatbot popup and full-view interface have predictable open/close behavior.

## 9. COMPONENT SEPARATION

Implement the interface as logically separated components.

Suggested component responsibilities:

1. `HeroBanner` — automatic typing and deletion.
2. `ActivityPills` — informational pills surrounding the identity.
3. `IdentityHexagon` — acronym, name and aspiring title.
4. `PersonalStatement` — lower horizontal statement tab.
5. `ChatbotLauncher` — bottom hexagonal chatbot launcher.
6. `ChatbotGreeting` — automatic greeting popup.
7. `ChatbotFullView` — full-screen conversation interface.

Component separation must not alter the approved visual arrangement.

## 10. FINAL ACCEPTANCE CHECKLIST

Before considering the implementation complete, verify:

- [ ] The original layout has been preserved.
- [ ] The banner types characters automatically.
- [ ] The banner waits 10 seconds after completing each statement.
- [ ] The banner deletes characters automatically.
- [ ] The typing sequence repeats correctly.
- [ ] The activity pills remain in their intended positions.
- [ ] The central hexagon displays MJz, Mudhihir JZ and Backend Developer to Come.
- [ ] The horizontal statement tab appears below the main section.
- [ ] The chatbot greeting popup appears automatically.
- [ ] The popup can be closed.
- [ ] Closing the popup does not remove the launcher.
- [ ] The bottom chatbot launcher retains its hexagonal shape.
- [ ] Clicking the launcher opens a full-screen chat interface.
- [ ] The visitor can return to the portfolio.
- [ ] The interface works on mobile and desktop.
- [ ] No unrelated UI elements or features have been introduced.

---

**FINAL INSTRUCTION TO DEVELOPER AGENT**

Treat this document as the behavioral specification and the supplied sketch as the structural design reference.

Do not interpret this task as an opportunity to redesign the portfolio.

Your responsibility is to implement the specified interactions while preserving the original visual concept, component hierarchy and intended user experience.

If an implementation detail is not specified, choose the simplest solution that preserves the existing design rather than introducing a new feature or changing the concept.
