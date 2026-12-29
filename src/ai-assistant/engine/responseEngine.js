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
        record.institution,
        Number.isInteger(record.year_completed) && (language === 'sw'
          ? `alihitimu mwaka ${record.year_completed}`
          : `completed in ${record.year_completed}`),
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

function formatHigherEducation(higherEducation, language) {
  if (
    higherEducation.enrollment_status === 'currently_studying'
    && higherEducation.institution
    && higherEducation.programme
  ) {
    if (language === 'sw') {
      const startYear = Number.isInteger(higherEducation.start_year)
        ? ` tangu mwaka ${higherEducation.start_year}`
        : '';
      return `kwa sasa anasoma ${higherEducation.programme} katika ${higherEducation.institution}${startYear}`;
    }

    const startYear = Number.isInteger(higherEducation.start_year)
      ? `, starting in ${higherEducation.start_year}`
      : '';
    return `currently studying ${higherEducation.programme} at ${higherEducation.institution}${startYear}`;
  }

  return language === 'sw'
    ? 'bado haijathibitishwa'
    : 'not confirmed yet';
}

function formatProgrammingLanguages(languages, language) {
  const levels = new Map();
  for (const { name, level } of languages) {
    levels.set(level, [...(levels.get(level) ?? []), name]);
  }

  return [...levels.entries()]
    .map(([level, names]) => {
      const localizedLevel = level === 'learning' && language === 'sw'
        ? 'anazijifunza'
        : level;
      return `${names.join(', ')} (${localizedLevel})`;
    })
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
    learningTopics: [...new Set([
      ...profile.current_learning,
      ...skills.programming_languages
        .filter((item) => item.level === 'learning')
        .map((item) => item.name),
    ])].join(', '),
    professionalInterests: profile.professional_interests.join(', '),
    programmingLanguages: formatProgrammingLanguages(
      skills.programming_languages,
      language,
    ),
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
    values.higherEducationStatus = formatHigherEducation(
      education.education.higher_education,
      language,
    );
  }

  const pattern = patterns.responses[recognition.intent];
  const response = selectResponse(pattern, language, conversationCount);
  if (!response) {
    return patterns.fallback[language] ?? patterns.fallback.en;
  }

  return interpolate(response, values);
}
