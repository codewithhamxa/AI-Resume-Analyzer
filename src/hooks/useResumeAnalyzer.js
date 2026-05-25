import { useMemo, useState } from 'react';
import { sampleJobDescription, sampleResumeText } from '../data/sampleResume';
import { extractTextFromFile, initialResumeData, parseResumeText } from '../utils/parser';
import { analyzeResume } from '../utils/scoring';
import { matchKeywords } from '../utils/keywordMatching';

export function useResumeAnalyzer() {
  const [resumeData, setResumeData] = useState(initialResumeData);
  const [jobDescription, setJobDescription] = useState(sampleJobDescription.trim());
  const [fileName, setFileName] = useState('');
  const [isParsing, setIsParsing] = useState(false);
  const [error, setError] = useState('');

  const keywordMatch = useMemo(
    () => matchKeywords(resumeData, jobDescription),
    [resumeData, jobDescription],
  );

  const analysis = useMemo(
    () => analyzeResume(resumeData, jobDescription.trim() ? keywordMatch.matchPercentage : null),
    [resumeData, jobDescription, keywordMatch.matchPercentage],
  );

  async function handleFile(file) {
    setError('');
    setIsParsing(true);
    try {
      const text = await extractTextFromFile(file);
      const parsed = parseResumeText(text);
      setResumeData(parsed);
      setFileName(file.name);
    } catch (caughtError) {
      setError(caughtError.message || 'We could not parse this resume. Try another PDF or DOCX file.');
    } finally {
      setIsParsing(false);
    }
  }

  function loadSampleResume() {
    setError('');
    setFileName('sample-resume.txt');
    setResumeData(parseResumeText(sampleResumeText));
  }

  function resetResume() {
    setResumeData(initialResumeData);
    setFileName('');
    setError('');
  }

  return {
    resumeData,
    analysis,
    keywordMatch,
    jobDescription,
    setJobDescription,
    fileName,
    isParsing,
    error,
    handleFile,
    loadSampleResume,
    resetResume,
  };
}
