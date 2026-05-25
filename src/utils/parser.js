import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.mjs?url';
import mammoth from 'mammoth/mammoth.browser';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

const SECTION_ALIASES = {
  skills: [
    'skills',
    'technical skills',
    'core skills',
    'key skills',
    'technologies',
    'tools and technologies',
  ],
  education: [
    'education',
    'academic background',
    'academics',
    'qualification',
    'qualifications',
  ],
  experience: [
    'experience',
    'experiance',
    'work experience',
    'professional experience',
    'employment',
    'employment history',
    'career history',
    'internship experience',
  ],
  projects: [
    'projects',
    'academic projects',
    'personal projects',
    'selected projects',
    'project experience',
    'portfolio',
  ],
  certifications: [
    'certifications',
    'certificates',
    'licenses',
    'courses',
    'training',
  ],
};

const SECTION_SEQUENCE = Object.values(SECTION_ALIASES)
  .flat()
  .sort((first, second) => second.length - first.length);

const SECTION_BOUNDARY_TERMS = [
  ...new Set(
    SECTION_SEQUENCE.flatMap((alias) => [
      toTitleCase(alias),
      alias.toUpperCase(),
    ]),
  ),
].sort((first, second) => second.length - first.length);

const SECTION_LOOKUP = Object.entries(SECTION_ALIASES).reduce((lookup, [key, aliases]) => {
  aliases.forEach((alias) => {
    lookup.set(normalizeHeading(alias), key);
  });
  return lookup;
}, new Map());

const SOCIAL_REGEX = /(https?:\/\/(?:www\.)?(linkedin\.com\/[^\s,]+|github\.com\/[^\s,]+))/gi;

export const initialResumeData = {
  fullName: '',
  email: '',
  phone: '',
  skills: [],
  education: [],
  experience: [],
  projects: [],
  certifications: [],
  socialLinks: [],
  rawText: '',
};

export async function extractTextFromFile(file) {
  const extension = file.name.split('.').pop()?.toLowerCase();

  if (extension === 'pdf') {
    return extractPdfText(file);
  }

  if (extension === 'docx') {
    return extractDocxText(file);
  }

  throw new Error('Unsupported file type. Please upload a PDF or DOCX resume.');
}

async function extractPdfText(file) {
  const buffer = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: buffer }).promise;
  const pageTexts = [];

  for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
    const page = await pdf.getPage(pageNumber);
    const content = await page.getTextContent();
    pageTexts.push(groupPdfItemsByLine(content.items));
  }

  return pageTexts.join('\n');
}

async function extractDocxText(file) {
  const buffer = await file.arrayBuffer();
  const result = await mammoth.extractRawText({ arrayBuffer: buffer });
  return result.value;
}

export function parseResumeText(rawText = '') {
  const text = normalizeText(rawText);
  const lines = text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);

  const sections = collectSections(lines);
  const email = text.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i)?.[0] ?? '';
  const phone = text.match(/(?:\+?\d{1,3}[-.\s]?)?(?:\(?\d{3}\)?[-.\s]?)\d{3}[-.\s]?\d{4}/)?.[0] ?? '';
  const socialLinks = [...text.matchAll(SOCIAL_REGEX)].map((match) => match[1].replace(/[),.]$/, ''));

  return {
    fullName: inferName(lines, email),
    email,
    phone,
    skills: parseSkills(sections.skills, text),
    education: cleanBullets(sections.education),
    experience: cleanBullets(sections.experience),
    projects: cleanBullets(sections.projects),
    certifications: cleanBullets(sections.certifications),
    socialLinks: [...new Set(socialLinks)],
    rawText: text,
  };
}

