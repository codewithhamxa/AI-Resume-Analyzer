const FACTORS = [
  { key: 'contact', label: 'Contact information', weight: 12 },
  { key: 'skills', label: 'Skills quality', weight: 14 },
  { key: 'experience', label: 'Experience depth', weight: 14 },
  { key: 'projects', label: 'Project quality', weight: 12 },
  { key: 'education', label: 'Education', weight: 8 },
  { key: 'certifications', label: 'Certifications', weight: 8 },
  { key: 'ats', label: 'ATS optimization', weight: 12 },
  { key: 'keywords', label: 'Keyword relevancy', weight: 8 },
  { key: 'completeness', label: 'Completeness', weight: 6 },
  { key: 'readability', label: 'Readability', weight: 6 },
];

export function analyzeResume(resumeData, keywordScore = null) {
  const raw = resumeData.rawText || '';
  const measurableHits = (raw.match(/\b\d+%?|\b\d{2,}\+|\$\d+/g) || []).length;
  const actionVerbHits = (raw.match(/\b(built|created|improved|reduced|led|designed|launched|automated|optimized)\b/gi) || []).length;
  const hasBullets = /[-•*]\s/.test(raw);

  const factorScores = {
    contact: scoreBoolean(resumeData.fullName) + scoreBoolean(resumeData.email) + scoreBoolean(resumeData.phone) + scoreBoolean(resumeData.socialLinks.length),
    skills: scaled(resumeData.skills.length, 4, 12),
    experience: scaled(resumeData.experience.length, 2, 8),
    projects: scaled(resumeData.projects.length + measurableHits, 2, 8),
    education: resumeData.education.length ? 100 : 30,
    certifications: resumeData.certifications.length ? Math.min(100, 55 + resumeData.certifications.length * 20) : 35,
    ats: scoreAts(raw, hasBullets),
    keywords: keywordScore ?? scaled(resumeData.skills.length, 5, 14),
    completeness: scaled(
      [
        resumeData.fullName,
        resumeData.email,
        resumeData.phone,
        resumeData.skills.length,
        resumeData.experience.length,
        resumeData.education.length,
        resumeData.projects.length,
      ].filter(Boolean).length,
      4,
      7,
    ),
    readability: scoreReadability(raw, actionVerbHits),
  };

  factorScores.contact = Math.min(100, factorScores.contact * 25);

  const breakdown = FACTORS.map((factor) => ({
    ...factor,
    score: Math.round(factorScores[factor.key]),
    weighted: Math.round((factorScores[factor.key] * factor.weight) / 100),
  }));

  const score = Math.round(
    breakdown.reduce((sum, item) => sum + (item.score * item.weight) / 100, 0),
  );

  return {
    score,
    breakdown,
    strengths: buildStrengths(resumeData, factorScores, measurableHits),
    weaknesses: buildWeaknesses(resumeData, factorScores, measurableHits),
    suggestions: buildSuggestions(resumeData, factorScores, keywordScore, measurableHits),
  };
}

function scoreBoolean(value) {
  return value ? 1 : 0;
}

function scaled(value, low, high) {
  if (value <= low) return Math.max(20, (value / low) * 65);
  if (value >= high) return 100;
  return 65 + ((value - low) / (high - low)) * 35;
}

function scoreAts(text, hasBullets) {
  let score = 55;
  if (hasBullets) score += 12;
  if (/skills/i.test(text)) score += 8;
  if (/experience|projects/i.test(text)) score += 10;
  if (!/(table|header|footer)/i.test(text)) score += 8;
  if (text.length > 900) score += 7;
  return Math.min(100, score);
}

function scoreReadability(text, actionVerbHits) {
  const sentences = text.split(/[.!?]\s/).filter(Boolean);
  const averageLength = sentences.length ? text.split(/\s+/).length / sentences.length : 35;
  let score = 78;
  if (averageLength > 28) score -= 12;
  if (averageLength < 18) score += 7;
  if (actionVerbHits >= 4) score += 10;
  return Math.max(35, Math.min(100, score));
}

function buildStrengths(data, factors, measurableHits) {
  const strengths = [];
  if (factors.contact >= 75) strengths.push('Contact information is easy for recruiters to find.');
  if (data.skills.length >= 8) strengths.push('Strong technical skills section detected.');
  if (data.projects.length >= 2) strengths.push('Good project portfolio with relevant examples.');
  if (measurableHits >= 2) strengths.push('Measurable achievements improve credibility.');
  if (data.certifications.length) strengths.push('Certifications add professional validation.');
  return strengths.length ? strengths : ['Resume has a useful foundation and can improve quickly with more detail.'];
}

function buildWeaknesses(data, factors, measurableHits) {
  const weaknesses = [];
  if (!data.phone || !data.email) weaknesses.push('Add complete contact information.');
  if (data.skills.length < 6) weaknesses.push('Add more technical skills relevant to the target role.');
  if (!data.experience.length) weaknesses.push('Include internships, freelance work, or professional experience.');
  if (data.projects.length < 2) weaknesses.push('Add stronger project descriptions with tools, scope, and outcomes.');
  if (!data.certifications.length) weaknesses.push('Add certifications to improve credibility.');
  if (measurableHits < 2) weaknesses.push('Include quantified achievements, metrics, or impact statements.');
  if (factors.ats < 75) weaknesses.push('Improve ATS structure with clear section headings and keyword-rich bullets.');
  return weaknesses;
}

function buildSuggestions(data, factors, keywordScore, measurableHits) {
  const suggestions = [];
  if (keywordScore !== null && keywordScore < 70) {
    suggestions.push('Tailor the resume to the job description by adding missing high-value keywords naturally in skills, experience, and projects.');
  }
  if (measurableHits < 3) {
    suggestions.push('Rewrite project and experience bullets with measurable outcomes such as percentage improvements, user counts, revenue, or time saved.');
  }
  if (data.projects.length) {
    suggestions.push('For each project, mention the problem, your technical decisions, and the business or user impact.');
  }
  if (data.skills.length < 10) {
    suggestions.push('Group skills by category so recruiters can scan languages, frameworks, databases, tools, and cloud platforms quickly.');
  }
  if (factors.readability < 78) {
    suggestions.push('Shorten long sentences and start bullets with direct action verbs to improve readability.');
  }
  return suggestions.slice(0, 5);
}
