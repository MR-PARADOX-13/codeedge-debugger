// DebugIQ — TypeScript Types — All interfaces for the application

export type Language = 'python' | 'java' | 'c';

export type ErrorSeverity = 'error' | 'warning' | 'suggestion';

export type ToastType = 'success' | 'error' | 'info' | 'warning';

export type AnalysisStatus = 'idle' | 'loading' | 'results';

export type ResultTab = 'quickfix' | 'why' | 'learn' | 'tryagain' | 'quiz';

export type HintLevel = 0 | 1 | 2 | 3;

export interface TryAgainHint {
  level: HintLevel;
  hint: string;
}

export interface ErrorFix {
  before: string;
  after: string;
}

export interface LearnMore {
  title: string;
  description: string;
  tag: string;
}

export interface Quiz {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface ErrorResult {
  id: string;
  type: string;
  category: string;
  severity: ErrorSeverity;
  line: number;
  title: string;
  whyItHappened: string;
  fix: ErrorFix;
  rememberThis: string;
  learnMore: LearnMore;
  quiz: Quiz;
}

export interface Toast {
  id: string;
  type: ToastType;
  message: string;
}

export interface ConceptBlock {
  title: string;
  titleColor: string;
  body: string;
}

export interface LanguageData {
  name: string;
  icon: string;
  description: string;
  topBorderColor: string;
  errorTypes: string[];
  exampleCode: string;
}

export interface FeatureItem {
  icon: string;
  iconGlow: string;
  title: string;
  description: string;
  learnMore: string;
}

export interface HowItWorksStep {
  number: number;
  icon: string;
  title: string;
  description: string;
  iconGlow: string;
}

export interface NavLink {
  label: string;
  href: string;
}

export interface MockResults {
  python: ErrorResult[];
  java: ErrorResult[];
  c: ErrorResult[];
}

export interface MockCode {
  python: string;
  java: string;
  c: string;
}

export interface WhyItBrokeContent {
  concepts: ConceptBlock[];
  mentalModel: string;
}

export interface MockWhyContent {
  python: WhyItBrokeContent;
  java: WhyItBrokeContent;
  c: WhyItBrokeContent;
}

export type KeywordProblemType =
  | 'Misspelled'
  | 'Wrong Case'
  | 'Wrong Context'
  | 'Missing'
  | 'Cross-Language'
  | 'Reserved Word Misuse';

export interface KeywordIssue {
  wrong_word: string;
  should_be: string;
  problem_type: KeywordProblemType;
  line: string;
  explanation: string;
  fixed_line: string;
}

export interface KeywordReport {
  language: Language;
  summary: string;
  keywords_all_correct: boolean;
  total_keywords_scanned: number;
  total_keyword_errors: number;
  keyword_issues: KeywordIssue[];
}

export interface AnalysisResult {
  keywordReport: KeywordReport;
  code_errors: ErrorResult[];
}