function normalizeText(text) {
  const withNormalizedBreaks = text
    .replace(/\r/g, '\n')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n');

  // Some PDFs extract as one long paragraph. Add reliable boundaries before common resume headings.
  const headingBoundaryPattern = new RegExp(
    `\\b(${SECTION_BOUNDARY_TERMS.map(escapeRegex).join('|')})\\b\\s*:?`,
    'g',
  );

  return withNormalizedBreaks
    .replace(headingBoundaryPattern, '\n$1\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function groupPdfItemsByLine(items) {
  const rows = [];

  items.forEach((item) => {
    const text = item.str?.trim();
    if (!text) return;

    const y = Math.round(item.transform?.[5] ?? 0);
    const x = item.transform?.[4] ?? 0;
    const existingRow = rows.find((row) => Math.abs(row.y - y) <= 3);

    if (existingRow) {
      existingRow.items.push({ x, text });
    } else {
      rows.push({ y, items: [{ x, text }] });
    }
  });

  return rows
    .sort((first, second) => second.y - first.y)
    .map((row) =>
      row.items
        .sort((first, second) => first.x - second.x)
        .map((item) => item.text)
        .join(' '),
    )
    .join('\n');
}

function inferName(lines, email) {
  const candidate = lines.find((line) => {
    const lower = line.toLowerCase();
    return (
      line.length <= 60 &&
      !lower.includes('@') &&
      !lower.includes('linkedin') &&
      !lower.includes('github') &&
      !/\d{3}/.test(line)
    );
  });

  if (candidate) return candidate.replace(/[|•]/g, '').trim();
  return email ? email.split('@')[0].replace(/[._-]/g, ' ') : '';
}

function collectSections(lines) {
  const sections = {
    skills: [],
    education: [],
    experience: [],
    projects: [],
    certifications: [],
  };
  let activeSection = null;

  lines.forEach((line) => {
    const headingMatch = matchSectionHeading(line);

    if (headingMatch) {
      activeSection = headingMatch.key;
      if (headingMatch.remainder) {
        sections[activeSection].push(headingMatch.remainder);
      }
      return;
    }

    if (activeSection) {
      sections[activeSection].push(line);
    }
  });

  return sections;
}

function matchSectionHeading(line) {
  const cleanLine = line.replace(/^[^\w]+/, '').trim();
  const headingOnly = normalizeHeading(cleanLine);

  if (SECTION_LOOKUP.has(headingOnly)) {
    return { key: SECTION_LOOKUP.get(headingOnly), remainder: '' };
  }

  for (const alias of SECTION_SEQUENCE) {
    const pattern = new RegExp(`^${escapeRegex(alias)}\\s*[:\\-–|]?\\s*(.*)$`, 'i');
    const match = cleanLine.match(pattern);
    if (!match) continue;

    const remainder = match[1]?.trim() ?? '';
    const looksLikeHeadingWithContent = !remainder || remainder.length <= 140;

    if (looksLikeHeadingWithContent) {
      return {
        key: SECTION_LOOKUP.get(normalizeHeading(alias)),
        remainder,
      };
    }
  }

  return null;
}

function parseSkills(skillLines, fullText) {
  const source = skillLines.length ? skillLines.join(', ') : fullText;
  const knownSkills = [
    'React',
    'JavaScript',
    'TypeScript',
    'Node.js',
    'Express.js',
    'MongoDB',
    'SQL',
    'PostgreSQL',
    'Python',
    'Java',
    'AWS',
    'Docker',
    'Kubernetes',
    'Tailwind CSS',
    'CSS',
    'HTML',
    'REST APIs',
    'GraphQL',
    'Git',
    'Vite',
    'Jest',
    'Cypress',
    'Figma',
    'Recharts',
    'Machine Learning',
    'Data Analysis',
  ];

  const commaSkills = source
    .split(/[,|•\n]/)
    .map((item) => item.replace(/^[-–]\s*/, '').trim())
    .filter((item) => item.length > 1 && item.length < 35);

  const detected = knownSkills.filter((skill) => new RegExp(`\\b${escapeRegex(skill)}\\b`, 'i').test(fullText));
  return [...new Set([...commaSkills, ...detected])].slice(0, 30);
}

function cleanBullets(lines) {
  return lines
    .flatMap((line) => splitSectionLine(line))
    .map((line) => line.replace(/^[-•*–]\s*/, '').trim())
    .filter((line) => line.length > 2)
    .slice(0, 12);
}

function splitSectionLine(line) {
  return line
    .split(/\s*(?:[•*]|(?=\s-\s)|(?=\s–\s))\s*/g)
    .map((item) => item.trim())
    .filter(Boolean);
}

function normalizeHeading(value) {
  return value
    .toLowerCase()
    .replace(/[^a-z\s]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function toTitleCase(value) {
  return value.replace(/\b\w/g, (character) => character.toUpperCase());
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
