const STOP_WORDS = new Set([
  'and',
  'the',
  'with',
  'for',
  'you',
  'are',
  'our',
  'will',
  'this',
  'that',
  'from',
  'have',
  'has',
  'using',
  'role',
  'team',
  'work',
  'strong',
  'experience',
  'skills',
  'ability',
  'plus',
]);

const TECH_KEYWORDS = [
  'React',
  'JavaScript',
  'TypeScript',
  'Node.js',
  'Express.js',
  'MongoDB',
  'PostgreSQL',
  'SQL',
  'Tailwind CSS',
  'REST APIs',
  'GraphQL',
  'AWS',
  'Docker',
  'Kubernetes',
  'Git',
  'Jest',
  'Cypress',
  'Vite',
  'Recharts',
  'Accessibility',
  'Performance Optimization',
  'Data Visualization',
  'Machine Learning',
  'Python',
  'Java',
  'Figma',
];

export function matchKeywords(resumeData, jobDescription = '') {
  const resumeSource = `${resumeData.rawText || ''} ${resumeData.skills.join(' ')}`;
  const jobKeywords = extractKeywords(jobDescription);
  const resumeKeywords = extractKeywords(resumeSource);
  const resumeSet = new Set(resumeKeywords.map(normalizeKeyword));

  const matchedKeywords = jobKeywords.filter((keyword) => resumeSet.has(normalizeKeyword(keyword)));
  const missingKeywords = jobKeywords.filter((keyword) => !resumeSet.has(normalizeKeyword(keyword)));
  const matchPercentage = jobKeywords.length
    ? Math.round((matchedKeywords.length / jobKeywords.length) * 100)
    : 0;

  return {
    matchPercentage,
    matchedKeywords,
    missingKeywords,
    resumeKeywords,
    jobKeywords,
    recommendation: buildRecommendation(matchPercentage, missingKeywords),
    chartData: [
      { name: 'Matched', value: matchedKeywords.length },
      { name: 'Missing', value: missingKeywords.length },
    ],
  };
}

export function extractKeywords(text = '') {
  const discoveredTech = TECH_KEYWORDS.filter((keyword) =>
    new RegExp(`\\b${escapeRegex(keyword)}\\b`, 'i').test(text),
  );

  const phraseMatches = text
    .match(/\b[A-Za-z][A-Za-z+#.]{2,}(?:\s[A-Za-z][A-Za-z+#.]{2,})?\b/g)
    ?.map((word) => word.trim())
    .filter((word) => {
      const normalized = normalizeKeyword(word);
      return normalized.length > 2 && !STOP_WORDS.has(normalized) && !/^\d+$/.test(normalized);
    }) ?? [];

  return [...new Set([...discoveredTech, ...phraseMatches])]
    .filter((keyword) => keyword.length <= 32)
    .slice(0, 28);
}

function buildRecommendation(score, missingKeywords) {
  if (!missingKeywords.length) {
    return 'Excellent alignment. Keep the keywords natural and support them with achievements.';
  }

  if (score >= 75) {
    return `Good match. Add ${missingKeywords.slice(0, 3).join(', ')} where they honestly reflect your experience.`;
  }

  if (score >= 45) {
    return `Moderate match. Prioritize ${missingKeywords.slice(0, 5).join(', ')} in skills, projects, and experience bullets.`;
  }

  return `Low alignment. Rework the resume around the target role and add evidence for ${missingKeywords.slice(0, 5).join(', ')} if applicable.`;
}

function normalizeKeyword(keyword) {
  return keyword.toLowerCase().replace(/[^a-z0-9+#.]/g, '');
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
