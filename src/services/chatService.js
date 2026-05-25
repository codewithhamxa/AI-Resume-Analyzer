export function generateBotReply(message, resumeData, analysis, keywordMatch) {
  const text = message.toLowerCase();
  const weakAreas = analysis?.weaknesses?.slice(0, 3) ?? [];
  const missingKeywords = keywordMatch?.missingKeywords?.slice(0, 6) ?? [];

  if (!resumeData?.rawText) {
    return 'Upload a resume or load the sample resume first. Once I can see the resume content, I can give targeted feedback about structure, ATS keywords, and impact statements.';
  }

  if (text.includes('ats')) {
    return `Your ATS readiness is strongest when section headings are simple and keywords mirror the job description. I would keep headings like Skills, Experience, Projects, and Education, then add missing keywords such as ${missingKeywords.join(', ') || 'role-specific tools from the job description'} where they fit naturally.`;
  }

  if (text.includes('skill') || text.includes('add')) {
    return `Based on your resume, your skills section has ${resumeData.skills.length} detected skills. Add only skills you can defend in an interview. The highest-priority additions from the job description are: ${missingKeywords.join(', ') || 'none right now; your keyword coverage looks solid'}.`;
  }

  if (text.includes('project')) {
    return 'Improve project descriptions by using this pattern: built what, with which stack, for whom, and what changed. Example: "Built a React analytics dashboard with Recharts that reduced weekly reporting time by 35%."';
  }

  if (text.includes('score') || text.includes('quality')) {
    return `Your current resume score is ${analysis?.score ?? 0}/100. The biggest upgrades would be: ${weakAreas.join(' ')} Focus on measurable outcomes and job-specific keywords first.`;
  }

  if (text.includes('improve') || text.includes('better')) {
    return `The fastest improvements are: ${weakAreas.join(' ')} I would also add quantified impact to experience bullets and make sure your strongest technologies appear in both Skills and project descriptions.`;
  }

  return `I reviewed the resume context. My recommendation is to strengthen impact metrics, keep the formatting ATS-friendly, and tailor the wording toward the job description. Current focus areas: ${weakAreas.join(' ') || 'keyword alignment and concise project outcomes.'}`;
}
