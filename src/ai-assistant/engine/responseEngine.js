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

function formatSkillCategories(skills, language) {
  const categories = [
    ['programming_languages', { en: 'Programming languages', sw: 'Lugha za programu' }],
    ['backend_technologies', { en: 'Backend technologies', sw: 'Teknolojia za backend' }],
    ['databases', { en: 'Databases', sw: 'Hifadhidata' }],
    ['frontend_technologies', { en: 'Frontend technologies', sw: 'Teknolojia za frontend' }],
    ['desktop_frameworks', { en: 'Desktop frameworks', sw: 'Frameworks za desktop' }],
    ['tools_and_platforms', { en: 'Tools and platforms', sw: 'Zana na majukwaa' }],
  ];

  return categories
    .flatMap(([key, labels]) => {
      const items = skills[key];
      if (!Array.isArray(items) || items.length === 0) return [];

      const levels = new Map();
      for (const item of items) {
        const name = item.language ? `${item.name} (${item.language})` : item.name;
        levels.set(item.level, [...(levels.get(item.level) ?? []), name]);
      }

      return [...levels.entries()].map(([level, names]) => {
        const localizedLevel = level === 'learning' && language === 'sw'
          ? 'anazijifunza'
          : level;
        return `${labels[language]} (${localizedLevel}): ${names.join(', ')}`;
      });
    })
    .join('; ');
}

function getLearningSkills(skills) {
  const categories = [
    'programming_languages',
    'backend_technologies',
    'databases',
    'frontend_technologies',
    'desktop_frameworks',
    'tools_and_platforms',
  ];
  return categories.flatMap((category) => (
    Array.isArray(skills[category])
      ? skills[category]
        .filter((item) => item.level === 'learning')
        .map((item) => item.name)
      : []
  ));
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
      ...getLearningSkills(skills),
    ])].join(', '),
    professionalInterests: profile.professional_interests.join(', '),
    programmingLanguages: formatProgrammingLanguages(
      skills.programming_languages,
      language,
    ),
    categorizedSkills: formatSkillCategories(skills, language),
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
