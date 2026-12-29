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

function formatAcademicHistory(history, language) {
  return history
    .filter((record) => record.status === 'previously_provided')
    .map((record) => {
      const details = [
        `${record.qualification} (${record.level})`,
        record.combination && (language === 'sw'
          ? `combination ya ${record.combination}`
          : `${record.combination} combination`),
        record.division,
        Number.isFinite(record.points) && (language === 'sw'
          ? `pointi ${record.points}`
          : `${record.points} points`),
        Array.isArray(record.grades) && (language === 'sw'
          ? `alama ${record.grades.join(', ')}`
          : `grades ${record.grades.join(', ')}`),
      ];
      return details.filter(Boolean).join(', ');
    })
    .join('; ');
}

function formatUniversityInterests(universities) {
  return universities
    .filter((university) => university.status === 'previously_selected')
    .map((university) => `${university.institution} (${university.programme})`)
    .join('; ');
}

export function generateResponse({
  recognition,
  language,
  context,
  identity,
  patterns,
  profile,
  education,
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
    professionalTitle: typeof profile.professional_title === 'string'
      ? profile.professional_title
      : profile.professional_title?.status === 'confirmed'
        ? profile.professional_title.value
        : profile.portfolio_title,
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
  } else if (recognition.intent === 'education') {
    values.academicHistory = formatAcademicHistory(
      education.education.academic_history,
      language,
    ) || (language === 'sw' ? 'hakuna rekodi zilizowahi kutolewa' : 'no previously shared record');
    values.universityInterests = formatUniversityInterests(
      education.education.university_interests,
    ) || (language === 'sw' ? 'hakuna chuo kilichochaguliwa kilichorekodiwa' : 'no selected institutions on record');
  }

  const pattern = patterns.responses[recognition.intent];
  const response = selectResponse(pattern, language, conversationCount);
  if (!response) {
    return patterns.fallback[language] ?? patterns.fallback.en;
  }

  return interpolate(response, values);
}
