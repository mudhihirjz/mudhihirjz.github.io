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

function formatInterestCategories(interests, language) {
  const categories = [
    ['technology', { en: 'Technology', sw: 'Teknolojia' }],
    ['software_engineering', { en: 'Software engineering', sw: 'Uhandisi wa programu' }],
    ['personal_growth', { en: 'Personal growth', sw: 'Maendeleo binafsi' }],
  ];

  return categories
    .filter(([key]) => Array.isArray(interests.interests[key]))
    .map(([key, labels]) => `${labels[language]}: ${interests.interests[key].join(', ')}`)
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

function formatProjects(projectData, language) {
  return projectData.projects
    .filter((project) => project.visibility === 'public')
    .map((project) => {
      const type = project.featured
        ? language === 'sw' ? 'mradi maalum' : 'featured project'
        : project.type;
      const description = language === 'sw'
        ? project.description_sw ?? project.description
        : project.description;
      const role = language === 'sw' && project.role === 'Founder / Developer'
        ? 'Mwanzilishi / Msanidi'
        : project.role;
      const status = language === 'sw' && project.status === 'experimental'
        ? 'ya majaribio'
        : project.status;
      const labels = language === 'sw'
        ? { role: 'Jukumu', technologies: 'Teknolojia', status: 'Hali' }
        : { role: 'Role', technologies: 'Technologies', status: 'Status' };

      return `${project.name} (${type}): ${description} ${labels.role}: ${role}; ${labels.technologies}: ${project.technologies.join(', ')}; ${labels.status}: ${status}`;
    })
    .join(' ');
}

function formatLocation(location, language) {
  const data = location?.location;
  if (!data) {
    return language === 'sw' ? 'Tanzania' : 'Tanzania';
  }

  const privacy = data.privacy ?? {};
  const parts = [];
  if (privacy.share_country !== false && data.country) {
    if (typeof data.country === 'string') parts.push(data.country);
  }
  if (privacy.share_city && typeof data.city === 'string') {
    parts.push(data.city);
  } else if (privacy.share_city && typeof data.public_location === 'string') {
    parts.push(data.public_location);
  }

  return parts.join(', ');
}

function formatPublicContacts(contacts, language) {
  const contact = contacts.contact;
  const details = [];
  const unavailableDetails = [];
  const label = language === 'sw'
    ? { website: 'Tovuti', github: 'Jina la GitHub', email: 'Barua pepe', linkedin: 'LinkedIn', whatsapp: 'WhatsApp' }
    : { website: 'Website', github: 'GitHub username', email: 'Email', linkedin: 'LinkedIn', whatsapp: 'WhatsApp' };

  const publicWebsite = contact.portfolio.visibility === 'public'
    ? contact.portfolio.website
    : null;
  if (publicWebsite) {
    details.push(`${label.website}: ${publicWebsite}`);
  }
  if (contact.github.visibility === 'public' && contact.github.username) {
    details.push(`${label.github}: ${contact.github.username}`);
  } else {
    unavailableDetails.push(label.github);
  }
  if (
    contact.email.visibility === 'public'
    && contact.email.status !== 'pending'
    && contact.email.address
  ) {
    details.push(`${label.email}: ${contact.email.address}`);
  } else {
    unavailableDetails.push(label.email);
  }
  if (
    contact.linkedin.visibility === 'public'
    && contact.linkedin.status !== 'pending'
    && contact.linkedin.url
  ) {
    details.push(`${label.linkedin}: ${contact.linkedin.url}`);
  } else {
    unavailableDetails.push(label.linkedin);
  }
  if (
    ['public', 'confirmed'].includes(contact.whatsapp.visibility)
    && (contact.whatsapp.number || contact.whatsapp.url)
  ) {
    details.push(`${label.whatsapp}: ${contact.whatsapp.number ?? contact.whatsapp.url}`);
  } else {
    unavailableDetails.push(label.whatsapp);
  }

  const unavailableMessage = unavailableDetails.length > 0
    ? language === 'sw'
      ? ` Bado hazijatolewa taarifa za umma za ${unavailableDetails.join(', ')}.`
      : ` No public details are currently supplied for ${unavailableDetails.join(', ')}.`
    : '';
  const portfolioInstruction = publicWebsite
    ? language === 'sw'
      ? ` Tumia taarifa zinazoonyeshwa kwenye portfolio: ${publicWebsite}`
      : ` Please use the contact information shown on the portfolio: ${publicWebsite}`
    : language === 'sw'
      ? ' Tafadhali angalia portfolio kwa mawasiliano ya umma.'
      : ' Please check the portfolio for public contact details.';

  if (details.length === 0) {
    return language === 'sw'
      ? `Hakuna mawasiliano ya umma yaliyotolewa.${portfolioInstruction}`
      : `No public contact details are available.${portfolioInstruction}`;
  }

  return `${details.join('; ')}.${unavailableMessage}${portfolioInstruction}`;
}

function formatAvailability(status, language) {
  if (status === 'pending_confirmation') {
    return language === 'sw' ? 'bado haijathibitishwa' : 'not yet confirmed';
  }
  if (status === 'confirmed') {
    return language === 'sw' ? 'imethibitishwa' : 'confirmed';
  }
  return status;
}

export function generateResponse({
  recognition,
  language,
  context,
  identity,
  patterns,
  profile,
  contacts,
  education,
  projects,
  skills,
  interests,
  location,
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
    educationSummary: education?.education
      ? (language === 'sw'
        ? 'Alipata Form Six Division I, points 8; anaendelea kuthibitishwa masomo ya juu.'
        : 'He completed Form Six with Division I and 8 points; his current higher education is SUZA BSc Computer Science.')
      : '',
    country: formatLocation(location, language),
  };

  if (['skills', 'skills_technology', 'technology'].includes(recognition.intent)) {
    values.topics = skills.topics_displayed.join(', ');
  } else if (recognition.intent === 'interests') {
    values.topics = interests.topics_displayed.join(', ');
    values.categorizedInterests = formatInterestCategories(interests, language);
  } else if (recognition.intent === 'programming') {
    values.topics = skills.topics_displayed.join(', ');
  } else if (['education', 'education_background'].includes(recognition.intent)) {
    values.academicHistory = formatAcademicHistory(
      education.education.academic_history,
      language,
    ) || (language === 'sw' ? 'hakuna rekodi zilizowahi kutolewa' : 'no previously shared record');
    values.higherEducationStatus = formatHigherEducation(
      education.education.higher_education,
      language,
    );
  } else if (['projects', 'project_portfolio_overview'].includes(recognition.intent)) {
    values.projectDetails = formatProjects(projects, language)
      || (language === 'sw' ? 'hakuna miradi ya umma iliyoorodheshwa' : 'no public projects are listed');
  } else if (['contact', 'contact_information'].includes(recognition.intent)) {
    values.publicContactDetails = formatPublicContacts(contacts, language);
  } else if (['professional_opportunities', 'availability_opportunities'].includes(recognition.intent)) {
    values.internshipAvailability = formatAvailability(
      contacts.contact.professional_opportunities.internship.availability,
      language,
    );
    values.collaborationAvailability = formatAvailability(
      contacts.contact.professional_opportunities.collaboration.availability,
      language,
    );
  }

  const responseIntent = recognition.intent;
  const pattern = patterns.responses[responseIntent];
  const response = selectResponse(pattern, language, conversationCount);
  if (!response) {
    return patterns.fallback[language] ?? patterns.fallback.en;
  }

  return interpolate(response, values);
}
