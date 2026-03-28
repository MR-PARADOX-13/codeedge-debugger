// DebugIQ — Error Analyzer — Detect all possible errors in code

import type { Language, ErrorResult, ErrorSeverity, KeywordReport, KeywordIssue, AnalysisResult } from './types';

interface ErrorPattern {
  pattern: RegExp;
  type: string;
  category: string;
  severity: ErrorSeverity;
  getTitle: (match: RegExpMatchArray, line: number) => string;
  getWhyItHappened: (match: RegExpMatchArray) => string;
  getFix: (match: RegExpMatchArray, fullLine: string) => { before: string; after: string };
  getRememberThis: () => string;
  getLearnMore: () => { title: string; description: string; tag: string };
  getQuiz: () => { question: string; options: string[]; correctIndex: number; explanation: string };
  // Optional secondary check for complex "keen" analysis
  validate?: (match: RegExpMatchArray, line: string, fullCode: string) => boolean;
}

// ─── KEYWORD DICTIONARIES ───────────────────────────────────────────────────
const PYTHON_KEYWORDS = [
  'False', 'None', 'True', 'and', 'as', 'assert', 'async', 'await', 'break',
  'class', 'continue', 'def', 'del', 'elif', 'else', 'except', 'finally',
  'for', 'from', 'global', 'if', 'import', 'in', 'is', 'lambda', 'nonlocal',
  'not', 'or', 'pass', 'print', 'raise', 'return', 'try', 'while', 'with', 'yield'
];

const JAVA_KEYWORDS = [
  'abstract', 'assert', 'boolean', 'break', 'byte', 'case', 'catch', 'char',
  'class', 'const', 'continue', 'default', 'do', 'double', 'else', 'enum',
  'extends', 'final', 'finally', 'float', 'for', 'goto', 'if', 'implements',
  'import', 'instanceof', 'int', 'interface', 'long', 'native', 'new',
  'package', 'private', 'protected', 'public', 'return', 'short', 'static',
  'strictfp', 'super', 'switch', 'synchronized', 'this', 'throw', 'throws',
  'transient', 'try', 'var', 'void', 'volatile', 'while'
];

const C_KEYWORDS = [
  'auto', 'break', 'case', 'char', 'const', 'continue', 'default', 'do',
  'double', 'else', 'enum', 'extern', 'float', 'for', 'goto', 'if', 'inline',
  'int', 'long', 'register', 'restrict', 'return', 'short', 'signed',
  'sizeof', 'static', 'struct', 'switch', 'typedef', 'union', 'unsigned',
  'void', 'volatile', 'while'
];

const ALL_KEYWORDS: Record<Language, string[]> = {
  python: PYTHON_KEYWORDS,
  java: JAVA_KEYWORDS,
  c: C_KEYWORDS
};

const COMMON_TYPOS: Record<string, string> = {
  'deff': 'def', 'defn': 'def', 'DEF': 'def',
  'retun': 'return', 'retrn': 'return', 'retur': 'return', 'Return': 'return',
  'improt': 'import', 'impotr': 'import', 'Import': 'import',
  'calss': 'class', 'clas': 'class', 'Class': 'class',
  'whlie': 'while', 'whil': 'while', 'While': 'while',
  'pritn': 'print', 'prnt': 'print', 'prntf': 'printf', 'scnf': 'scanf',
  'pubic': 'public', 'publc': 'public', 'Public': 'public',
  'statc': 'static', 'Static': 'static', 'viod': 'void', 'Void': 'void',
  'integr': 'int', 'Int': 'int', 'INT': 'int',
  'els': 'else', 'iff': 'if', 'fore': 'for', 'For': 'for',
  'breck': 'break', 'continu': 'continue',
  'finaly': 'finally', 'excpet': 'except',
  'eles': 'else', 'incude': 'include', 'mainn': 'main', 'pyhton': 'python',
  'true': 'True', 'false': 'False', 'none': 'None' // Python casing
};

/**
 * Simple Levenshtein distance for fuzzy matching.
 */
function getEditDistance(a: string, b: string): number {
  if (a.length === 0) return b.length;
  if (b.length === 0) return a.length;
  const matrix = [];
  for (let i = 0; i <= b.length; i++) matrix[i] = [i];
  for (let j = 0; j <= a.length; j++) matrix[0][j] = j;
  for (let i = 1; i <= b.length; i++) {
    for (let j = 1; j <= a.length; j++) {
      if (b.charAt(i - 1) === a.charAt(j - 1)) {
        matrix[i][j] = matrix[i - 1][j - 1];
      } else {
        matrix[i][j] = Math.min(matrix[i - 1][j - 1] + 1, Math.min(matrix[i][j - 1] + 1, matrix[i - 1][j] + 1));
      }
    }
  }
  return matrix[b.length][a.length];
}

/**
 * Performs a strict word-by-word keyword validation scan.
 */
