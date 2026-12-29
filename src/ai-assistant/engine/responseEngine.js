function interpolate(template, values) {
  return template.replace(/\{(\w+)\}/g, (placeholder, key) => values[key] ?? placeholder);
}

function selectResponse(pattern, language, variationIndex) {
  const localized = pattern?.[language] ?? pattern?.en;
  if (Array.isArray(localized)) {
    return localized[variationIndex % localized.length];
  }
  return localized;
}

export function generateResponse({
  recognition,
  language,
  context,
  identity,
  patterns,
  profile,
  skills,
  interests,
  conversationCount = 0,
}) {
  if (recognition.needsClarification) {
    return patterns.clarification[language] ?? patterns.clarification.en;
  }

  if (recognition.intent === 'unknown') {
    return patterns.fallback[language] ?? patterns.fallback.en;
  }

  if (recognition.intent === 'follow_up' && !context.previousIntent) {
    return patterns.follow_up_without_context[language]
      ?? patterns.follow_up_without_context.en;
  }

  const values = {
    assistantName: identity.assistant.name,
    careerGoal: profile.career_goal[language],
    portfolioTitle: profile.portfolio_title,
    professionalTitle: profile.professional_title,
    professionalFocus: profile.professional_focus[language],
    learningTopics: profile.current_learning.join(', '),
    professionalInterests: profile.professional_interests.join(', '),
    proficiencyStatus: skills.proficiency_status[language],
    topics: '',
    transparency: identity.assistant.transparency,
  };

  if (recognition.intent === 'skills' || recognition.intent === 'technology') {
    values.topics = skills.topics_displayed.join(', ');
  } else if (recognition.intent === 'interests') {
    values.topics = interests.topics_displayed.join(', ');
  } else if (recognition.intent === 'programming') {
    values.topics = skills.topics_displayed.join(', ');
  }

  const pattern = patterns.responses[recognition.intent];
  const response = selectResponse(pattern, language, conversationCount);
  if (!response) {
    return patterns.fallback[language] ?? patterns.fallback.en;
  }

  return interpolate(response, values);
}