export function analyzeKeywordHealth(code: string, language: Language): KeywordReport {
  const lines = code.split('\n');
  const issues: KeywordIssue[] = [];
  const validKeywords = ALL_KEYWORDS[language];
  const otherLanguages = (Object.keys(ALL_KEYWORDS) as Language[]).filter(l => l !== language);

  let keywordsScanned = 0;

  lines.forEach((lineText, lineIdx) => {
    // Strip comments for keyword scanning
    const cleanLine = lineText.split(language === 'python' ? '#' : '//')[0];
    const words = cleanLine.match(/\b\w+\b/g) || [];

    words.forEach(word => {
      // Skip very short words (<=2 chars) from fuzzy matching to avoid false positives on 'it', 'at', etc.
      if (word.length <= 2) return;

      // 1. Cross-Language Contamination
      // ... (already implemented)
      for (const otherLang of otherLanguages) {
        if (ALL_KEYWORDS[otherLang].includes(word) && !validKeywords.includes(word)) {
          // Check if it's a common word like 'in' or 'as' that might overlap but is actually an error in context
          // Python's 'def' used in Java is a definite error.
          const isError = (language === 'java' && word === 'def') || 
                          (language === 'java' && word === 'elif') || 
                          (language === 'java' && word === 'None') ||
                          (language === 'python' && ['public', 'private', 'static', 'void', 'new'].includes(word));
          
          if (isError) {
            issues.push({
              wrong_word: word,
              should_be: 'N/A (Remove or change variable name)',
              problem_type: 'Cross-Language',
              line: `Line ${lineIdx + 1}`,
              explanation: `Found ${otherLang} keyword '${word}' in ${language} code. This often causes confusing syntax errors.`,
              fixed_line: lineText // Hard to auto-fix cross-lang contamination without knowing user intent
            });
            return;
          }
        }
      }

      // 2. Misspelled Keywords (Fuzzy Logic)
      if (!validKeywords.includes(word)) {
        for (const valid of validKeywords) {
          const distance = getEditDistance(word, valid);
          // Distance of 1 is always a typo. Distance of 2 is a typo for longer words.
          if (distance === 1 || (distance === 2 && word.length > 5)) {
            issues.push({
              wrong_word: word,
              should_be: valid,
              problem_type: 'Misspelled',
              line: `Line ${lineIdx + 1}`,
              explanation: `The word '${word}' looks like a misspelling of the keyword '${valid}'.`,
              fixed_line: lineText.replace(word, valid)
            });
            return;
          }
        }
      }

      // 3. Wrong Casing logic... (already implemented below)

      // 3.5 Reserved Word Misuse (Variables/Functions named as Keywords)
      const isReservedMisuse = (
        (language === 'python' && new RegExp(`\\b${word}\\s*=`).test(lineText)) ||
        (language !== 'python' && new RegExp(`\\b(int|float|double|char|long|void|public|static)\\s+${word}\\b`).test(lineText))
      );

      if (isReservedMisuse && validKeywords.includes(word)) {
        issues.push({
          wrong_word: word,
          should_be: 'N/A (Use a different name)',
          problem_type: 'Reserved Word Misuse',
          line: `Line ${lineIdx + 1}`,
          explanation: `'${word}' is a reserved keyword and cannot be used as a variable or function name.`,
          fixed_line: lineText
        });
        return;
      }

      // 3. Wrong Casing (restored logic)
      const lowerWord = word.toLowerCase();
      const capitalizedWord = word.charAt(0).toUpperCase() + word.slice(1);

      if (language === 'python') {
        if (['true', 'false', 'none'].includes(word)) {
          issues.push({
            wrong_word: word,
            should_be: capitalizedWord,
            problem_type: 'Wrong Case',
            line: `Line ${lineIdx + 1}`,
            explanation: `Python is case-sensitive. '${word}' should be capitalized as '${capitalizedWord}'.`,
            fixed_line: lineText.replace(word, capitalizedWord)
          });
          return;
        }
      } else if (language === 'java') {
        if (['True', 'False', 'Null', 'Return', 'Public', 'Static', 'Void', 'Int'].includes(word)) {
          const correct = word === 'Null' ? 'null' : word.toLowerCase();
          issues.push({
            wrong_word: word,
            should_be: correct,
            problem_type: 'Wrong Case',
            line: `Line ${lineIdx + 1}`,
            explanation: `Java keywords must be lowercase. '${word}' should be '${correct}'.`,
            fixed_line: lineText.replace(word, correct)
          });
          return;
        }
      } else if (language === 'c') {
        if (['Void', 'Int', 'Return', 'While'].includes(word)) {
          const correct = word.toLowerCase();
          issues.push({
            wrong_word: word,
            should_be: correct,
            problem_type: 'Wrong Case',
            line: `Line ${lineIdx + 1}`,
            explanation: `C keywords must be lowercase. '${word}' should be '${correct}'.`,
            fixed_line: lineText.replace(word, correct)
          });
          return;
        }
      }

      // 4. Missing Keywords / Wrong Context (Expert Layer)
      if (word === 'return') {
        // Simple check for return outside function (naive but effective for keyword report)
        const isPython = language === 'python';
        const isFunctionLine = lines.some(l => l.includes(isPython ? 'def ' : 'main'));
        if (!isFunctionLine) {
          issues.push({
            wrong_word: 'return',
            should_be: 'N/A',
            problem_type: 'Wrong Context',
            line: `Line ${lineIdx + 1}`,
            explanation: `'return' used outside of a function body.`,
            fixed_line: lineText
          });
        }
      }

      // Track correct keywords
      if (validKeywords.includes(word)) {
        keywordsScanned++;
      }
    });

    // 5. Line-based Keyword Checks (Missing)
    if (language === 'c' && cleanLine.trim().startsWith('include') && !cleanLine.trim().startsWith('#include')) {
      issues.push({
        wrong_word: 'include',
        should_be: '#include',
        problem_type: 'Missing',
        line: `Line ${lineIdx + 1}`,
        explanation: 'Missing "#" before include directive in C.',
        fixed_line: `#include ${cleanLine.trim().split('include')[1].trim()}`
      });
    }

    if (language === 'python' && /^\w+\(.*\):/.test(cleanLine.trim()) && !cleanLine.trim().startsWith('def ')) {
      const funcName = cleanLine.trim().split('(')[0];
      issues.push({
        wrong_word: funcName,
        should_be: `def ${funcName}`,
        problem_type: 'Missing',
        line: `Line ${lineIdx + 1}`,
        explanation: `Missing 'def' keyword before function definition '${funcName}'.`,
        fixed_line: `def ${cleanLine}`
      });
    }

    // New: Python 'if' or 'while' missing ':'
    if (language === 'python' && (cleanLine.trim().startsWith('if ') || cleanLine.trim().startsWith('while ')) && !cleanLine.trim().endsWith(':')) {
      const keyword = cleanLine.trim().startsWith('if ') ? 'if' : 'while';
      issues.push({
        wrong_word: keyword,
        should_be: `${keyword} ... :`,
        problem_type: 'Missing',
        line: `Line ${lineIdx + 1}`,
        explanation: `Python '${keyword}' statements must end with a colon ':'.`,
        fixed_line: `${cleanLine.trim()}:`
      });
    }

    // New: Python 'for' missing 'in'
    if (language === 'python' && cleanLine.trim().startsWith('for ') && !cleanLine.includes(' in ')) {
      issues.push({
        wrong_word: 'for',
        should_be: 'for ... in ...',
        problem_type: 'Missing',
        line: `Line ${lineIdx + 1}`,
        explanation: `Python for-loops require the 'in' keyword to iterate over a sequence.`,
        fixed_line: lineText.replace('for ', 'for item in ')
      });
    }

    // New: C function missing return type
    if (language === 'c' && /^\w+\(.*\)\s*\{/.test(cleanLine.trim()) && !cleanLine.includes('int ') && !cleanLine.includes('void ') && !cleanLine.includes('char ')) {
      const funcName = cleanLine.trim().split('(')[0];
      issues.push({
        wrong_word: funcName,
        should_be: `int ${funcName}`,
        problem_type: 'Missing',
        line: `Line ${lineIdx + 1}`,
        explanation: `In C, every function must specify a return type (e.g., int, void).`,
        fixed_line: `int ${lineText.trim()}`
      });
    }

    // New: Java missing 'new'
    if (language === 'java' && /^[A-Z]\w+\s+\w+\s*=\s*[A-Z]\w+\(/.test(cleanLine.trim()) && !cleanLine.includes('new ')) {
      issues.push({
        wrong_word: '=',
        should_be: '= new',
        problem_type: 'Missing',
        line: `Line ${lineIdx + 1}`,
        explanation: `Missing 'new' keyword for Java object instantiation.`,
        fixed_line: lineText.replace('=', '= new')
      });
    }
  });

  // Check for whole-file "necessary" keywords like output
  const outputKeywords = { python: ['print'], java: ['System.out.println', 'System.out.print'], c: ['printf', 'puts'] };
  const hasOutput = outputKeywords[language].some(k => code.includes(k));
  if (!hasOutput && code.trim().length > 0) {
    issues.push({
      wrong_word: 'N/A',
      should_be: outputKeywords[language][0],
      problem_type: 'Missing',
      line: 'Whole File',
      explanation: `Your code doesn't produce any output. Did you forget to use '${outputKeywords[language][0]}'?`,
      fixed_line: code
    });
  }

  return {
    language,
    summary: issues.length === 0 ? "Excellent health! All keywords are correctly spelled and used." : `Found ${issues.length} keyword health issues.`,
    keywords_all_correct: issues.length === 0,
    total_keywords_scanned: keywordsScanned + issues.length,
    total_keyword_errors: issues.length,
    keyword_issues: issues
  };
}

function lineEndsWithColon(line: string): boolean {
  const codeOnly = line.split('#')[0].trimEnd();
  return codeOnly.endsWith(':');
}

// ─── PYTHON PATTERNS ────────────────────────────────────────────────────────
const PYTHON_PATTERNS: ErrorPattern[] = [
  // Keyword Typos
  {
    pattern: /\b(deff|retun|eliff|importt|fromm|prnt)\b/,
    type: 'SyntaxError',
    category: 'Syntax',
    severity: 'error',
    getTitle: (match) => `Misspelled keyword: '${match[1]}' — did you mean '${match[1].replace(/f+$/, '').replace('n', 'rn').replace('prnt', 'print').replace(/t+$/, '').replace(/m+$/, '')}'?`,
    getWhyItHappened: (match) => `Keywords like 'def', 'return', and 'elif' must be spelled exactly. '${match[1]}' is not a valid Python keyword.`,
    getFix: (match, fullLine) => {
      const correction = match[1].replace('deff', 'def').replace('retun', 'return').replace('eliff', 'elif').replace('importt', 'import').replace('fromm', 'from').replace('prnt', 'print');
      return { before: fullLine, after: fullLine.replace(match[1], correction) };
    },
    getRememberThis: () => 'Check your keyword spellings! Python keywords are case-sensitive and must be exact.',
    getLearnMore: () => ({ title: 'Python Keywords', description: 'List of reserved keywords in Python.', tag: '#python' }),
    getQuiz: () => ({ question: 'Which is the correct keyword to define a function?', options: ['a) define', 'b) def', 'c) deff', 'd) function'], correctIndex: 1, explanation: 'Python uses the 3-letter keyword "def" to define functions.' }),
  },
  // Missing colon after control statements
  {
    pattern: /^(\s*)(for|while|if|elif|def|class|try|with)\b/,
    type: 'SyntaxError',
    category: 'Syntax',
    severity: 'error',
    getTitle: (match) => `Missing colon after '${match[2]}' statement`,
    getWhyItHappened: () => "In Python, a colon ':' tells the interpreter 'a block of code starts here.' Every 'for', 'while', 'if', 'def', and 'class' statement MUST end with a colon.",
    getFix: (match, fullLine) => {
      const codeOnly = fullLine.split('#')[0].trimEnd();
      const comment = fullLine.includes('#') ? ' ' + fullLine.substring(fullLine.indexOf('#')) : '';
      return { before: fullLine, after: codeOnly + ':' + comment };
    },
    getRememberThis: () => 'Rule: Every Python statement that starts a block ends with ":" — no exceptions.',
    getLearnMore: () => ({ title: 'Python Syntax Rules', description: 'Why every block needs a colon.', tag: '#python' }),
    getQuiz: () => ({
      question: 'In Python, what must appear at the end of every for loop statement?',
      options: ['a) A semicolon (;)', 'b) A colon (:)', 'c) Parentheses ()', 'd) Nothing'],
      correctIndex: 1,
      explanation: 'A colon tells Python a block starts here. Every for, if, while, def, and class statement needs one.',
    }),
  },
  // else / except / finally without colon
  {
    pattern: /^(\s*)(else|except|finally)\s*$/,
    type: 'SyntaxError',
    category: 'Syntax',
    severity: 'error',
    getTitle: (match) => `Missing colon after '${match[2]}'`,
    getWhyItHappened: () => "'else', 'except', and 'finally' clauses must end with a colon ':' to start their code block.",
    getFix: (_, fullLine) => ({ before: fullLine, after: fullLine.trimEnd() + ':' }),
    getRememberThis: () => 'Always add a colon after else, except, and finally.',
    getLearnMore: () => ({ title: 'Python Block Syntax', description: 'Understanding indentation and colons.', tag: '#python' }),
    getQuiz: () => ({
      question: 'What is required after "else" in Python?',
      options: ['a) Parentheses', 'b) A colon', 'c) A semicolon', 'd) Nothing'],
      correctIndex: 1,
      explanation: 'Else requires a colon to start its code block.',
    }),
  },
  // Division by zero
  {
    pattern: /\/\s*\b0\b(?![.\d])/,
    type: 'ZeroDivisionError',
    category: 'Runtime',
    severity: 'error',
    getTitle: () => 'Division by zero detected',
    getWhyItHappened: () => 'Division by zero is mathematically undefined. Python raises ZeroDivisionError when you attempt to divide any number by zero.',
    getFix: (_, fullLine) => ({ before: fullLine, after: `if divisor != 0:\n    ${fullLine.trim()}\nelse:\n    print("Error: division by zero")` }),
    getRememberThis: () => 'Always check the divisor is non-zero before dividing.',
    getLearnMore: () => ({ title: 'Runtime Errors', description: 'Understanding ZeroDivisionError.', tag: '#python' }),
    getQuiz: () => ({
      question: 'What happens when you divide by zero in Python?',
      options: ['a) Returns infinity', 'b) Returns 0', 'c) Raises ZeroDivisionError', 'd) Returns None'],
      correctIndex: 2,
      explanation: 'Python raises ZeroDivisionError because division by zero is undefined.',
    }),
  },
  // print without parentheses (Python 2 style)
  {
    pattern: /^(\s*)\bprint\s+[^(]/,
    type: 'SyntaxError',
    category: 'Syntax',
    severity: 'error',
    getTitle: () => 'print statement without parentheses (Python 3)',
    getWhyItHappened: () => "In Python 3, 'print' is a function, not a statement. You must call it with parentheses: print('hello').",
    getFix: (_, fullLine) => {
      const match = fullLine.match(/^(\s*)print\s+(.+)$/);
      return match ? { before: fullLine, after: `${match[1]}print(${match[2]})` } : { before: fullLine, after: fullLine };
    },
    getRememberThis: () => 'In Python 3, print() is a function — always use parentheses.',
    getLearnMore: () => ({ title: 'Python 2 vs 3', description: 'Key syntax differences.', tag: '#python' }),
    getQuiz: () => ({
      question: 'How do you print in Python 3?',
      options: ['a) print "hello"', 'b) print("hello")', 'c) echo "hello"', 'd) console.log("hello")'],
      correctIndex: 1,
      explanation: 'In Python 3, print is a function that requires parentheses.',
    }),
  },
  // Unclosed parenthesis
  {
    pattern: /\([^)]*$/,
    type: 'SyntaxError',
    category: 'Syntax',
    severity: 'error',
    getTitle: () => 'Unclosed parenthesis detected',
    getWhyItHappened: () => "Every opening parenthesis '(' must have a matching closing ')'. Python will raise a SyntaxError if unbalanced.",
    getFix: (_, fullLine) => ({ before: fullLine, after: fullLine + ')' }),
    getRememberThis: () => 'Always match your parentheses. Use an editor that highlights brackets.',
    getLearnMore: () => ({ title: 'Syntax Errors', description: 'Understanding bracket matching.', tag: '#python' }),
    getQuiz: () => ({
      question: 'What happens if you forget a closing parenthesis in Python?',
      options: ['a) Python auto-closes it', 'b) SyntaxError', 'c) The code runs anyway', 'd) Warning only'],
      correctIndex: 1,
      explanation: 'Unmatched parentheses cause a SyntaxError in Python.',
    }),
    validate: (_, __, fullCode) => {
      // Global "keen" check: only flag if total ( count != total ) count
      const openCount = (fullCode.match(/\(/g) || []).length;
      const closeCount = (fullCode.match(/\)/g) || []).length;
      return openCount > closeCount;
    },
  },
  // Unclosed string
  {
    pattern: /"[^"\n]*$|'[^'\n]*$/,
    type: 'SyntaxError',
    category: 'Syntax',
    severity: 'error',
    getTitle: () => 'Unclosed string literal',
    getWhyItHappened: () => "Strings must be enclosed in matching quotes. You started a string but didn't close it with the same quote character.",
    getFix: (_, fullLine) => {
      if (fullLine.includes('"') && !fullLine.match(/"[^"]*"/)) return { before: fullLine, after: fullLine + '"' };
      if (fullLine.includes("'") && !fullLine.match(/'[^']*'/)) return { before: fullLine, after: fullLine + "'" };
      return { before: fullLine, after: fullLine };
    },
    getRememberThis: () => 'Always close your strings with matching quotes.',
    getLearnMore: () => ({ title: 'String Literals', description: 'Working with strings.', tag: '#python' }),
    getQuiz: () => ({
      question: 'How do you properly define a string?',
      options: ['a) "hello', 'b) "hello"', 'c) hello"', 'd) (hello)'],
      correctIndex: 1,
      explanation: 'Strings need opening AND closing quotes.',
    }),
  },
  // Bare except
  {
    pattern: /^\s*\bexcept\s*:\s*$/,
    type: 'Bad Practice',
    category: 'Exception Handling',
    severity: 'warning',
    getTitle: () => 'Bare except clause catches ALL exceptions',
    getWhyItHappened: () => "A bare 'except:' catches everything including KeyboardInterrupt and SystemExit. This hides real bugs.",
    getFix: (_, fullLine) => ({ before: fullLine, after: fullLine.replace('except:', 'except Exception as e:') }),
    getRememberThis: () => 'Always specify exceptions: except ValueError as e:',
    getLearnMore: () => ({ title: 'Exception Handling', description: 'Best practices for try/except.', tag: '#python' }),
    getQuiz: () => ({
      question: 'Why is bare except: bad practice?',
      options: ['a) It is slower', 'b) It catches too many exception types', 'c) It is invalid syntax', 'd) It only works in Python 2'],
      correctIndex: 1,
      explanation: 'Bare except catches everything, making bugs very hard to find.',
    }),
  },
  // Assignment instead of comparison in if
  {
    pattern: /\bif\s+\w+\s*=\s*(?![=])/,
    type: 'SyntaxError',
    category: 'Logic',
    severity: 'error',
    getTitle: () => 'Assignment in condition (did you mean ==?)',
    getWhyItHappened: () => "You used '=' (assignment) instead of '==' (comparison) in a condition. Use '==' to compare values.",
    getFix: (_, fullLine) => ({ before: fullLine, after: fullLine.replace(/if\s+(\w+)\s*=\s*([^=])/, 'if $1 == $2') }),
    getRememberThis: () => '= is assignment, == is comparison. Use == in conditions.',
    getLearnMore: () => ({ title: 'Operators', description: 'Assignment vs comparison.', tag: '#python' }),
    getQuiz: () => ({
      question: 'Which operator compares two values in Python?',
      options: ['a) =', 'b) ==', 'c) :=', 'd) ==='],
      correctIndex: 1,
      explanation: '== compares values, = assigns values.',
    }),
  },
  // Mixed tabs and spaces
  {
    pattern: /^\t+ +|^ +\t+/,
    type: 'IndentationError',
    category: 'Indentation',
    severity: 'error',
    getTitle: () => 'Mixed tabs and spaces in indentation',
    getWhyItHappened: () => 'Python is strict about indentation. Mixing tabs and spaces causes IndentationError. Use 4 spaces consistently.',
    getFix: (_, fullLine) => ({ before: fullLine, after: fullLine.replace(/^\t+/, '    '.repeat((fullLine.match(/^\t+/) || [''])[0].length)) }),
    getRememberThis: () => 'Use 4 spaces for indentation, never mix tabs and spaces.',
    getLearnMore: () => ({ title: 'Indentation', description: 'Python whitespace rules.', tag: '#python' }),
    getQuiz: () => ({
      question: 'What is the standard Python indentation?',
      options: ['a) Tabs', 'b) 2 spaces', 'c) 4 spaces', 'd) Any consistent style'],
      correctIndex: 2,
      explanation: 'PEP 8 recommends 4 spaces per indentation level.',
    }),
  },
  // Mutable default argument
  {
    pattern: /def\s+\w+\s*\([^)]*=\s*(\[\]|\{\}|list\(\)|dict\(\))/,
    type: 'Logic Error',
    category: 'Logic',
    severity: 'warning',
    getTitle: () => 'Mutable default argument (list or dict)',
    getWhyItHappened: () => 'Using a mutable object (like [] or {}) as a default argument is a common Python trap. The default object is shared across ALL calls, causing unexpected behavior.',
    getFix: (_, fullLine) => ({
      before: fullLine,
      after: fullLine.replace(/=\s*\[\]/, '=None') + '\n    # Then inside function: if arg is None: arg = []',
    }),
    getRememberThis: () => 'Never use [] or {} as default arguments. Use None and create inside the function.',
    getLearnMore: () => ({ title: 'Python Gotchas', description: 'Mutable default argument trap.', tag: '#python' }),
    getQuiz: () => ({
      question: 'What is wrong with def func(data=[]):?',
      options: ['a) Lists cannot be arguments', 'b) The list is shared across all calls', 'c) Nothing, it is fine', 'd) It causes a SyntaxError'],
      correctIndex: 1,
      explanation: 'The default [] is created once and shared, causing bugs if it is modified.',
    }),
  },
  // Comparison to None with ==
  {
    pattern: /==\s*None\b|\bNone\s*==/,
    type: 'Style / Bug Risk',
    category: 'Logic',
    severity: 'warning',
    getTitle: () => 'Use "is None" instead of "== None"',
    getWhyItHappened: () => 'Comparing to None with == can be overridden by __eq__. The recommended and safe way is to use "is None" which checks identity, not equality.',
    getFix: (_, fullLine) => ({ before: fullLine, after: fullLine.replace('== None', 'is None').replace('None ==', 'None is') }),
    getRememberThis: () => 'Always use "is None" / "is not None", never "== None".',
    getLearnMore: () => ({ title: 'None Comparison', description: 'Identity vs equality in Python.', tag: '#python' }),
    getQuiz: () => ({
      question: 'What is the correct way to check if a variable is None?',
      options: ['a) x == None', 'b) x is None', 'c) x === None', 'd) x.isNone()'],
      correctIndex: 1,
      explanation: '"is None" checks identity, which is the correct way to test for None.',
    }),
  },
  // String concatenation in loop
  {
    pattern: /for\s+\w+\s+in\s+.+:\s*$/,
    type: 'Performance Warning',
    category: 'Logic',
    severity: 'suggestion',
    getTitle: () => 'Loop detected — avoid string concatenation inside loops',
    getWhyItHappened: () => 'Using += to concatenate strings inside a loop is O(n²) and very slow for large data. Use a list and "".join() instead for performance.',
    getFix: (_, fullLine) => ({ before: fullLine, after: `${fullLine}\n    # Tip: use result_list.append(item) then "".join(result_list) outside the loop` }),
    getRememberThis: () => 'Collect items in a list, then join them after the loop.',
    getLearnMore: () => ({ title: 'Python Performance', description: 'Why string concatenation in loops is slow.', tag: '#python' }),
    getQuiz: () => ({
      question: 'What is the efficient way to build a string from many parts?',
      options: ['a) s += part in a loop', 'b) "".join(list_of_parts)', 'c) s = s + part in a loop', 'd) They are the same'],
      correctIndex: 1,
      explanation: '"".join() is O(n) while repeated += is O(n²).',
    }),
  },
  // Using is instead of == for value comparison
  {
    pattern: /\bis\s+\d+|\bis\s+"|\bis\s+'/,
    type: 'Logic Error',
    category: 'Logic',
    severity: 'warning',
    getTitle: () => 'Using "is" to compare values — should use "=="',
    getWhyItHappened: () => '"is" checks if two variables point to the same object in memory (identity), not if they have the same value. Use "==" for value comparison.',
    getFix: (_, fullLine) => ({ before: fullLine, after: fullLine.replace(/\bis\s+/, '== ') }),
    getRememberThis: () => 'Use "==" to compare values, "is" only for identity checks like "is None".',
    getLearnMore: () => ({ title: 'is vs ==', description: 'Identity vs equality in Python.', tag: '#python' }),
    getQuiz: () => ({
      question: 'What does "is" check in Python?',
      options: ['a) Value equality', 'b) Object identity (same memory address)', 'c) Type equality', 'd) String content'],
      correctIndex: 1,
      explanation: '"is" checks if both variables reference the same object, not if they are equal.',
    }),
  },
  // ── Python Standard Library Patterns ──────────────────────────────────────
  // open() without context manager
  {
    pattern: /^\s*\w+\s*=\s*open\s*\(/,
    type: 'Resource Leak',
    category: 'Runtime',
    severity: 'warning',
    getTitle: () => 'open() without context manager — file may not be closed',
    getWhyItHappened: () => 'If you open a file without a context manager (with statement) and an exception occurs, the file will never be closed, causing a resource leak.',
    getFix: (_, fullLine) => ({
      before: fullLine,
      after: `with open(filename, 'r') as f:\n    data = f.read()  # File auto-closed after block`,
    }),
    getRememberThis: () => 'Always use "with open(...) as f:" to guarantee the file is closed.',
    getLearnMore: () => ({ title: 'Context Managers', description: 'Safe file handling in Python.', tag: '#python' }),
    getQuiz: () => ({
      question: 'What is the safest way to open a file in Python?',
      options: ['a) f = open("file.txt")', 'b) with open("file.txt") as f:', 'c) file.open("file.txt")', 'd) import file'],
      correctIndex: 1,
      explanation: 'with open() auto-closes the file even if an exception occurs.',
    }),
  },
  // json.loads without try/except
  {
    pattern: /\bjson\.loads?\s*\(/,
    type: 'JSONDecodeError',
    category: 'Runtime',
    severity: 'warning',
    getTitle: () => 'json.loads() may raise JSONDecodeError on invalid input',
    getWhyItHappened: () => 'json.loads() raises json.JSONDecodeError if the string is not valid JSON. Always wrap in try/except to handle malformed data.',
    getFix: (_, fullLine) => ({
      before: fullLine,
      after: `try:\n    data = json.loads(json_string)\nexcept json.JSONDecodeError as e:\n    print(f"Invalid JSON: {e}")`,
    }),
    getRememberThis: () => 'Wrap json.loads() in try/except json.JSONDecodeError.',
    getLearnMore: () => ({ title: 'JSON Parsing', description: 'Safe JSON handling in Python.', tag: '#python' }),
    getQuiz: () => ({
      question: 'What exception does json.loads() raise for invalid JSON?',
      options: ['a) ValueError', 'b) SyntaxError', 'c) json.JSONDecodeError', 'd) TypeError'],
      correctIndex: 2,
      explanation: 'json.JSONDecodeError inherits from ValueError and is raised for malformed JSON.',
    }),
  },
  // os.remove without try/except
  {
    pattern: /\bos\.(remove|rmdir|unlink)\s*\(/,
    type: 'FileNotFoundError',
    category: 'Runtime',
    severity: 'error',
    getTitle: () => 'os.remove() may raise FileNotFoundError',
    getWhyItHappened: () => 'If the file does not exist, os.remove() raises FileNotFoundError. Check with os.path.exists() first or use try/except.',
    getFix: (_, fullLine) => ({
      before: fullLine,
      after: `if os.path.exists(filepath):\n    os.remove(filepath)\nelse:\n    print("File not found")`,
    }),
    getRememberThis: () => 'Always check os.path.exists() before os.remove().',
    getLearnMore: () => ({ title: 'File Operations', description: 'Safe file deletion in Python.', tag: '#python' }),
    getQuiz: () => ({
      question: 'What exception does os.remove() raise if the file does not exist?',
      options: ['a) IOError', 'b) FileNotFoundError', 'c) OSError only', 'd) PermissionError'],
      correctIndex: 1,
      explanation: 'os.remove() raises FileNotFoundError when the target file does not exist.',
    }),
  },
  // datetime.strptime without try/except
  {
    pattern: /\bdatetime\.strptime\s*\(/,
    type: 'ValueError',
    category: 'Value',
    severity: 'warning',
    getTitle: () => 'datetime.strptime() may raise ValueError on wrong format',
    getWhyItHappened: () => 'datetime.strptime() raises ValueError if the string does not match the specified format. Wrap in try/except.',
    getFix: (_, fullLine) => ({
      before: fullLine,
      after: `try:\n    dt = datetime.strptime(date_string, '%Y-%m-%d')\nexcept ValueError as e:\n    print(f"Bad date format: {e}")`,
    }),
    getRememberThis: () => 'Always catch ValueError when using strptime().',
    getLearnMore: () => ({ title: 'Date Parsing', description: 'Safe datetime parsing.', tag: '#python' }),
    getQuiz: () => ({
      question: 'What is raised if strptime format does not match the input?',
      options: ['a) FormatError', 'b) TypeError', 'c) ValueError', 'd) DateError'],
      correctIndex: 2,
      explanation: 'strptime raises ValueError when the string does not match the format pattern.',
    }),
  },
  // re.findall / re.match without compiling
  {
    pattern: /\bre\.(findall|match|search|sub)\s*\(/,
    type: 'Performance',
    category: 'Logic',
    severity: 'suggestion',
    getTitle: () => 'Regex used directly — compile patterns for reuse',
    getWhyItHappened: () => 'Calling re.match() / re.findall() directly re-compiles the pattern every call. Use re.compile() once and reuse the compiled pattern for efficiency.',
    getFix: (_, fullLine) => ({
      before: fullLine,
      after: `pattern = re.compile(r'your_pattern')  # compile once\nresults = pattern.findall(text)  # reuse many times`,
    }),
    getRememberThis: () => 'Use re.compile() for patterns that are used more than once.',
    getLearnMore: () => ({ title: 'Regex Performance', description: 'Compiling patterns in Python.', tag: '#python' }),
    getQuiz: () => ({
      question: 'For a regex used in a loop, what should you do?',
      options: ['a) Call re.match() each time', 'b) Use re.compile() once and reuse', 'c) Use string.find() instead', 'd) It makes no difference'],
      correctIndex: 1,
      explanation: 're.compile() caches the compiled pattern, making repeated use much faster.',
    }),
  },
  // sys.exit without import
  {
    pattern: /\bsys\.(exit|argv|path|stdin|stdout|stderr)\b/,
    type: 'ImportError',
    category: 'Import',
    severity: 'error',
    getTitle: () => 'sys module used — ensure "import sys" is at the top',
    getWhyItHappened: () => 'The sys module must be imported before you can use sys.exit(), sys.argv, etc. Forgetting import sys causes a NameError.',
    getFix: (_, fullLine) => ({
      before: fullLine,
      after: `import sys  # Add at top of file\n${fullLine}`,
    }),
    getRememberThis: () => 'Always import sys before using sys.argv, sys.exit, or sys.path.',
    getLearnMore: () => ({ title: 'sys Module', description: 'System-specific parameters in Python.', tag: '#python' }),
    getQuiz: () => ({
      question: 'What must you do before using sys.argv?',
      options: ['a) Nothing, it is built-in', 'b) import sys', 'c) from os import sys', 'd) require sys'],
      correctIndex: 1,
      explanation: 'sys is a standard library module that must be imported.',
    }),
  },
  // random without seed — non-deterministic
  {
    pattern: /random\.(random|randint|choice|shuffle)\s*\(/,
    type: 'Non-Determinism',
    category: 'Logic',
    severity: 'suggestion',
    getTitle: () => 'random module used — set seed for reproducible results',
    getWhyItHappened: () => 'Without a fixed seed, random results change every run. Use random.seed(42) at the start of your program to get reproducible results during testing.',
    getFix: (_, fullLine) => ({
      before: fullLine,
      after: `random.seed(42)  # For reproducible results\n${fullLine}`,
    }),
    getRememberThis: () => 'Set random.seed() for reproducible tests, remove for real randomness.',
    getLearnMore: () => ({ title: 'Randomness', description: 'Seeding random in Python.', tag: '#python' }),
    getQuiz: () => ({
      question: 'How do you make random results reproducible in Python?',
      options: ['a) random.fix(42)', 'b) random.seed(42)', 'c) random.set(42)', 'd) import seed'],
      correctIndex: 1,
      explanation: 'random.seed(42) initializes the random number generator with a fixed value.',
    }),
  },
  // math.sqrt of negative (domain error)
  {
    pattern: /\bmath\.sqrt\s*\(/,
    type: 'ValueError',
    category: 'Value',
    severity: 'error',
    getTitle: () => 'math.sqrt() — raises ValueError for negative numbers',
    getWhyItHappened: () => 'math.sqrt() only accepts non-negative numbers. Passing a negative value raises ValueError. Use abs() or cmath.sqrt() for complex numbers.',
    getFix: (_, fullLine) => ({
      before: fullLine,
      after: `if value >= 0:\n    result = math.sqrt(value)\nelse:\n    print("Cannot take sqrt of negative number")`,
    }),
    getRememberThis: () => 'Guard math.sqrt() with value >= 0 check. Use cmath for complex numbers.',
    getLearnMore: () => ({ title: 'math Module', description: 'Domain errors in math functions.', tag: '#python' }),
    getQuiz: () => ({
      question: 'What happens if you pass a negative number to math.sqrt()?',
      options: ['a) Returns NaN', 'b) Returns a complex number', 'c) Raises ValueError', 'd) Raises MathError'],
      correctIndex: 2,
      explanation: 'math.sqrt() raises ValueError for negative inputs. Use cmath.sqrt() for complex results.',
    }),
  },
  // ── threading ─────────────────────────────────────────────────────────────
  {
    pattern: /threading\.Thread\s*\(/,
    type: 'Threading Issue',
    category: 'Runtime',
    severity: 'warning',
    getTitle: () => 'Thread created — ensure .start() is called and .join() is used',
    getWhyItHappened: () => 'Creating a Thread object does not start it. You must call .start(). To wait for completion, call .join() otherwise the main thread may exit first.',
    getFix: (_, fullLine) => ({ before: fullLine, after: `t = threading.Thread(target=func)\nt.start()\nt.join()  # Wait for thread to finish` }),
    getRememberThis: () => 'Thread lifecycle: create → .start() → .join(). Never forget .start().',
    getLearnMore: () => ({ title: 'Threading', description: 'Thread lifecycle in Python.', tag: '#python' }),
    getQuiz: () => ({ question: 'After creating a Thread object, what must you call to run it?', options: ['a) thread.run()', 'b) thread.start()', 'c) thread.begin()', 'd) thread.execute()'], correctIndex: 1, explanation: '.start() launches the thread; .run() just calls the target function in the same thread.' }),
  },
  // threading.Lock not released
  {
    pattern: /\bthreading\.Lock\s*\(/,
    type: 'Deadlock Risk',
    category: 'Logic',
    severity: 'error',
    getTitle: () => 'threading.Lock() — use context manager to prevent deadlock',
    getWhyItHappened: () => 'If an exception occurs between lock.acquire() and lock.release(), the lock is never released causing a deadlock. Use "with lock:" to auto-release.',
    getFix: (_, fullLine) => ({ before: fullLine, after: `lock = threading.Lock()\nwith lock:  # Auto-released even on exception\n    # critical section` }),
    getRememberThis: () => 'Always use "with lock:" instead of lock.acquire()/lock.release().',
    getLearnMore: () => ({ title: 'Thread Locking', description: 'Deadlock prevention in Python.', tag: '#python' }),
    getQuiz: () => ({ question: 'What is the safest way to use a threading.Lock?', options: ['a) lock.acquire() / lock.release()', 'b) with lock:', 'c) lock.get() / lock.put()', 'd) threading.hold(lock)'], correctIndex: 1, explanation: '"with lock:" uses a context manager that releases the lock even if an exception occurs.' }),
  },
  // subprocess shell=True — injection risk
  {
    pattern: /\bsubprocess\.(run|call|Popen|check_output)\s*\([^)]*shell\s*=\s*True/,
    type: 'Security Vulnerability',
    category: 'Security',
    severity: 'error',
    getTitle: () => 'subprocess with shell=True — command injection risk',
    getWhyItHappened: () => 'shell=True passes the command to the shell, allowing injection attacks if any part of the command comes from user input. Pass a list of arguments instead.',
    getFix: (_, fullLine) => ({ before: fullLine, after: `subprocess.run(['command', 'arg1', 'arg2'])  # shell=False (default) — safe` }),
    getRememberThis: () => 'Never use shell=True with untrusted input. Use a list of arguments instead.',
    getLearnMore: () => ({ title: 'subprocess Security', description: 'Command injection prevention.', tag: '#python' }),
    getQuiz: () => ({ question: 'Why is shell=True dangerous in subprocess?', options: ['a) It is slower', 'b) Allows command injection', 'c) Uses more memory', 'd) Does not work on Linux'], correctIndex: 1, explanation: 'shell=True lets the shell interpret the command, enabling injection if user input is included.' }),
  },
  // pickle.loads — insecure deserialization
  {
    pattern: /\bpickle\.loads?\s*\(/,
    type: 'Security Vulnerability',
    category: 'Security',
    severity: 'error',
    getTitle: () => 'pickle.loads() — NEVER unpickle untrusted data',
    getWhyItHappened: () => 'pickle can execute arbitrary code during deserialization. Unpickling data from an untrusted source is a critical security vulnerability that allows remote code execution.',
    getFix: (_, fullLine) => ({ before: fullLine, after: `# DANGER: Only unpickle data you created yourself!\n# For untrusted data, use json.loads() instead\n${fullLine}` }),
    getRememberThis: () => 'pickle = code execution. ONLY use it for your own trusted data. Use JSON otherwise.',
    getLearnMore: () => ({ title: 'pickle Security', description: 'Insecure deserialization risk.', tag: '#python' }),
    getQuiz: () => ({ question: 'Why is pickle.loads() dangerous with untrusted data?', options: ['a) It is slow', 'b) Can execute arbitrary code during deserialization', 'c) Only supports Python 2 format', 'd) Raises ImportError'], correctIndex: 1, explanation: 'pickle executes Python code during deserialization, giving an attacker full code execution.' }),
  },
  // csv without newline=''
  {
    pattern: /open\s*\([^)]+['"]\s*,\s*['"]w['"]/,
    type: 'CSV Bug',
    category: 'Runtime',
    severity: 'warning',
    getTitle: () => 'File opened for writing — CSV files need newline="" parameter',
    getWhyItHappened: () => "When writing CSV files on Windows, Python adds extra blank lines unless you open the file with newline=''. Always use: open(file, 'w', newline='')",
    getFix: (_, fullLine) => ({ before: fullLine, after: fullLine.replace(/'w'/, "'w', newline=''") }),
    getRememberThis: () => "Always open CSV files with newline='' to prevent extra blank rows.",
    getLearnMore: () => ({ title: 'CSV Writing', description: 'Newline handling in CSV files.', tag: '#python' }),
    getQuiz: () => ({ question: "What parameter prevents extra blank rows in CSV files on Windows?", options: ["a) encoding='utf-8'", "b) newline=''", "c) mode='b'", "d) errors='ignore'"], correctIndex: 1, explanation: "newline='' prevents Python's universal newline translation from adding extra blank lines." }),
  },
  // logging without level
  {
    pattern: /logging\.basicConfig\s*\(/,
    type: 'Logging Issue',
    category: 'Runtime',
    severity: 'suggestion',
    getTitle: () => 'logging.basicConfig() — always set the logging level',
    getWhyItHappened: () => 'Without setting a level, logging defaults to WARNING. DEBUG and INFO messages will be silently discarded. Always set level=logging.DEBUG or appropriate level.',
    getFix: (_, fullLine) => ({ before: fullLine, after: `logging.basicConfig(\n    level=logging.DEBUG,\n    format='%(asctime)s - %(levelname)s - %(message)s'\n)` }),
    getRememberThis: () => 'Set logging.basicConfig(level=logging.DEBUG) to see all log messages.',
    getLearnMore: () => ({ title: 'Python Logging', description: 'Configuring log levels.', tag: '#python' }),
    getQuiz: () => ({ question: 'What is the default logging level if not specified?', options: ['a) DEBUG', 'b) INFO', 'c) WARNING', 'd) ERROR'], correctIndex: 2, explanation: 'The default level is WARNING, so DEBUG and INFO messages are silently ignored.' }),
  },
  // copy.copy shallow vs deep
  {
    pattern: /\bcopy\.copy\s*\(/,
    type: 'Logic Error',
    category: 'Logic',
    severity: 'warning',
    getTitle: () => 'copy.copy() is SHALLOW — nested objects are still shared',
    getWhyItHappened: () => 'copy.copy() creates a new top-level object but nested objects (lists, dicts inside) still point to the same references. Use copy.deepcopy() for a fully independent copy.',
    getFix: (_, fullLine) => ({ before: fullLine, after: fullLine.replace('copy.copy(', 'copy.deepcopy(') + '  # deepcopy for nested objects' }),
    getRememberThis: () => 'Shallow copy shares nested objects. Use copy.deepcopy() to fully clone.',
    getLearnMore: () => ({ title: 'copy Module', description: 'Shallow vs deep copy.', tag: '#python' }),
    getQuiz: () => ({ question: 'What does copy.copy() do with nested lists?', options: ['a) Copies them deeply', 'b) Shares them (shallow copy)', 'c) Raises an error', 'd) Converts to tuples'], correctIndex: 1, explanation: 'Shallow copy keeps nested objects as shared references — modifying them affects both copies.' }),
  },
  // hashlib md5/sha1 — weak
  {
    pattern: /\bhashlib\.(md5|sha1)\s*\(/,
    type: 'Security Weakness',
    category: 'Security',
    severity: 'warning',
    getTitle: (match) => `hashlib.${match[1]}() is cryptographically weak`,
    getWhyItHappened: () => 'MD5 and SHA-1 are broken for cryptographic purposes. Collisions can be generated. Use SHA-256 or SHA-3 for any security-sensitive hashing.',
    getFix: (_, fullLine) => ({ before: fullLine, after: fullLine.replace(/hashlib\.(md5|sha1)/, 'hashlib.sha256') }),
    getRememberThis: () => 'For security use SHA-256+. MD5/SHA1 are only OK for checksums.',
    getLearnMore: () => ({ title: 'Cryptographic Hashing', description: 'Choosing strong hash functions.', tag: '#python' }),
    getQuiz: () => ({ question: 'Which hash algorithm is cryptographically secure?', options: ['a) MD5', 'b) SHA-1', 'c) SHA-256', 'd) CRC32'], correctIndex: 2, explanation: 'SHA-256 is currently considered secure. MD5 and SHA-1 have known collision attacks.' }),
  },
  // time.sleep blocking in main thread
  {
    pattern: /\btime\.sleep\s*\(/,
    type: 'Performance',
    category: 'Runtime',
    severity: 'suggestion',
    getTitle: () => 'time.sleep() blocks the entire thread',
    getWhyItHappened: () => 'time.sleep() blocks the calling thread completely. In a GUI app or async program, use asyncio.sleep() or event-driven timers instead.',
    getFix: (_, fullLine) => ({ before: fullLine, after: `# For async code: await asyncio.sleep(seconds)\n# For GUI: use timers (Qt/Tkinter) instead\n${fullLine}` }),
    getRememberThis: () => 'time.sleep() blocks. Use asyncio.sleep() in async code, timers in GUIs.',
    getLearnMore: () => ({ title: 'Blocking Sleep', description: 'Thread blocking in Python.', tag: '#python' }),
    getQuiz: () => ({ question: 'What should you use instead of time.sleep() in async code?', options: ['a) async.sleep()', 'b) asyncio.sleep()', 'c) await time.sleep()', 'd) thread.sleep()'], correctIndex: 1, explanation: 'await asyncio.sleep() yields control back to the event loop instead of blocking.' }),
  },
  // sqlite3 string formatting — SQL injection
  {
    pattern: /cursor\.(execute|executemany)\s*\([^)]*%[^)]*\)|cursor\.(execute|executemany)\s*\([^)]*\.format\s*\(/,
    type: 'SQL Injection',
    category: 'Security',
    severity: 'error',
    getTitle: () => 'SQL query built with string formatting — SQL injection risk',
    getWhyItHappened: () => 'Using % or .format() to build SQL queries allows attackers to inject malicious SQL. Always use parameterized queries with ? placeholders.',
    getFix: (_, fullLine) => ({ before: fullLine, after: `cursor.execute("SELECT * FROM table WHERE id = ?", (user_id,))  # Parameterized — safe` }),
    getRememberThis: () => 'ALWAYS use parameterized queries: cursor.execute(sql, (param,)). Never format SQL strings.',
    getLearnMore: () => ({ title: 'SQL Injection', description: 'Safe SQL queries in Python.', tag: '#python' }),
    getQuiz: () => ({ question: 'What is the safe way to pass user input to a SQL query?', options: ['a) "SELECT * FROM t WHERE x="+user_input', 'b) f"SELECT * FROM t WHERE x={user_input}"', 'c) cursor.execute("SELECT ... WHERE x=?", (user_input,))', 'd) sql.format(user_input)'], correctIndex: 2, explanation: 'Parameterized queries prevent SQL injection by treating values as data, not code.' }),
  },
  // functools.lru_cache
  {
    pattern: /@functools\.lru_cache\s*\(\s*\)|@lru_cache\s*\(\s*\)/,
    type: 'Performance Tip',
    category: 'Logic',
    severity: 'suggestion',
    getTitle: () => 'lru_cache without maxsize — cache grows unbounded',
    getWhyItHappened: () => '@lru_cache() with no maxsize argument defaults to 128. For a truly unlimited cache, explicitly pass maxsize=None. Otherwise specify a reasonable limit.',
    getFix: (_, fullLine) => ({ before: fullLine, after: `@functools.lru_cache(maxsize=128)  # Explicit limit\n# or @functools.lru_cache(maxsize=None)  # Unlimited` }),
    getRememberThis: () => 'Specify maxsize explicitly in lru_cache to document your intent.',
    getLearnMore: () => ({ title: 'functools.lru_cache', description: 'Caching in Python.', tag: '#python' }),
    getQuiz: () => ({ question: 'What is the default maxsize of @lru_cache()?', options: ['a) Unlimited', 'b) 128', 'c) 64', 'd) 256'], correctIndex: 1, explanation: 'The default maxsize is 128 items. Use maxsize=None for truly unlimited caching.' }),
  },
  // argparse without parse_args
  {
    pattern: /argparse\.ArgumentParser\s*\(/,
    type: 'Logic Error',
    category: 'Logic',
    severity: 'warning',
    getTitle: () => 'ArgumentParser created — call parse_args() to process arguments',
    getWhyItHappened: () => 'Creating an ArgumentParser without calling .parse_args() means arguments are never actually parsed. The args object is never populated.',
    getFix: (_, fullLine) => ({ before: fullLine, after: `parser = argparse.ArgumentParser(description='My program')\nparser.add_argument('--name', type=str, required=True)\nargs = parser.parse_args()  # Must call this!` }),
    getRememberThis: () => 'Always call parser.parse_args() to actually parse the command line.',
    getLearnMore: () => ({ title: 'argparse', description: 'Command line parsing in Python.', tag: '#python' }),
    getQuiz: () => ({ question: 'After adding arguments to ArgumentParser, what must you call?', options: ['a) parser.read()', 'b) parser.execute()', 'c) parser.parse_args()', 'd) parser.run()'], correctIndex: 2, explanation: 'parse_args() processes sys.argv and returns the populated namespace object.' }),
  },
  // io.StringIO / BytesIO  
  {
    pattern: /io\.(StringIO|BytesIO)\s*\(/,
    type: 'Resource Warning',
    category: 'Runtime',
    severity: 'warning',
    getTitle: () => 'io.StringIO / BytesIO — use as context manager to free memory',
    getWhyItHappened: () => 'StringIO and BytesIO hold data in memory. Use them as context managers to ensure the buffer is released when done.',
    getFix: (_, fullLine) => ({ before: fullLine, after: `with io.StringIO(initial_value) as buf:\n    buf.write("data")\n    content = buf.getvalue()` }),
    getRememberThis: () => 'Use "with io.StringIO() as buf:" to ensure the buffer is properly closed.',
    getLearnMore: () => ({ title: 'io Module', description: 'In-memory streams in Python.', tag: '#python' }),
    getQuiz: () => ({ question: 'What is the best practice when using io.StringIO?', options: ['a) Just create and use it', 'b) Use as a context manager with "with"', 'c) Call io.flush() after use', 'd) Always use BytesIO instead'], correctIndex: 1, explanation: 'Context managers ensure resources are properly released when the block exits.' }),
  },
  // struct.pack unpack format
  {
    pattern: /struct\.(pack|unpack|calcsize)\s*\(/,
    type: 'Struct Error',
    category: 'Value',
    severity: 'error',
    getTitle: () => 'struct.pack/unpack — format string must match data exactly',
    getWhyItHappened: () => 'struct.pack/unpack raises struct.error if the format string does not match the data. Always specify endianness (<, >, =, !) and verify byte counts with struct.calcsize().',
    getFix: (_, fullLine) => ({ before: fullLine, after: `# Verify format size: struct.calcsize('<IH') == 6\ndata = struct.pack('<IH', 0xDEAD, 0xFF)  # little-endian uint32, uint16` }),
    getRememberThis: () => "Prefix format with '<' (little-endian) or '>' (big-endian) for portability.",
    getLearnMore: () => ({ title: 'struct Module', description: 'Binary data packing in Python.', tag: '#python' }),
    getQuiz: () => ({ question: 'What prefix makes struct formats little-endian?', options: ["a) '!'", "b) '>'", "c) '<'", "d) '='"], correctIndex: 2, explanation: "'<' means little-endian. '>' is big-endian. '!' is network (big-endian). '=' is native." }),
  },
  // Thread target called directly
  {
    pattern: /\bthreading\.Thread\s*\([^)]*target\s*=\s*\b\w+\b\s*\(/,
    type: 'Logic Error',
    category: 'Logic',
    severity: 'error',
    getTitle: () => 'Thread target is a function call — result is used instead of function',
    getWhyItHappened: () => 'You are calling the function (using parentheses) and passing its return value as the target. This runs the function in the main thread! Pass the function name WITHOUT parentheses.',
    getFix: (_, fullLine) => ({ before: fullLine, after: fullLine.replace(/\(\)/, '') }),
    getRememberThis: () => 'Thread(target=my_func) — NO parentheses on the function name.',
    getLearnMore: () => ({ title: 'Threading Pitfalls', description: 'Starting threads correctly.', tag: '#python' }),
    getQuiz: () => ({ question: 'Which is the correct way to specify a thread target function "work"?', options: ['a) Thread(target=work())', 'b) Thread(target=work)', 'c) Thread(target="work")', 'd) Thread(target=call work)'], correctIndex: 1, explanation: 'Passing the function object itself (without calling it) allows the thread to call it later.' }),
  },
  // random.sample size
  {
    pattern: /random\.sample\s*\(/,
    type: 'ValueError',
    category: 'Value',
    severity: 'error',
    getTitle: () => 'random.sample() — sample size cannot exceed population size',
    getWhyItHappened: () => 'random.sample(population, k) raises ValueError if k is larger than the length of the population. Always verify len(population) >= k.',
    getFix: (_, fullLine) => ({ before: fullLine, after: `if len(population) >= k:\n    sampled = random.sample(population, k)` }),
    getRememberThis: () => 'k must be <= len(population) for random.sample().',
    getLearnMore: () => ({ title: 'random Module', description: 'Sampling without replacement.', tag: '#python' }),
    getQuiz: () => ({ question: 'What happens if k > population size in random.sample?', options: ['a) Returns all items', 'b) Returns errors', 'c) Throws ValueError', 'd) Caps k at max size'], correctIndex: 2, explanation: 'random.sample requires k elements to exist in the population to sample WITHOUT replacement.' }),
  },
  // datetime naive vs aware
  {
    pattern: /datetime\.now\s*\(\s*\)/,
    type: 'Logical Warning',
    category: 'Logic',
    severity: 'suggestion',
    getTitle: () => 'datetime.now() is naive — consider timezone-aware datetime',
    getWhyItHappened: () => 'datetime.now() creates a "naive" object (no timezone info). Comparing naive datetimes with aware ones (e.g. from databases) will crash with TypeError. Use datetime.now(timezone.utc).',
    getFix: (_, fullLine) => ({ before: fullLine, after: `from datetime import datetime, timezone\nnow = datetime.now(timezone.utc)  # Timezone-aware` }),
    getRememberThis: () => 'Always use timezone-aware datetimes to avoid comparison crashes.',
    getLearnMore: () => ({ title: 'Python Datetime', description: 'Naive vs Aware objects.', tag: '#python' }),
    getQuiz: () => ({ question: 'What is a "naive" datetime object?', options: ['a) Has no time info', 'b) Has no date info', 'c) Has no timezone info', 'd) Is not formatted'], correctIndex: 2, explanation: 'Naive objects lack timezone details, which can cause subtle bugs and crashes.' }),
  },
  // multiprocessing Pool - must be picklable
  {
    pattern: /multiprocessing\.Pool\s*\(/,
    type: 'Serialization Error',
    category: 'Runtime',
    severity: 'error',
    getTitle: () => 'multiprocessing.Pool — target functions must be picklable',
    getWhyItHappened: () => 'The multiprocessing module uses pickle to send data to worker processes. Lambdas, nested functions, and instance methods of complicated objects often cannot be pickled, causing hard-to-debug crashes.',
    getFix: (_, fullLine) => ({ before: fullLine, after: `# Use top-level functions instead of lambdas\ndef work(data): return data * 2\npool.map(work, my_list)` }),
    getRememberThis: () => 'Only top-level functions and picklable objects can be passed to multiprocessing workers.',
    getLearnMore: () => ({ title: 'Python Multiprocessing', description: 'Pickling requirements for processes.', tag: '#python' }),
    getQuiz: () => ({ question: 'Which of these can be passed to a multiprocessing Pool?', options: ['a) A lambda function', 'b) A top-level function', 'c) A nested function', 'd) A complex generator'], correctIndex: 1, explanation: 'Top-level functions are easily picklable and can be shared across process boundaries.' }),
  },
  // signal only in main thread
  {
    pattern: /signal\.signal\s*\(/,
    type: 'Runtime Error',
    category: 'Runtime',
    severity: 'error',
    getTitle: () => 'signal.signal() must be called in the main thread',
    getWhyItHappened: () => 'Python\'s signal module only allows the main thread to register signal handlers. Calling this in any other thread raises a ValueError.',
    getFix: (_, fullLine) => ({ before: fullLine, after: `if threading.current_thread() is threading.main_thread():\n    signal.signal(signal.SIGINT, handler)` }),
    getRememberThis: () => 'Signals are only handled in the main thread in Python.',
    getLearnMore: () => ({ title: 'Signals in Python', description: 'Thread safety of signal handlers.', tag: '#python' }),
    getQuiz: () => ({ question: 'In which thread can you register a signal handler?', options: ['a) Any thread', 'b) Only the main thread', 'c) Only the UI thread', 'd) Only daemon threads'], correctIndex: 1, explanation: 'Python restricts signal handling to the main thread to ensure predictable behavior.' }),
  },
];




const JAVA_PATTERNS: ErrorPattern[] = [
  // Keyword Typos
  {
    pattern: /\b(pubic|statc|voidd|retrun|System\.out\.prntln)\b/,
    type: 'SyntaxError',
    category: 'Syntax',
    severity: 'error',
    getTitle: (match) => `Misspelled keyword: '${match[1]}' — did you mean '${match[1].replace('pubic', 'public').replace('statc', 'static').replace('voidd', 'void').replace('retrun', 'return').replace('prntln', 'println')}'?`,
    getWhyItHappened: (match) => `Java keywords must be spelled exactly. '${match[1]}' is not a valid Java keyword.`,
    getFix: (match, fullLine) => ({ before: fullLine, after: fullLine.replace(match[1], match[1].replace('pubic', 'public').replace('statc', 'static').replace('voidd', 'void').replace('retrun', 'return').replace('prntln', 'println')) }),
    getRememberThis: () => 'Java keywords are case-sensitive and must be spelled exactly.',
    getLearnMore: () => ({ title: 'Java Keywords', description: 'List of reserved keywords in Java.', tag: '#java' }),
    getQuiz: () => ({ question: 'Which is the correct keyword for a static method?', options: ['a) statc', 'b) static', 'c) Static', 'd) states'], correctIndex: 1, explanation: 'Java uses the 6-letter lowercase keyword "static" for static methods.' }),
  },
  // Missing semicolon
  {
    pattern: /^(?!\s*(if|for|while|class|public|private|protected|\/\/|\/\*|\*|import|package|try|catch|else|finally|switch|case|default|\{|\}|\)|@)).*[^;{}\s]\s*$/,
    type: 'SyntaxError',
    category: 'Syntax',
    severity: 'error',
    getTitle: () => 'Missing semicolon at end of statement',
    getWhyItHappened: () => 'Java requires semicolons to terminate most statements. Unlike Python, newlines do not end statements in Java.',
    getFix: (_, fullLine) => ({ before: fullLine, after: fullLine.trimEnd() + ';' }),
    getRememberThis: () => 'Every Java statement (not blocks) must end with a semicolon.',
    getLearnMore: () => ({ title: 'Java Syntax', description: 'Statement termination in Java.', tag: '#java' }),
    getQuiz: () => ({
      question: 'What terminates a statement in Java?',
      options: ['a) Newline', 'b) Colon', 'c) Semicolon', 'd) Nothing'],
      correctIndex: 2,
      explanation: 'Java uses semicolons to terminate statements.',
    }),
  },
  // Null assignment risk
  {
    pattern: /=\s*null\s*;/,
    type: 'NullPointerException',
    category: 'NullPointer',
    severity: 'warning',
    getTitle: () => 'Variable set to null — risk of NullPointerException',
    getWhyItHappened: () => 'When a variable is null, calling methods on it throws NullPointerException. Always null-check before use.',
    getFix: (_, fullLine) => ({ before: fullLine, after: `${fullLine}\n// TODO: check != null before using this variable` }),
    getRememberThis: () => 'Always null-check before calling methods on objects.',
    getLearnMore: () => ({ title: 'Null Safety', description: 'Avoiding NullPointerException.', tag: '#java' }),
    getQuiz: () => ({
      question: 'What happens when you call a method on null in Java?',
      options: ['a) Returns null', 'b) NullPointerException', 'c) Compile error always', 'd) Returns default value'],
      correctIndex: 1,
      explanation: 'Calling methods on null throws NullPointerException at runtime.',
    }),
  },
  // String comparison with ==
  {
    pattern: /\w+\s*==\s*"[^"]*"|"[^"]*"\s*==\s*\w+/,
    type: 'Logic Error',
    category: 'Logic',
    severity: 'error',
    getTitle: () => 'Comparing String with == instead of .equals()',
    getWhyItHappened: () => "In Java, '==' compares object references, not content. Use .equals() for string value comparison.",
    getFix: (_, fullLine) => {
      const fixed = fullLine.replace(/(\w+)\s*==\s*"([^"]*)"/, '$1.equals("$2")');
      return { before: fullLine, after: fixed };
    },
    getRememberThis: () => 'For String comparison, always use .equals(), never ==.',
    getLearnMore: () => ({ title: 'String Comparison', description: 'Reference vs value equality in Java.', tag: '#java' }),
    getQuiz: () => ({
      question: 'How should you compare string content in Java?',
      options: ['a) str1 == str2', 'b) str1.equals(str2)', 'c) str1.compare(str2)', 'd) str1 = str2'],
      correctIndex: 1,
      explanation: '== compares references; .equals() compares actual string content.',
    }),
  },
  // parseInt without error handling
  {
    pattern: /Integer\.parseInt\s*\(/,
    type: 'NumberFormatException',
    category: 'Type',
    severity: 'warning',
    getTitle: () => 'Integer.parseInt() may throw NumberFormatException',
    getWhyItHappened: () => 'Integer.parseInt() throws NumberFormatException if the string is not a valid integer. Wrap in try-catch or validate first.',
    getFix: (_, fullLine) => ({ before: fullLine, after: `try {\n    ${fullLine.trim()}\n} catch (NumberFormatException e) {\n    System.out.println("Invalid number: " + e.getMessage());\n}` }),
    getRememberThis: () => 'Always wrap parseInt in try-catch or validate the input string first.',
    getLearnMore: () => ({ title: 'Exception Handling', description: 'Handling parse errors in Java.', tag: '#java' }),
    getQuiz: () => ({
      question: 'What happens if Integer.parseInt receives "abc"?',
      options: ['a) Returns 0', 'b) Returns null', 'c) Throws NumberFormatException', 'd) Returns -1'],
      correctIndex: 2,
      explanation: 'parseInt throws NumberFormatException for non-numeric strings.',
    }),
  },
  // Array index out of bounds risk
  {
    pattern: /\w+\[\d+\]/,
    type: 'ArrayIndexOutOfBoundsException',
    category: 'Runtime',
    severity: 'error',
    getTitle: () => 'Array index access — verify it is within bounds',
    getWhyItHappened: () => 'Accessing an array index outside 0 to length-1 throws ArrayIndexOutOfBoundsException.',
    getFix: (_, fullLine) => ({ before: fullLine, after: `// Verify index < array.length\n${fullLine}` }),
    getRememberThis: () => 'Java arrays are zero-indexed. Valid indices: 0 to length-1.',
    getLearnMore: () => ({ title: 'Array Access', description: 'Safe array indexing in Java.', tag: '#java' }),
    getQuiz: () => ({
      question: 'Valid indices for a Java array of length 5?',
      options: ['a) 1 to 5', 'b) 0 to 5', 'c) 0 to 4', 'd) 1 to 4'],
      correctIndex: 2,
      explanation: 'Arrays are zero-indexed: 0, 1, 2, 3, 4 for length 5.',
    }),
  },
  // ClassCastException risk
  {
    pattern: /\([A-Z]\w+\)\s*\w+/,
    type: 'ClassCastException',
    category: 'Type',
    severity: 'error',
    getTitle: () => 'Explicit cast detected — may throw ClassCastException',
    getWhyItHappened: () => 'Casting to an incompatible type throws ClassCastException. Use instanceof to check the type before casting.',
    getFix: (_, fullLine) => ({ before: fullLine, after: `// Check with instanceof before casting:\n// if (obj instanceof TargetType) {\n${fullLine}` }),
    getRememberThis: () => 'Always use instanceof to verify type before casting.',
    getLearnMore: () => ({ title: 'Type Casting', description: 'Safe casting in Java.', tag: '#java' }),
    getQuiz: () => ({
      question: 'How do you avoid ClassCastException?',
      options: ['a) Do not cast', 'b) Use instanceof before casting', 'c) Use try-catch always', 'd) Use == for type check'],
      correctIndex: 1,
      explanation: 'instanceof checks the runtime type, making the cast safe.',
    }),
  },
  // StackOverflowError (infinite recursion)
  {
    pattern: /(\w+)\s*\([^)]*\)\s*\{[^}]*\1\s*\(/,
    type: 'StackOverflowError',
    category: 'Logic',
    severity: 'error',
    getTitle: () => 'Potential infinite recursion detected',
    getWhyItHappened: () => 'A method that calls itself without a valid base case will recurse infinitely and throw StackOverflowError.',
    getFix: (_, fullLine) => ({ before: fullLine, after: `// Ensure your recursive method has a base case that stops recursion\n${fullLine}` }),
    getRememberThis: () => 'Every recursive method needs a base case to stop recursion.',
    getLearnMore: () => ({ title: 'Recursion', description: 'Base cases and recursion depth.', tag: '#java' }),
    getQuiz: () => ({
      question: 'What causes StackOverflowError?',
      options: ['a) Too many variables', 'b) Infinite recursion without base case', 'c) Large arrays', 'd) Missing semicolon'],
      correctIndex: 1,
      explanation: 'Infinite recursion exhausts the call stack, causing StackOverflowError.',
    }),
  },
  // Unchecked division
  {
    pattern: /\/\s*0(?![.\d])/,
    type: 'ArithmeticException',
    category: 'Logic',
    severity: 'error',
    getTitle: () => 'Division by zero — throws ArithmeticException',
    getWhyItHappened: () => 'Dividing an integer by zero in Java throws ArithmeticException. Always validate divisors before dividing.',
    getFix: (_, fullLine) => ({ before: fullLine, after: `if (divisor != 0) {\n    ${fullLine.trim()}\n}` }),
    getRememberThis: () => 'Guard all divisions: if (divisor != 0) before dividing.',
    getLearnMore: () => ({ title: 'ArithmeticException', description: 'Division safety in Java.', tag: '#java' }),
    getQuiz: () => ({
      question: 'What does Java throw when you divide an integer by 0?',
      options: ['a) NullPointerException', 'b) ArithmeticException', 'c) NumberFormatException', 'd) Infinity'],
      correctIndex: 1,
      explanation: 'Java throws ArithmeticException: / by zero for integer division.',
    }),
  },
  // Checked exception not handled
  {
    pattern: /new\s+FileInputStream|new\s+FileReader|new\s+FileWriter|Class\.forName/,
    type: 'Checked Exception',
    category: 'Syntax',
    severity: 'error',
    getTitle: () => 'Checked exception must be caught or declared in method signature',
    getWhyItHappened: () => 'Java requires checked exceptions (like IOException) to be either caught with try-catch or declared with "throws" in the method signature.',
    getFix: (_, fullLine) => ({
      before: fullLine,
      after: `try {\n    ${fullLine.trim()}\n} catch (IOException e) {\n    e.printStackTrace();\n}`,
    }),
    getRememberThis: () => 'Handle checked exceptions with try-catch or declare throws in the method.',
    getLearnMore: () => ({ title: 'Checked Exceptions', description: 'Java exception handling.', tag: '#java' }),
    getQuiz: () => ({
      question: 'How must checked exceptions be handled in Java?',
      options: ['a) Ignored', 'b) Caught or declared with throws', 'c) Only thrown, never caught', 'd) Converted to runtime exceptions'],
      correctIndex: 1,
      explanation: 'Java forces you to handle checked exceptions or declare them with throws.',
    }),
  },
  // Using = in condition (always true/false)
  {
    pattern: /if\s*\(\s*\w+\s*=\s*[^=]/,
    type: 'Logic Error',
    category: 'Logic',
    severity: 'error',
    getTitle: () => 'Assignment inside if condition (did you mean ==?)',
    getWhyItHappened: () => "Using '=' (assignment) inside an if condition assigns a value and uses the result as the condition — likely a bug. Use '==' for comparison.",
    getFix: (_, fullLine) => ({ before: fullLine, after: fullLine.replace(/if\s*\(\s*(\w+)\s*=\s*([^=])/, 'if ($1 == $2') }),
    getRememberThis: () => 'In if conditions, use == to compare, not = to assign.',
    getLearnMore: () => ({ title: 'Comparison vs Assignment', description: 'Common Java logic bug.', tag: '#java' }),
    getQuiz: () => ({
      question: 'What is likely wrong with: if (x = 5) {...}?',
      options: ['a) Nothing, it is valid', 'b) Should use == for comparison', 'c) Should use === instead', 'd) Parentheses are wrong'],
      correctIndex: 1,
      explanation: '= assigns, == compares. In conditions you almost always want ==.',
    }),
  },
  // Missing return statement risk
  {
    // Matches non-void method and uses negative lookahead to ensure NO return exists before the closing brace
    pattern: /\b(public|private|protected|static|\s)*\b(int|double|float|String|long|boolean|char|[A-Z]\w+)\s+\w+\s*\([^)]*\)\s*(throws\s+[\w\s,]+)?\s*\{(?![^}]*?\breturn\b)[^}]*\}/,
    type: 'Compilation Error',
    category: 'Syntax',
    severity: 'error',
    getTitle: () => 'Missing return statement in non-void method',
    getWhyItHappened: () => 'A non-void Java method must return a value on every possible code path. Missing return statements cause a compilation error.',
    getFix: (_, fullLine) => ({ before: fullLine, after: `    return defaultValue; // Ensure all branches return a value` }),
    getRememberThis: () => 'Every non-void method must return a compatible value on every code path.',
    getLearnMore: () => ({ title: 'Return Statements', description: 'Java method return rules.', tag: '#java' }),
    getQuiz: () => ({
      question: 'What error occurs if a non-void method has a missing return?',
      options: ['a) RuntimeException', 'b) Compilation error', 'c) NullPointerException', 'd) None, Java adds it'],
      correctIndex: 1,
      explanation: 'Java requires all code paths in non-void methods to have a return statement.',
    }),
  },

  // ── Java Standard Library Patterns ─────────────────────────────────────────
  // Scanner not closed (resource leak)
  {
    pattern: /new\s+Scanner\s*\(/,
    type: 'Resource Leak',
    category: 'Resource',
    severity: 'warning',
    getTitle: () => 'Scanner not closed — wrap in try-with-resources',
    getWhyItHappened: () => 'A Scanner wrapping System.in or a file holds resources that should be closed. Use try-with-resources to auto-close it.',
    getFix: (_, fullLine) => ({
      before: fullLine,
      after: `try (Scanner sc = new Scanner(System.in)) {\n    // use sc here — auto-closed\n}`,
    }),
    getRememberThis: () => 'Use try-with-resources for Scanner, FileReader, and other Closeable objects.',
    getLearnMore: () => ({ title: 'Try-with-Resources', description: 'Auto-closing resources in Java.', tag: '#java' }),
    getQuiz: () => ({
      question: 'How do you ensure a Scanner is always closed?',
      options: ['a) Call sc.close() manually', 'b) Use try-with-resources', 'c) Use finally block only', 'd) It closes automatically'],
      correctIndex: 1,
      explanation: 'try (Scanner sc = ...) {} auto-closes sc even if an exception is thrown.',
    }),
    validate: (_, line, fullCode) => {
      // Don't flag if it's in a try-with-resources
      if (line.includes('try (') || line.includes('try(')) return false;
      // Don't flag if .close() is found anywhere in the code
      if (fullCode.includes('.close()')) return false;
      return true;
    },
  },
  // HashMap get without null check
  {
    pattern: /\.get\s*\(\s*\w+\s*\)\s*\./,
    type: 'NullPointerException',
    category: 'NullPointer',
    severity: 'warning',
    getTitle: () => 'Map.get() result used directly — may be null',
    getWhyItHappened: () => 'HashMap.get() returns null when the key is not found. Calling a method on it immediately causes NullPointerException.',
    getFix: (_, fullLine) => ({
      before: fullLine,
      after: `String value = map.get(key);\nif (value != null) {\n    value.doSomething();\n}`,
    }),
    getRememberThis: () => 'Always null-check Map.get() results before using them.',
    getLearnMore: () => ({ title: 'HashMap Safety', description: 'Null returns from Map.get().', tag: '#java' }),
    getQuiz: () => ({
      question: 'What does HashMap.get() return for a missing key?',
      options: ['a) An empty string', 'b) 0', 'c) null', 'd) Throws KeyException'],
      correctIndex: 2,
      explanation: 'HashMap.get() returns null for missing keys. Calling methods on null throws NPE.',
    }),
  },
  // ArrayList without generic type
  {
    pattern: /new\s+ArrayList\s*\(\s*\)/,
    type: 'Raw Type Warning',
    category: 'Type',
    severity: 'warning',
    getTitle: () => 'ArrayList created without generic type parameter',
    getWhyItHappened: () => 'Using raw ArrayList (without <Type>) disables compile-time type checking and can cause ClassCastException at runtime.',
    getFix: (_, fullLine) => ({ before: fullLine, after: fullLine.replace('new ArrayList()', 'new ArrayList<String>()') }),
    getRememberThis: () => 'Always specify the generic type: new ArrayList<String>().',
    getLearnMore: () => ({ title: 'Java Generics', description: 'Type-safe collections.', tag: '#java' }),
    getQuiz: () => ({
      question: 'What is the correct way to create an ArrayList of Strings?',
      options: ['a) new ArrayList()', 'b) new ArrayList<String>()', 'c) new List<String>()', 'd) ArrayList.of(String)'],
      correctIndex: 1,
      explanation: 'Generic types prevent ClassCastException and improve type safety.',
    }),
  },
  // Thread.sleep without try-catch
  {
    pattern: /Thread\.sleep\s*\(/,
    type: 'InterruptedException',
    category: 'Syntax',
    severity: 'error',
    getTitle: () => 'Thread.sleep() must handle InterruptedException',
    getWhyItHappened: () => 'Thread.sleep() is a checked exception method. You must either surround it with try-catch or declare throws InterruptedException.',
    getFix: (_, fullLine) => ({ before: fullLine, after: `try {\n    ${fullLine.trim()}\n} catch (InterruptedException e) {\n    Thread.currentThread().interrupt();\n}` }),
    getRememberThis: () => 'Always catch InterruptedException and call Thread.currentThread().interrupt().',
    getLearnMore: () => ({ title: 'Thread Safety', description: 'Interruption handling in Java.', tag: '#java' }),
    getQuiz: () => ({
      question: 'What must you do when calling Thread.sleep()?',
      options: ['a) Nothing special', 'b) Handle InterruptedException', 'c) Import thread library', 'd) Use synchronized'],
      correctIndex: 1,
      explanation: 'Thread.sleep() is a checked exception that must be caught or declared.',
    }),
    validate: (_, line, fullCode) => {
      // Don't flag if method signature has 'throws InterruptedException'
      const hasThrows = /throws\s+[\w\s,]*InterruptedException/.test(fullCode);
      if (hasThrows) return false;
      // Don't flag if already in a try-catch block (simplified check)
      if (fullCode.includes('catch') && (fullCode.includes('InterruptedException') || fullCode.includes('Exception'))) return false;
      return true;
    },
  },
  // System.out.println with + concatenation (use StringBuilder)
  {
    pattern: /System\.out\.println\s*\([^)]*\+[^)]*\)/,
    type: 'Performance',
    category: 'Logic',
    severity: 'suggestion',
    getTitle: () => 'String concatenation in println — use String.format() or StringBuilder',
    getWhyItHappened: () => 'Using + inside println creates multiple intermediate String objects. For complex output, String.format() or StringBuilder is more efficient.',
    getFix: (_, fullLine) => ({ before: fullLine, after: fullLine.replace(/System\.out\.println\((.+)\)/, 'System.out.printf("%s%n", $1)') }),
    getRememberThis: () => 'Prefer String.format() or printf() over + concatenation in output.',
    getLearnMore: () => ({ title: 'String Performance', description: 'Efficient string handling in Java.', tag: '#java' }),
    getQuiz: () => ({
      question: 'Which is most efficient for building complex strings?',
      options: ['a) "a" + "b" + "c"', 'b) StringBuilder.append()', 'c) Both are equal', 'd) String.concat()'],
      correctIndex: 1,
      explanation: 'StringBuilder avoids creating multiple intermediate String objects.',
    }),
  },
  // Iterator without hasNext check
  {
    pattern: /\.next\s*\(\s*\)/,
    type: 'NoSuchElementException',
    category: 'Runtime',
    severity: 'error',
    getTitle: () => 'iterator.next() — always check hasNext() first',
    getWhyItHappened: () => 'Calling next() on an exhausted iterator throws NoSuchElementException. Always verify with hasNext() before calling next().',
    getFix: (_, fullLine) => ({ before: fullLine, after: `if (iterator.hasNext()) {\n    ${fullLine.trim()}\n}` }),
    getRememberThis: () => 'Always call hasNext() before next() when manually iterating.',
    getLearnMore: () => ({ title: 'Iterator Pattern', description: 'Safe iteration in Java.', tag: '#java' }),
    getQuiz: () => ({
      question: 'What should you call before iterator.next()?',
      options: ['a) iterator.peek()', 'b) iterator.hasNext()', 'c) iterator.size()', 'd) Nothing'],
      correctIndex: 1,
      explanation: 'hasNext() checks if elements remain; calling next() on an empty iterator throws NoSuchElementException.',
    }),
  },
  // File.delete() check
  {
    pattern: /\.delete\s*\(\s*\)/,
    type: 'File Operation Warning',
    category: 'Logic',
    severity: 'warning',
    getTitle: () => 'File.delete() return value ignored',
    getWhyItHappened: () => 'File.delete() returns false if the file could not be deleted. It does not throw an exception on failure. Always check the return value.',
    getFix: (_, fullLine) => ({ before: fullLine, after: `if (!file.delete()) {\n    System.err.println("Failed to delete the file");\n}` }),
    getRememberThis: () => 'File.delete() returns a boolean. A false result means the delete failed.',
    getLearnMore: () => ({ title: 'Java File I/O', description: 'Handling file deletions.', tag: '#java' }),
    getQuiz: () => ({ question: 'How does File.delete() signal failure?', options: ['a) Throws IOException', 'b) Throws FileSystemException', 'c) Returns false', 'd) Returns null'], correctIndex: 2, explanation: 'File.delete() returns true on success and false on failure.' }),
  },
  // Optional.get() without isPresent()
  {
    pattern: /\.get\s*\(\s*\)/,
    type: 'NoSuchElementException',
    category: 'NullPointer',
    severity: 'error',
    getTitle: () => 'Optional.get() called without isPresent() check',
    getWhyItHappened: () => 'Calling Optional.get() on an empty Optional throws NoSuchElementException. Use orElse(), orElseGet(), or check isPresent() first.',
    getFix: (_, fullLine) => ({ before: fullLine, after: `optionalValue.orElse(defaultValue);  // Safe alternative` }),
    getRememberThis: () => 'Use .orElse() or .ifPresent() instead of .get() for safer Optional handling.',
    getLearnMore: () => ({ title: 'Java Optional', description: 'Safe Optional usage.', tag: '#java' }),
    getQuiz: () => ({ question: 'What happens if you call Optional.get() on an empty Optional?', options: ['a) Returns null', 'b) Returns empty string', 'c) Throws NoSuchElementException', 'd) Throws NullPointerException'], correctIndex: 2, explanation: 'Calling .get() on an empty Optional is unsafe and throws NoSuchElementException.' }),
  },
  // BigInteger immutability
  {
    pattern: /\bBigInteger\s+\w+\s*=.+\n?\s*\w+\.(add|subtract|multiply|divide|pow)\s*\(/,
    type: 'Logic Error',
    category: 'Logic',
    severity: 'warning',
    getTitle: () => 'BigInteger is immutable — result of operation is ignored',
    getWhyItHappened: () => 'BigInteger objects are immutable. Methods like add() and multiply() return a NEW BigInteger instead of modifying the existing one.',
    getFix: (_, fullLine) => ({ before: fullLine, after: `val = val.add(anotherVal);  // Reassign result` }),
    getRememberThis: () => 'Always reassign the result when using BigInteger or BigDecimal operations.',
    getLearnMore: () => ({ title: 'BigInteger', description: 'Immutability in Java.', tag: '#java' }),
    getQuiz: () => ({ question: 'What happens to "a" in "a.add(b)" where "a" is a BigInteger?', options: ['a) "a" is modified', 'b) "a" remains unchanged', 'c) "a" becomes null', 'd) Throws an exception'], correctIndex: 1, explanation: 'BigInteger is immutable; the result must be captured or reassigned.' }),
  },
  // Arrays.sort() on objects
  {
    pattern: /Arrays\.sort\s*\(\s*[^,)]+\s*\)/,
    type: 'ClassCastException',
    category: 'Type',
    severity: 'error',
    getTitle: () => 'Arrays.sort() on objects — ensure they implement Comparable',
    getWhyItHappened: () => 'Sorting an array of objects requires the objects to implement the Comparable interface, or you must provide a Comparator. Otherwise, it throws ClassCastException.',
    getFix: (_, fullLine) => ({ before: fullLine, after: `Arrays.sort(myArray, (a, b) -> a.getProperty() - b.getProperty());  // Use custom comparator` }),
    getRememberThis: () => 'Objects sorted by Arrays.sort() must be Comparable or use a Comparator.',
    getLearnMore: () => ({ title: 'Java Sorting', description: 'Comparable vs Comparator.', tag: '#java' }),
    getQuiz: () => ({ question: 'What interface is required for natural sorting in Java?', options: ['a) Sortable', 'b) Comparable', 'c) Runnable', 'd) Serializable'], correctIndex: 1, explanation: 'Comparable defines the natural ordering for objects.' }),
  },
  // ConcurrentModificationException
  {
    pattern: /for\s*\(\s*\w+\s+\w+\s*:\s*\w+\s*\)\s*\{[^}]*\.remove\s*\(/,
    type: 'ConcurrentModificationException',
    category: 'Runtime',
    severity: 'error',
    getTitle: () => 'Modifying a collection inside an enhanced for-loop',
    getWhyItHappened: () => 'Removing items from a collection while iterating over it with a for-each loop throws ConcurrentModificationException. Use an Iterator or removeIf().',
    getFix: (_, fullLine) => ({ before: fullLine, after: `list.removeIf(item -> item.shouldRemove());  // Modern safe way` }),
    getRememberThis: () => 'Never modify a collection using its own methods (like remove) inside a for-each loop.',
    getLearnMore: () => ({ title: 'Collection Modification', description: 'Safe removal while iterating.', tag: '#java' }),
    getQuiz: () => ({ question: 'What exception is thrown when removing items in a for-each loop?', options: ['a) NullPointerException', 'b) ConcurrentModificationException', 'c) IllegalStateException', 'd) ArrayIndexOutOfBoundsException'], correctIndex: 1, explanation: 'The fast-fail iterator detects modifications and throws ConcurrentModificationException.' }),
  },
  // Thread.stop()
  {
    pattern: /\.\bstop\s*\(\s*\)/,
    type: 'Deprecated / Dangerous',
    category: 'Concurrency',
    severity: 'error',
    getTitle: () => 'Thread.stop() is deprecated and inherently unsafe',
    getWhyItHappened: () => 'Thread.stop() kills a thread instantly, often leaving shared objects in an inconsistent state. Use a volatile flag or interrupt() instead.',
    getFix: (_, fullLine) => ({ before: fullLine, after: `thread.interrupt();  // Safer way to signal stop` }),
    getRememberThis: () => 'Never use Thread.stop(). Use cooperative cancellation instead.',
    getLearnMore: () => ({ title: 'Thread Cancellation', description: 'Why stop() is dangerous.', tag: '#java' }),
    getQuiz: () => ({ question: 'Why is Thread.stop() dangerous?', options: ['a) It is slow', 'b) It can leave objects in inconsistent states', 'c) It is not supported on Linux', 'd) It uses too much CPU'], correctIndex: 1, explanation: 'stop() unlocks all monitors, exposing potentially corrupt data structures.' }),
  },
  // URL constructor
  {
    pattern: /new\s+URL\s*\(/,
    type: 'MalformedURLException',
    category: 'Syntax',
    severity: 'error',
    getTitle: () => 'URL constructor may throw MalformedURLException',
    getWhyItHappened: () => 'Creating a URL from a string requires handling MalformedURLException if the string is not a valid URL format.',
    getFix: (_, fullLine) => ({ before: fullLine, after: `try {\n    URL url = new URL(urlString);\n} catch (MalformedURLException e) {\n    System.err.println("Invalid URL: " + e.getMessage());\n}` }),
    getRememberThis: () => 'Always wrap new URL() in a try-catch for MalformedURLException.',
    getLearnMore: () => ({ title: 'Java Networking', description: 'URL handling in Java.', tag: '#java' }),
    getQuiz: () => ({ question: 'What exception is thrown for an invalid URL string?', options: ['a) IOException', 'b) MalformedURLException', 'c) NetworkException', 'd) URISyntaxException'], correctIndex: 1, explanation: 'MalformedURLException is thrown when a string has no protocol or an invalid format.' }),
  },
  // new Integer (deprecated/performance)
  {
    pattern: /new\s+Integer\s*\(/,
    type: 'Performance Warning',
    category: 'Logic',
    severity: 'suggestion',
    getTitle: () => 'new Integer() is deprecated — use Integer.valueOf()',
    getWhyItHappened: () => 'new Integer() always creates a new object. Integer.valueOf() uses a cache for common values (-128 to 127), which is significantly more memory-efficient.',
    getFix: (_, fullLine) => ({ before: fullLine, after: fullLine.replace(/new\s+Integer\s*\(/, 'Integer.valueOf(') }),
    getRememberThis: () => 'Use Integer.valueOf() instead of the constructor for wrapper types.',
    getLearnMore: () => ({ title: 'Wrapper Types', description: 'Caching and autoboxing.', tag: '#java' }),
    getQuiz: () => ({ question: 'Which is more memory-efficient for small numbers?', options: ['a) new Integer(10)', 'b) Integer.valueOf(10)', 'c) (Integer)10', 'd) Both are identical'], correctIndex: 1, explanation: 'valueOf() uses a cache for small integers, avoiding unnecessary object creation.' }),
  },
  // String.getBytes() without charset
  {
    pattern: /\.\bgetBytes\s*\(\s*\)/,
    type: 'Portability Warning',
    category: 'Runtime',
    severity: 'warning',
    getTitle: () => 'String.getBytes() uses platform default charset',
    getWhyItHappened: () => 'Without an explicit charset, getBytes() uses the OS default encoding. This can cause data corruption when the code runs on different platforms. Always specify StandardCharsets.UTF_8.',
    getFix: (_, fullLine) => ({ before: fullLine, after: fullLine.replace('.getBytes()', '.getBytes(StandardCharsets.UTF_8)') }),
    getRememberThis: () => 'Always specify a charset (like UTF_8) when converting Strings to bytes.',
    getLearnMore: () => ({ title: 'Character Encodings', description: 'Safe String/byte conversion.', tag: '#java' }),
    getQuiz: () => ({ question: 'What happens if you use getBytes() without a charset?', options: ['a) Always UTF-8', 'b) Uses platform default (unsafe)', 'c) Compile error', 'd) Random encoding'], correctIndex: 1, explanation: 'Using the platform default makes your code non-portable across different operating systems.' }),
  },
  // Scanner newline skipping
  {
    pattern: /\.\bnextInt\s*\(\s*\).*\n.*?\.\bnextLine\s*\(\s*\)/,
    type: 'Input Logic Error',
    category: 'Logic',
    severity: 'warning',
    getTitle: () => 'Scanner nextLine() after nextInt() — skips input',
    getWhyItHappened: () => 'nextInt() doesn\'t consume the trailing newline character. The following nextLine() will read that newline as an empty string instead of waiting for user input.',
    getFix: (_, fullLine) => ({ before: fullLine, after: `int val = sc.nextInt();\nsc.nextLine();  // Consume the leftover newline\nString str = sc.nextLine();` }),
    getRememberThis: () => 'Always consume the newline with nextLine() after nextInt() or nextDouble().',
    getLearnMore: () => ({ title: 'Java Scanner', description: 'Pitfalls of using nextLine() with numeric inputs.', tag: '#java' }),
    getQuiz: () => ({ question: 'Why does nextLine() after nextInt() seem to "skip" input?', options: ['a) It is faster', 'b) nextInt() leaves a newline in the buffer', 'c) nextLine() only works once', 'd) Buffer overflows'], correctIndex: 1, explanation: 'nextInt() reads only the number, leaving the ENTER key (newline) in the scanner buffer.' }),
  },
  // Binary Search on unsorted array
  {
    pattern: /Arrays\.binarySearch\s*\(/,
    type: 'Logic Error',
    category: 'Logic',
    severity: 'error',
    getTitle: () => 'Binary search — array MUST be sorted first',
    getWhyItHappened: () => 'binarySearch() has undefined behavior if the array is not sorted. It may return -1 or a wrong index even if the element is present.',
    getFix: (_, fullLine) => ({ before: fullLine, after: `Arrays.sort(myArray);\nint index = Arrays.binarySearch(myArray, target);` }),
    getRememberThis: () => 'Binary search only works on sorted collections.',
    getLearnMore: () => ({ title: 'Binary Search', description: 'Prerequisites for searching algorithms.', tag: '#java' }),
    getQuiz: () => ({ question: 'What is the prerequisite for binarySearch()?', options: ['a) Array must be small', 'b) Array must be sorted', 'c) Array must be empty', 'd) Array must be of type String'], correctIndex: 1, explanation: 'The binary search algorithm relies on sorted data to divide the search space.' }),
  },
  // AtomicInteger ++ mistake
  {
    pattern: /\.\bgetAndIncrement\s*\(\s*\)/,
    type: 'Atomicity Mistake',
    category: 'Concurrency',
    severity: 'error',
    getTitle: () => 'Using ++ on AtomicInteger — use getAndIncrement() instead',
    getWhyItHappened: () => 'Simple increment operator (++) is NOT atomic, even on AtomicInteger wrappers. You must use the provided atomic methods like .getAndIncrement() or .incrementAndGet().',
    getFix: (_, fullLine) => ({ before: fullLine, after: `atomicInt.getAndIncrement(); // Atomic operation` }),
    getRememberThis: () => 'Always use dedicated methods on Atomic classes to guarantee thread-safety.',
    getLearnMore: () => ({ title: 'Atomic Variables', description: 'Thread-safe counters in Java.', tag: '#java' }),
    getQuiz: () => ({ question: 'Is "myAtomicInt++" thread-safe?', options: ['a) Yes, always', 'b) No, it performs non-atomic read/modify/write', 'c) Only in single-threaded code', 'd) Yes, if volatile'], correctIndex: 1, explanation: 'The ++ operator is never atomic in Java; it involves multiple machine instructions.' }),
  },
  // CountDownLatch await without countDown
  {
    pattern: /CountDownLatch\s+\w+\s*=.+new\s+CountDownLatch\s*\(\s*(\d+)\s*\)/,
    type: 'Deadlock Risk',
    category: 'Concurrency',
    severity: 'error',
    getTitle: (match) => `CountDownLatch with count ${match[1]} — ensure all counts are released`,
    getWhyItHappened: (match) => `You've created a latch that expects ${match[1]} signals. If countDown() isn't called exactly that many times, any thread calling await() will wait forever.`,
    getFix: (_, fullLine) => ({ before: fullLine, after: `latch.countDown(); // Call this when a task is finished` }),
    getRememberThis: () => 'Always call countDown() in a finally block to ensure it runs even if an exception occurs.',
    getLearnMore: () => ({ title: 'CountDownLatch', description: 'Synchronising multiple threads.', tag: '#java' }),
    getQuiz: () => ({ question: 'What happens if countDown() is not called enough times?', options: ['a) Exception thrown', 'b) await() returns false', 'c) Thread waits indefinitely (deadlock)', 'd) Latch is ignored'], correctIndex: 2, explanation: 'await() blocks until the internal count reaches zero.' }),
  },
];




const C_PATTERNS: ErrorPattern[] = [
  // Keyword Typos
  {
    pattern: /\b(incude|mainn|retrun|prntf|scnf)\b/,
    type: 'SyntaxError',
    category: 'Syntax',
    severity: 'error',
    getTitle: (match) => `Misspelled keyword: '${match[1]}' — did you mean '${match[1].replace('incude', 'include').replace('mainn', 'main').replace('retrun', 'return').replace('prntf', 'printf').replace('scnf', 'scanf')}'?`,
    getWhyItHappened: (match) => `C keywords must be spelled exactly. '${match[1]}' is not a valid C keyword.`,
    getFix: (match, fullLine) => ({ before: fullLine, after: fullLine.replace(match[1], match[1].replace('incude', 'include').replace('mainn', 'main').replace('retrun', 'return').replace('prntf', 'printf').replace('scnf', 'scanf')) }),
    getRememberThis: () => 'C keywords are case-sensitive. Check your #include and function names.',
    getLearnMore: () => ({ title: 'C Keywords', description: 'List of reserved keywords in C.', tag: '#c' }),
    getQuiz: () => ({ question: 'Which is the correct keyword for the main entry point?', options: ['a) main', 'b) mainn', 'c) Main', 'd) start'], correctIndex: 0, explanation: 'C uses the 4-letter lowercase keyword "main" for the program entry point.' }),
  },
  // Missing semicolon
  {
    pattern: /^(?!\s*(if|for|while|#|\/\/|\/\*|\*|else|\{|\}|\)|struct|enum|union)).*[^;{}\s]\s*$/,
    type: 'SyntaxError',
    category: 'Syntax',
    severity: 'error',
    getTitle: () => 'Missing semicolon at end of statement',
    getWhyItHappened: () => 'C requires semicolons to terminate statements. Missing one causes a compile error.',
    getFix: (_, fullLine) => ({ before: fullLine, after: fullLine.trimEnd() + ';' }),
    getRememberThis: () => 'Every C statement must end with a semicolon.',
    getLearnMore: () => ({ title: 'C Syntax', description: 'Statement termination in C.', tag: '#c' }),
    getQuiz: () => ({
      question: 'What terminates a statement in C?',
      options: ['a) Newline', 'b) Colon', 'c) Semicolon', 'd) Space'],
      correctIndex: 2,
      explanation: 'C uses semicolons to terminate statements.',
    }),
    validate: (_, line, fullCode) => {
      // Don't flag if the next non-empty line starts with {
      const allLines = fullCode.split('\n');
      const trimmedLine = line.trim();
      const currentLineIdx = allLines.findIndex(l => l.trim().includes(trimmedLine));
      if (currentLineIdx !== -1) {
        for (let i = currentLineIdx + 1; i < allLines.length; i++) {
          const nextLine = allLines[i].trim();
          if (nextLine === '') continue;
          if (nextLine.startsWith('{')) return false;
          break;
        }
      }
      return true;
    },
  },
  // malloc without free
  {
    pattern: /\bmalloc\s*\(/,
    type: 'Memory Leak',
    category: 'Memory',
    severity: 'warning',
    getTitle: () => 'malloc() used — ensure matching free()',
    getWhyItHappened: () => 'malloc() allocates heap memory that must be manually freed. Forgetting free() causes memory leaks that accumulate over time.',
    getFix: (_, fullLine) => ({
      before: fullLine,
      after: `int *ptr = malloc(sizeof(int));\nif (ptr == NULL) { /* handle allocation failure */ }\n// ... use ptr ...\nfree(ptr);  // Always free when done`,
    }),
    getRememberThis: () => 'Every malloc() needs a matching free(). Check for NULL after malloc.',
    getLearnMore: () => ({ title: 'Memory Management', description: 'malloc and free in C.', tag: '#c' }),
    getQuiz: () => ({
      question: 'What must you always do after malloc() when done with the memory?',
      options: ['a) Set to NULL', 'b) Call free()', 'c) Call delete()', 'd) Nothing'],
      correctIndex: 1,
      explanation: 'Always call free() to release malloc\'d memory and prevent leaks.',
    }),
    validate: (match, _, fullCode) => {
      // Find pointer name (e.g. ptr in 'int *ptr = malloc(...)')
      const ptrNameMatch = fullCode.match(new RegExp(`(\\w+)\\s*=\\s*${match[0].replace('(', '\\(')}`));
      if (!ptrNameMatch) return true;
      const ptrName = ptrNameMatch[1];
      // Search for corresponding free(ptr)
      return !fullCode.includes(`free(${ptrName})`);
    },
  },
  // NULL pointer dereference
  {
    pattern: /(\w+)\s*->|(\w+)\[.*\]|\*(\w+)/, // Looks for dereferences
    type: 'Segmentation Fault',
    category: 'Memory',
    severity: 'error',
    validate: (match, _, fullCode) => {
      const ptrName = match[1] || match[2] || match[3];
      // Only flag if we can find an assignment to NULL for this pointer earlier in the code
      return new RegExp(`\\b${ptrName}\\s*=\\s*NULL\\b`).test(fullCode);
    },
    getTitle: () => 'NULL pointer — dereferencing will cause segfault',
    getWhyItHappened: () => 'Dereferencing a NULL pointer causes a segmentation fault (SIGSEGV). The OS kills the program to prevent illegal memory access.',
    getFix: (_, fullLine) => ({ before: fullLine, after: `${fullLine}\nif (ptr != NULL) {\n    /* safe to use ptr */\n}` }),
    getRememberThis: () => 'Always NULL-check pointers before dereferencing.',
    getLearnMore: () => ({ title: 'Pointer Safety', description: 'NULL pointer safety in C.', tag: '#c' }),
    getQuiz: () => ({
      question: 'What happens when you dereference a NULL pointer in C?',
      options: ['a) Returns 0', 'b) Undefined behavior', 'c) Segmentation fault', 'd) Compile error'],
      correctIndex: 2,
      explanation: 'Dereferencing NULL causes an immediate segmentation fault (crash).',
    }),
  },
  // gets() — unsafe
  {
    pattern: /\bgets\s*\(/,
    type: 'Security Vulnerability',
    category: 'Security',
    severity: 'error',
    getTitle: () => 'gets() is UNSAFE — use fgets() instead',
    getWhyItHappened: () => 'gets() has no bounds checking and was removed in C11. It is a classic buffer overflow vulnerability used in security exploits.',
    getFix: (_, fullLine) => ({ before: fullLine, after: fullLine.replace(/gets\s*\(\s*(\w+)\s*\)/, 'fgets($1, sizeof($1), stdin)') }),
    getRememberThis: () => 'NEVER use gets(). Always use fgets() with a size limit.',
    getLearnMore: () => ({ title: 'Secure Input', description: 'Why gets() is banned.', tag: '#c' }),
    getQuiz: () => ({
      question: 'Why is gets() dangerous?',
      options: ['a) It is slow', 'b) No bounds checking — allows buffer overflow', 'c) It is deprecated only', 'd) It causes memory leaks'],
      correctIndex: 1,
      explanation: 'gets() reads unlimited input, allowing attackers to overflow the buffer.',
    }),
  },
  // scanf %s without width
  {
    pattern: /\bscanf\s*\(\s*".*?%s(?![0-9])"/,
    type: 'Buffer Overflow',
    category: 'Security',
    severity: 'error',
    getTitle: () => 'scanf "%s" without width limit — buffer overflow risk',
    getWhyItHappened: () => 'scanf with "%s" reads unlimited characters. Use "%Ns" where N is the buffer size minus 1 for the null terminator.',
    getFix: (_, fullLine) => ({ before: fullLine, after: fullLine.replace(/%s/, '%99s') }),
    getRememberThis: () => 'Always specify width: "%99s" for a 100-char buffer.',
    getLearnMore: () => ({ title: 'Secure scanf', description: 'Preventing buffer overflows.', tag: '#c' }),
    getQuiz: () => ({
      question: 'How do you safely scanf into a 50-char buffer?',
      options: ['a) scanf("%s", buf)', 'b) scanf("%49s", buf)', 'c) scanf("%50s", buf)', 'd) scanf(buf)'],
      correctIndex: 1,
      explanation: '"%49s" leaves room for the null terminator in a 50-char buffer.',
    }),
  },
  // Array out of bounds write
  {
    pattern: /\w+\[\d+\]\s*=/,
    type: 'Buffer Overflow',
    category: 'Memory',
    severity: 'error',
    getTitle: () => 'Array write — verify index is within allocated bounds',
    getWhyItHappened: () => 'Writing beyond array bounds in C is undefined behavior. It may corrupt other data, cause crashes, or introduce security vulnerabilities.',
    getFix: (_, fullLine) => ({ before: fullLine, after: `// Verify index < array_size before writing\n${fullLine}` }),
    getRememberThis: () => 'C does not check bounds. You must verify indices manually.',
    getLearnMore: () => ({ title: 'Buffer Overflows', description: 'Why bounds checking matters in C.', tag: '#c' }),
    getQuiz: () => ({
      question: 'What happens when you write beyond array bounds in C?',
      options: ['a) Compile error', 'b) Immediate runtime error', 'c) Undefined behavior', 'd) Array auto-resizes'],
      correctIndex: 2,
      explanation: 'C allows out-of-bounds writes — the result is dangerous undefined behavior.',
    }),
  },
  // Dangling pointer (free then use)
  {
    pattern: /\bfree\s*\(\s*(\w+)\s*\)/,
    type: 'Dangling Pointer',
    category: 'Memory',
    severity: 'warning',
    validate: (match, _, fullCode) => {
      const ptrName = match[1];
      // Search for any use of ptrName AFTER this free call
      // This is a rough check for use-after-free
      const codeAfterFree = fullCode.split(match[0])[1] || '';
      return new RegExp(`\\b${ptrName}\\b`).test(codeAfterFree);
    },
    getTitle: () => 'free() called — set pointer to NULL after freeing',
    getWhyItHappened: () => 'After calling free(), the pointer still holds the old address. Using a freed pointer (dangling pointer) is undefined behavior. Set it to NULL immediately after free().',
    getFix: (_, fullLine) => ({
      before: fullLine,
      after: `${fullLine}\nptr = NULL;  // Prevent dangling pointer`,
    }),
    getRememberThis: () => 'After free(ptr), immediately set ptr = NULL to prevent dangling pointer bugs.',
    getLearnMore: () => ({ title: 'Dangling Pointers', description: 'Memory safety after free().', tag: '#c' }),
    getQuiz: () => ({
      question: 'What should you do after calling free(ptr)?',
      options: ['a) Delete it', 'b) Set ptr = NULL', 'c) Call malloc again', 'd) Nothing'],
      correctIndex: 1,
      explanation: 'Setting ptr = NULL after free() prevents accidental use of the freed memory.',
    }),
  },
  // Integer overflow risk
  {
    pattern: /\bint\s+\w+\s*=\s*\d{8,}/,
    type: 'Integer Overflow',
    category: 'Logic',
    severity: 'warning',
    getTitle: () => 'Large value assigned to int — risk of integer overflow',
    getWhyItHappened: () => 'C int is typically 32 bits (max 2,147,483,647). Assigning a larger value causes silent overflow, wrapping around to a negative number.',
    getFix: (_, fullLine) => ({ before: fullLine, after: fullLine.replace(/\bint\b/, 'long long') }),
    getRememberThis: () => 'Use long long for numbers larger than 2.1 billion. Always check value ranges.',
    getLearnMore: () => ({ title: 'Integer Overflow', description: 'Integer size limits in C.', tag: '#c' }),
    getQuiz: () => ({
      question: 'What happens when an int value exceeds its maximum in C?',
      options: ['a) Compile error', 'b) Throws an exception', 'c) Silent overflow / wraps around', 'd) Becomes NULL'],
      correctIndex: 2,
      explanation: 'C integer overflow wraps around silently, causing very hard to find bugs.',
    }),
  },
  // Missing return in non-void function
  {
    // Matches non-void function start and uses negative lookahead to ensure NO return exists before the closing brace
    // Exempts main() which defaults to return 0 in C99+
    pattern: /\b(int|double|float|char\s*\*|long|short|unsigned|struct\s+\w+|union\s+\w+)\s+(?!main\b)(\w+)\s*\([^)]*\)\s*\{(?![^}]*?\breturn\b)[^}]*\}/,
    type: 'Undefined Behavior',
    category: 'Logic',
    severity: 'error',
    getTitle: () => 'Missing return statement in non-void function',
    getWhyItHappened: () => 'A non-void function that does not return a value on all paths causes undefined behavior (the caller gets garbage).',
    getFix: (_, fullLine) => ({ before: fullLine, after: `    return 0; // Ensure all code paths return a value` }),
    getRememberThis: () => 'Every non-void function must return a value on all code paths.',
    getLearnMore: () => ({ title: 'Return Values', description: 'C function return requirements.', tag: '#c' }),
    getQuiz: () => ({
      question: 'What happens if a non-void function has no return statement in C?',
      options: ['a) Returns 0 automatically', 'b) Compile error', 'c) Undefined behavior', 'd) Returns NULL'],
      correctIndex: 2,
      explanation: 'Missing return in non-void C function gives the caller garbage — undefined behavior.',
    }),
  },
  // Printf format string mismatch
  {
    pattern: /\bprintf\s*\(\s*"[^"]*%[diouxXeEfFgGaAcspn]/,
    type: 'Format String Bug',
    category: 'Security',
    severity: 'suggestion',
    getTitle: () => 'printf format specifiers — verify arguments match type and count',
    getWhyItHappened: () => 'printf format specifiers must exactly match the number and types of arguments. Any mismatch is undefined behavior.',
    getFix: (_, fullLine) => ({ before: fullLine, after: `// Verify: each format specifier has a matching argument of the correct type\n${fullLine}` }),
    getRememberThis: () => 'Count your %d, %s, %f and match each to a correctly-typed argument.',
    getLearnMore: () => ({ title: 'printf Format Strings', description: 'Type-safe output in C.', tag: '#c' }),
    getQuiz: () => ({
      question: 'What if printf has more %d specifiers than arguments?',
      options: ['a) Prints 0 for missing args', 'b) Compile error', 'c) Undefined behavior', 'd) Throws an exception'],
      correctIndex: 2,
      explanation: 'Mismatched format strings and arguments cause undefined behavior.',
    }),
  },

  // ── C Standard Library Patterns ─────────────────────────────────────────────
  // strcpy — use strncpy
  {
    pattern: /\bstrcpy\s*\(/,
    type: 'Buffer Overflow',
    category: 'Security',
    severity: 'error',
    getTitle: () => 'strcpy() is unsafe — use strncpy() or strlcpy()',
    getWhyItHappened: () => 'strcpy() copies until a null terminator with no bounds check. If the source is longer than the destination buffer, it overflows. Use strncpy(dest, src, sizeof(dest) - 1).',
    getFix: (_, fullLine) => ({ before: fullLine, after: fullLine.replace(/strcpy\s*\(\s*(\w+)\s*,\s*(\w+)\s*\)/, 'strncpy($1, $2, sizeof($1) - 1)') }),
    getRememberThis: () => 'strcpy → strncpy(dest, src, sizeof(dest) - 1). Never use strcpy.',
    getLearnMore: () => ({ title: 'String Safety', description: 'Safe string copy in C.', tag: '#c' }),
    getQuiz: () => ({
      question: 'Why is strcpy() dangerous?',
      options: ['a) It is slow', 'b) No bounds check — causes buffer overflow', 'c) It does not copy null terminator', 'd) It is deprecated in all compilers'],
      correctIndex: 1,
      explanation: 'strcpy copies until null with no limit, overflowing the destination if source is longer.',
    }),
  },
  // strcat — use strncat
  {
    pattern: /\bstrcat\s*\(/,
    type: 'Buffer Overflow',
    category: 'Security',
    severity: 'error',
    getTitle: () => 'strcat() is unsafe — use strncat()',
    getWhyItHappened: () => 'strcat() appends without bounds checking. If there is insufficient space in the destination, it causes a buffer overflow.',
    getFix: (_, fullLine) => ({ before: fullLine, after: fullLine.replace(/strcat\s*\(\s*(\w+)\s*,\s*(\w+)\s*\)/, 'strncat($1, $2, sizeof($1) - strlen($1) - 1)') }),
    getRememberThis: () => 'strcat → strncat(dest, src, remaining_space - 1).',
    getLearnMore: () => ({ title: 'String Concatenation', description: 'Safe string concat in C.', tag: '#c' }),
    getQuiz: () => ({
      question: 'What is the safe alternative to strcat()?',
      options: ['a) append()', 'b) strncat()', 'c) stradd()', 'd) cat()'],
      correctIndex: 1,
      explanation: 'strncat() limits the number of characters appended, preventing overflow.',
    }),
  },
  // sprintf — use snprintf
  {
    pattern: /\bsprintf\s*\(/,
    type: 'Buffer Overflow',
    category: 'Security',
    severity: 'error',
    getTitle: () => 'sprintf() is unsafe — use snprintf()',
    getWhyItHappened: () => 'sprintf() writes formatted output with no buffer size limit. This can overflow the destination. Use snprintf(buf, sizeof(buf), ...) instead.',
    getFix: (_, fullLine) => ({ before: fullLine, after: fullLine.replace(/sprintf\s*\(\s*(\w+)\s*,/, 'snprintf($1, sizeof($1),') }),
    getRememberThis: () => 'Always use snprintf() instead of sprintf(). Specify buffer size.',
    getLearnMore: () => ({ title: 'Safe printf', description: 'snprintf in C.', tag: '#c' }),
    getQuiz: () => ({
      question: 'What is the safe C alternative to sprintf()?',
      options: ['a) printf()', 'b) fprintf()', 'c) snprintf()', 'd) safesprintf()'],
      correctIndex: 2,
      explanation: 'snprintf() takes a size argument and stops writing at the limit.',
    }),
  },
  // fopen without NULL check
  {
    pattern: /\bfopen\s*\(/,
    type: 'Null Dereference',
    category: 'Memory',
    severity: 'warning',
    getTitle: () => 'fopen() return value not checked for NULL',
    getWhyItHappened: () => 'fopen() returns NULL if the file cannot be opened. Using the NULL FILE pointer causes a segfault.',
    getFix: (_, fullLine) => ({
      before: fullLine,
      after: `FILE *fp = fopen(filename, "r");\nif (fp == NULL) {\n    perror("fopen failed");\n    return -1;\n}`,
    }),
    getRememberThis: () => 'Always check if fopen() returns NULL before using the file pointer.',
    getLearnMore: () => ({ title: 'File I/O Safety', description: 'Checking fopen in C.', tag: '#c' }),
    getQuiz: () => ({
      question: 'What does fopen() return on failure?',
      options: ['a) -1', 'b) 0', 'c) NULL', 'd) EOF'],
      correctIndex: 2,
      explanation: 'fopen() returns NULL on failure. Always check before using the FILE pointer.',
    }),
    validate: (match, _, fullCode) => {
      // Find the pointer name (e.g. 'fp' in 'FILE *fp = fopen(...)')
      const ptrNameMatch = fullCode.match(new RegExp(`(\\w+)\\s*=\\s*${match[0].replace('(', '\\(')}`));
      if (!ptrNameMatch) return true; // could not find ptr name, flag it to be safe
      const ptrName = ptrNameMatch[1];
      // Search for NULL check of this pointer in the rest of the code
      const hasNullCheck = new RegExp(`\\b${ptrName}\\s*(==|!=|!)\\s*(NULL|0|\\w+)`).test(fullCode);
      return !hasNullCheck;
    },
  },
  // atoi — no error detection, use strtol
  {
    pattern: /\batoi\s*\(/,
    type: 'Undefined Behavior',
    category: 'Logic',
    severity: 'warning',
    getTitle: () => 'atoi() has no error detection — use strtol()',
    getWhyItHappened: () => 'atoi() returns 0 for both invalid input and the actual value 0, making errors undetectable. strtol() sets errno and provides an end pointer for proper error checking.',
    getFix: (_, fullLine) => ({ before: fullLine, after: `char *endptr;\nlong value = strtol(str, &endptr, 10);\nif (endptr == str || *endptr != '\\0') { /* handle error */ }` }),
    getRememberThis: () => 'Never use atoi() — use strtol() with error checking.',
    getLearnMore: () => ({ title: 'String to Int', description: 'Safe conversion in C.', tag: '#c' }),
    getQuiz: () => ({
      question: 'Why is atoi() considered unsafe?',
      options: ['a) It is slow', 'b) Cannot detect invalid input or overflow', 'c) Only works on some platforms', 'd) It modifies the string'],
      correctIndex: 1,
      explanation: 'atoi() returns 0 for both "0" and invalid input like "abc", making errors silent.',
    }),
  },
  // rand() without srand()
  {
    pattern: /\brand\s*\(\s*\)/,
    type: 'Non-Determinism',
    category: 'Runtime',
    severity: 'warning',
    getTitle: () => 'rand() used without srand() seed',
    getWhyItHappened: () => 'Without calling srand(), rand() produces the same sequence every run. Call srand(time(NULL)) at program start for different sequences, or srand(42) for reproducible testing.',
    getFix: (_, fullLine) => ({ before: fullLine, after: `srand(time(NULL));  // Seed once at program start\n${fullLine}` }),
    getRememberThis: () => 'Call srand(time(NULL)) once before using rand().',
    getLearnMore: () => ({ title: 'Random Numbers', description: 'Seeding rand() in C.', tag: '#c' }),
    getQuiz: () => ({
      question: 'What does rand() generate without srand()?',
      options: ['a) Truly random numbers', 'b) The same sequence every time', 'c) Compiler-defined values', 'd) Always 0'],
      correctIndex: 1,
      explanation: 'Without srand(), rand() uses the same default seed, producing identical sequences.',
    }),
  },
  // strtok — not thread safe
  {
    pattern: /\bstrtok\s*\(/,
    type: 'Thread Safety',
    category: 'Concurrency',
    severity: 'warning',
    getTitle: () => 'strtok() is not thread-safe — use strtok_r()',
    getWhyItHappened: () => 'strtok() uses a hidden internal static variable, making it unsafe to use in multi-threaded programs or in recursive calls. Use strtok_r() which lets you pass your own context.',
    getFix: (_, fullLine) => ({ before: fullLine, after: `char *saveptr;\nchar *token = strtok_r(str, delim, &saveptr);  // Thread-safe version` }),
    getRememberThis: () => 'Use strtok_r() in multi-threaded programs; strtok() has hidden global state.',
    getLearnMore: () => ({ title: 'Thread Safety', description: 'strtok_r vs strtok.', tag: '#c' }),
    getQuiz: () => ({
      question: 'Why is strtok() not thread-safe?',
      options: ['a) It is slow in threads', 'b) Uses a hidden static internal state variable', 'c) Requires a mutex', 'd) It copies the string'],
      correctIndex: 1,
      explanation: 'strtok() saves state in a global static variable, causing race conditions in threads.',
    }),
  },
  // realloc without saving original pointer
  {
    pattern: /\w+\s*=\s*realloc\s*\(/,
    type: 'Memory Leak',
    category: 'Memory',
    severity: 'error',
    getTitle: () => 'realloc() result assigned back to original pointer — leak on failure',
    getWhyItHappened: () => 'If realloc() fails it returns NULL, overwriting your only pointer to the original block, causing a memory leak. Always save the original pointer first.',
    getFix: (_, fullLine) => ({ before: fullLine, after: `void *tmp = realloc(ptr, new_size);\nif (tmp == NULL) {\n    free(ptr);  // original still valid\n    return;\n}\nptr = tmp;` }),
    getRememberThis: () => 'Save original pointer: tmp = realloc(ptr, size); if(tmp) ptr = tmp;',
    getLearnMore: () => ({ title: 'realloc Safety', description: 'Correct realloc pattern.', tag: '#c' }),
    getQuiz: () => ({
      question: 'What does realloc() return on failure?',
      options: ['a) The original pointer unchanged', 'b) -1', 'c) NULL', 'd) A freed pointer'],
      correctIndex: 2,
      explanation: 'realloc() returns NULL on failure, leaving the original block valid but now leaked if you overwrote the pointer.',
    }),
  },
  // strlen on possibly uninitialized pointer
  {
    pattern: /\bstrlen\s*\(/,
    type: 'Undefined Behavior',
    category: 'Memory',
    severity: 'error',
    getTitle: () => 'strlen() requires a valid null-terminated string',
    getWhyItHappened: () => 'Passing a non-null-terminated char array or NULL to strlen() causes undefined behavior or a segfault. Always ensure the string is properly initialized and null-terminated.',
    getFix: (_, fullLine) => ({ before: fullLine, after: `if (str != NULL) {\n    size_t len = strlen(str);  // Safe to call\n}` }),
    getRememberThis: () => 'Ensure char arrays are null-terminated and not NULL before passing to strlen().',
    getLearnMore: () => ({ title: 'String Length', description: 'strlen safety in C.', tag: '#c' }),
    getQuiz: () => ({
      question: 'What is required for strlen() to work correctly?',
      options: ['a) The string must be heap-allocated', 'b) The string must be null-terminated', 'c) The string must not have spaces', 'd) The string must be at least 1 char'],
      correctIndex: 1,
      explanation: 'strlen() counts until it finds \\0. Without it, it reads past the buffer — undefined behavior.',
    }),
  },
  // Format string vulnerability
  {
    pattern: /printf\s*\(\s*\w+\s*\)\s*;/,
    type: 'Security Vulnerability',
    category: 'Security',
    severity: 'error',
    getTitle: () => 'printf(variable) — potential format string vulnerability',
    getWhyItHappened: () => 'If the variable contains format specifiers like %s or %n, it can lead to memory corruption or info leaks. Use printf("%s", variable) instead.',
    getFix: (_, fullLine) => ({ before: fullLine, after: fullLine.replace(/printf\s*\(\s*(\w+)\s*\)/, 'printf("%s", $1)') }),
    getRememberThis: () => 'Never pass a variable as the first argument to printf. Always use a format string.',
    getLearnMore: () => ({ title: 'Format String Attack', description: 'Understanding memory leaks via printf.', tag: '#c' }),
    getQuiz: () => ({ question: 'What is the safe way to print a variable string?', options: ['a) printf(str);', 'b) printf("%s", str);', 'c) print(str);', 'd) write(str);'], correctIndex: 1, explanation: 'Using a literal format string prevents the interpreter from parsing user input as format specifiers.' }),
  },
  // system() security
  {
    pattern: /system\s*\(/,
    type: 'Security Vulnerability',
    category: 'Security',
    severity: 'error',
    getTitle: () => 'system() used — risk of command injection',
    getWhyItHappened: () => 'system() executes a command through the shell. If parts of the command are user-controlled, it allows arbitrary command execution. Use execvp() or similar for safer execution.',
    getFix: (_, fullLine) => ({ before: fullLine, after: `// WARNING: Ensure input is sanitised or use exec family of functions\n${fullLine}` }),
    getRememberThis: () => 'system() is risky with user input. Prefer fork/exec for subprocesses.',
    getLearnMore: () => ({ title: 'Command Injection', description: 'Security risks of system().', tag: '#c' }),
    getQuiz: () => ({ question: 'Why is system() risky?', options: ['a) It is slow', 'b) It invokes a shell, allowing command injection', 'c) It only works on Windows', 'd) It leaks memory'], correctIndex: 1, explanation: 'system() passes the string to /bin/sh, making it vulnerable if input is not carefully escaped.' }),
  },
  // scanf missing &
  {
    pattern: /scanf\s*\(\s*['"][^'"]*%[dfi]['"]\s*,\s*\w+\s*\)/,
    type: 'Segmentation Fault',
    category: 'Memory',
    severity: 'error',
    getTitle: () => 'scanf() missing address-of operator (&)',
    getWhyItHappened: () => 'scanf() requires pointers to variables where it will store the read values. Forgetting & passes the variables value instead, causing an illegal memory access.',
    getFix: (_, fullLine) => ({ before: fullLine, after: fullLine.replace(/,\s*(\w+)\s*\)/, ', &$1)') }),
    getRememberThis: () => 'Always use & with scanf() for non-string variables.',
    getLearnMore: () => ({ title: 'scanf() Usage', description: 'Pointers and scanf.', tag: '#c' }),
    getQuiz: () => ({ question: 'What does scanf("%d", x) do if x is an int?', options: ['a) Reads an int into x', 'b) Crashes (missing &)', 'c) Replaces x with 0', 'd) Prints x'], correctIndex: 1, explanation: 'scanf() expects a pointer; passing an int value causes it to treat the value as a memory address.' }),
  },
  // fflush(stdin)
  {
    pattern: /fflush\s*\(\s*stdin\s*\)/,
    type: 'Undefined Behavior',
    category: 'Runtime',
    severity: 'warning',
    getTitle: () => 'fflush(stdin) is undefined behavior',
    getWhyItHappened: () => 'fflush() is explicitly defined only for output streams. Using it on an input stream like stdin leads to non-portable and undefined behavior. To clear input, read until a newline manually.',
    getFix: (_, fullLine) => ({ before: fullLine, after: `int c; while ((c = getchar()) != '\\n' && c != EOF); // Portable clear` }),
    getRememberThis: () => 'Never use fflush(stdin). Use a loop to consume the input buffer instead.',
    getLearnMore: () => ({ title: 'Input Buffering', description: 'Safe way to clear stdin.', tag: '#c' }),
    getQuiz: () => ({ question: 'Is fflush(stdin) part of the C standard?', options: ['a) Yes, always', 'b) No, it is undefined', 'c) Yes, but only for Linux', 'd) Only for binary files'], correctIndex: 1, explanation: 'The C standard defines fflush only for output/update streams, not input streams.' }),
  },
  // sizeof on pointer
  {
    pattern: /sizeof\s*\(\s*\w+\s*\)/,
    type: 'Logic Error Risk',
    category: 'Logic',
    severity: 'warning',
    getTitle: () => 'sizeof() on pointer — returns pointer size, not array size',
    getWhyItHappened: () => 'If you pass a pointer to sizeof(), it returns the size of the pointer (usually 4 or 8 bytes) rather than the size of the memory it points to. To get array size, use sizeof(array) only on the original array declaration.',
    getFix: (_, fullLine) => ({ before: fullLine, after: `// WARNING: Ensure you are not calling sizeof on a pointer parameter!\n// For dynamic arrays, you must pass the size as a separate argument.\n${fullLine}` }),
    getRememberThis: () => 'sizeof(ptr) != sizeof(array). Pointers always have a fixed size.',
    getLearnMore: () => ({ title: 'Pointers and Arrays', description: 'sizeof pitfalls in C.', tag: '#c' }),
    getQuiz: () => ({ question: 'What does sizeof(int*) return on a 64-bit system?', options: ['a) 4', 'b) 8', 'c) 16', 'd) Varies by array size'], correctIndex: 1, explanation: 'A 64-bit pointer is always 8 bytes, regardless of what it points to.' }),
  },
  // scanf %s overflow
  {
    pattern: /scanf\s*\(\s*['"]\s*%s\s*['"]\s*,\s*\w+\s*\)/,
    type: 'Security Vulnerability',
    category: 'Security',
    severity: 'error',
    getTitle: () => 'scanf("%s") is dangerous — potential buffer overflow',
    getWhyItHappened: () => 'scanf with %s reads until whitespace without checking buffer length. This can overwrite stack memory and cause crashes or exploits. Use a maximum field width (e.g. %19s).',
    getFix: (_, fullLine) => ({ before: fullLine, after: fullLine.replace('%s', '%19s') + ' // Limit to 19 characters' }),
    getRememberThis: () => 'Always specify a field width in scanf for string inputs.',
    getLearnMore: () => ({ title: 'Buffer Overflow', description: 'Safe string input in C.', tag: '#c' }),
    getQuiz: () => ({ question: 'What is a safer alternative to scanf("%s", buf)?', options: ['a) gets(buf)', 'b) fgets(buf, sizeof(buf), stdin)', 'c) read(buf)', 'd) input(buf)'], correctIndex: 1, explanation: 'fgets() allows you to specify the buffer size, preventing overflows.' }),
  },
  // strncat size confusion
  {
    pattern: /strncat\s*\(/,
    type: 'Logic Error Risk',
    category: 'Logic',
    severity: 'warning',
    getTitle: () => 'strncat() size parameter — should be REMAINING space',
    getWhyItHappened: () => 'The third parameter of strncat() is the MAXIMUM number of chars to copy, NOT the total buffer size. Passing the total size when the buffer is already partially full can cause an overflow.',
    getFix: (_, fullLine) => ({ before: fullLine, after: `strncat(dest, src, sizeof(dest) - strlen(dest) - 1);  // Safe remaining space` }),
    getRememberThis: () => 'strncat(dest, src, max_to_copy). Result is always null-terminated.',
    getLearnMore: () => ({ title: 'Safe Strings', description: 'Understanding strncat parameters.', tag: '#c' }),
    getQuiz: () => ({ question: 'What should the 3rd argument of strncat represent?', options: ['a) Total destination size', 'b) Source string size', 'c) Max characters to be appended', 'd) End address'], correctIndex: 2, explanation: 'strncat copies at most "n" characters from source to destination.' }),
  },
  // pthread_create stack variable
  {
    pattern: /pthread_create\s*\(\s*[^,]+,\s*[^,]+,\s*[^,]+,\s*&(\w+)\s*\)/,
    type: 'Dangling Pointer / Race Condition',
    category: 'Concurrency',
    severity: 'error',
    getTitle: () => 'pthread_create passing address of stack variable',
    getWhyItHappened: () => 'If the calling function returns before the thread starts using the variable, the thread will access invalid memory. Pass a heap-allocated pointer or use pthread_join immediately.',
    getFix: (_, fullLine) => ({ before: fullLine, after: `int *arg = malloc(sizeof(int));\n*arg = val;\npthread_create(&tid, NULL, func, arg); // Safe heap allocation` }),
    getRememberThis: () => 'Never pass stack variable addresses as thread arguments unless the parent function is guaranteed to outlive the thread.',
    getLearnMore: () => ({ title: 'Thread Safety', description: 'Memory management in pthreads.', tag: '#c' }),
    getQuiz: () => ({ question: 'Why is passing &local_var to a new thread dangerous?', options: ['a) It is slow', 'b) The var may go out of scope before the thread uses it', 'c) Local variables are read-only in threads', 'd) pthreads only accept heap data'], correctIndex: 1, explanation: 'Stack frames are destroyed when functions return, making pointers to them invalid.' }),
  },
];




function getPatterns(language: Language): ErrorPattern[] {
  if (language === 'python') return PYTHON_PATTERNS;
  if (language === 'java') return JAVA_PATTERNS;
  if (language === 'c') return C_PATTERNS;
  return PYTHON_PATTERNS;
}

export function analyzeCode(code: string, language: Language): AnalysisResult {
  const keywordReport = analyzeKeywordHealth(code, language);
  
  const keywordErrors: ErrorResult[] = keywordReport.keyword_issues.map((issue, idx) => ({
    id: `kw-${idx}-${Date.now()}`,
    type: issue.problem_type,
    category: 'Syntax',
    severity: 'error',
    title: `${issue.problem_type} Keyword: '${issue.wrong_word}'`,
    line: parseInt(issue.line.replace('Line ', '')) || 1,
    whyItHappened: issue.explanation,
    fix: {
      before: issue.wrong_word,
      after: (issue.should_be === 'N/A' || issue.should_be.includes(' ')) ? issue.wrong_word : issue.should_be
    },
    rememberThis: `Always double-check '${language.toUpperCase()}' reserved keywords for correct spelling and casing.`,
    learnMore: {
      title: 'Keyword Mastery',
      description: 'Keywords are the reserved building blocks of a programming language.',
      tag: 'Basics'
    },
    quiz: {
      question: `Is '${issue.wrong_word}' a valid keyword in ${language}?`,
      options: ['Yes', 'No', 'Only in special cases'],
      correctIndex: 1,
      explanation: issue.explanation
    }
  }));

  const patterns = language === 'python' ? PYTHON_PATTERNS : 
                   language === 'java' ? JAVA_PATTERNS : C_PATTERNS;
  const lines = code.split('\n');
  const errors: ErrorResult[] = [...keywordErrors];
  let errorId = 1;

  for (let lineIndex = 0; lineIndex < lines.length; lineIndex++) {
    const line = lines[lineIndex];
    const lineNumber = lineIndex + 1;

    const trimmedLine = line.trim();
    if (!trimmedLine || trimmedLine.startsWith('//') || trimmedLine.startsWith('/*') || trimmedLine.startsWith('*')) {
      continue;
    }
    if (language === 'python' && trimmedLine.startsWith('#')) {
      continue;
    }

    let codeOnly = line;
    if (language === 'python') {
      codeOnly = line.split('#')[0];
    } else {
      codeOnly = line.split('//')[0];
    }

    // Strip string literals to avoid false positives inside strings
    codeOnly = codeOnly.replace(/"[^"\\]*(?:\\.[^"\\]*)*"/g, (match) => '_'.repeat(match.length));
    codeOnly = codeOnly.replace(/'[^'\\]*(?:\\.[^'\\]*)*'/g, (match) => '_'.repeat(match.length));

    for (const pattern of patterns) {
      if (pattern.pattern.source.includes('\\n') || pattern.pattern.source.includes('[^}]*')) {
        continue; // Handled by multi-line check below
      }

      const match = codeOnly.match(pattern.pattern);
      if (match) {
        if (pattern.validate && !pattern.validate(match, line, code)) {
          continue;
        }

        errors.push({
          id: `${language}-${errorId++}`,
          type: pattern.type,
          category: pattern.category,
          severity: pattern.severity,
          line: lineNumber,
          title: pattern.getTitle(match, lineNumber),
          whyItHappened: pattern.getWhyItHappened(match),
          fix: pattern.getFix(match, line),
          rememberThis: pattern.getRememberThis(),
          learnMore: pattern.getLearnMore(),
          quiz: pattern.getQuiz(),
        });
      }
    }
  }

  // Multi-line patterns
  let globalCodeOnly = code;
  if (language === 'python') {
    globalCodeOnly = code.split('\n').map(l => l.split('#')[0]).join('\n');
  } else {
    globalCodeOnly = code.replace(/\/\*[\s\S]*?\*\//g, m => ' '.repeat(m.length));
    globalCodeOnly = globalCodeOnly.split('\n').map(l => l.split('//')[0]).join('\n');
  }
  globalCodeOnly = globalCodeOnly.replace(/"[^"\\]*(?:\\.[^"\\]*)*"/g, (match) => '_'.repeat(match.length));
  globalCodeOnly = globalCodeOnly.replace(/'[^'\\]*(?:\\.[^'\\]*)*'/g, (match) => '_'.repeat(match.length));

  for (const pattern of patterns) {
    if (pattern.pattern.source.includes('\\n') || pattern.pattern.source.includes('[^}]*')) {
      const globalRegex = new RegExp(pattern.pattern.source, pattern.pattern.flags.includes('g') ? pattern.pattern.flags : pattern.pattern.flags + 'g');
      let match;
      while ((match = globalRegex.exec(globalCodeOnly)) !== null) {
        const matchIndex = match.index;
        const lineNumber = code.substring(0, matchIndex).split('\n').length;
        const line = code.split('\n')[lineNumber - 1] || '';

        if (pattern.validate && !pattern.validate(match, line, code)) {
          continue;
        }

        errors.push({
          id: `${language}-${errorId++}`,
          type: pattern.type,
          category: pattern.category,
          severity: pattern.severity,
          line: lineNumber,
          title: pattern.getTitle(match, lineNumber),
          whyItHappened: pattern.getWhyItHappened(match),
          fix: pattern.getFix(match, line),
          rememberThis: pattern.getRememberThis(),
          learnMore: pattern.getLearnMore(),
          quiz: pattern.getQuiz(),
        });
      }
    }
  }

  // Deduplicate
  const seen = new Set<string>();
  const finalErrors = errors.filter((error) => {
    const key = `${error.line}-${error.type}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });

  return {
    keywordReport,
    code_errors: finalErrors,
  };
}
