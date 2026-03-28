// DebugIQ — Error Analyzer — Detect all possible errors in code

import type { Language, ErrorResult, ErrorSeverity } from './types';

interface ErrorPattern {
  pattern: RegExp;
  type: string;
  severity: ErrorSeverity;
  getTitle: (match: RegExpMatchArray, line: number) => string;
  getWhyItHappened: (match: RegExpMatchArray) => string;
  getFix: (match: RegExpMatchArray, fullLine: string) => { before: string; after: string };
  getRememberThis: () => string;
  getLearnMore: () => { title: string; description: string; tag: string };
  getQuiz: () => { question: string; options: string[]; correctIndex: number; explanation: string };
}

// Helper to check if a line (excluding comments) ends with colon
function lineEndsWithColon(line: string): boolean {
  const codeOnly = line.split('#')[0].trimEnd();
  return codeOnly.endsWith(':');
}

// Python error patterns - comprehensive detection
const PYTHON_PATTERNS: ErrorPattern[] = [
  // Missing colon after control statements
  {
    pattern: /^(\s*)(for|while|if|elif|def|class|try|with)\b/,
    type: 'SyntaxError',
    severity: 'syntax',
    getTitle: (match) => `Missing colon after '${match[2]}' statement`,
    getWhyItHappened: () => "In Python, a colon ':' tells the interpreter 'a block of code starts here.' Without it, Python doesn't know where your block body begins. Every 'for', 'while', 'if', 'def', and 'class' statement MUST end with a colon.",
    getFix: (match, fullLine) => {
      const codeOnly = fullLine.split('#')[0].trimEnd();
      const comment = fullLine.includes('#') ? ' ' + fullLine.substring(fullLine.indexOf('#')) : '';
      return {
        before: fullLine,
        after: codeOnly + ':' + comment,
      };
    },
    getRememberThis: () => 'Rule: Every Python statement that starts a block (for, if, while, def, class) ends with ":" - no exceptions.',
    getLearnMore: () => ({ title: 'Python Syntax Rules', description: 'Why every block needs a colon.', tag: '#python' }),
    getQuiz: () => ({
      question: 'In Python, what must appear at the end of every for loop statement?',
      options: ['a) A semicolon (;)', 'b) A colon (:)', 'c) Parentheses ()', 'd) Nothing'],
      correctIndex: 1,
      explanation: 'A colon tells Python a block starts here. Every for, if, while, def, and class statement needs one.',
    }),
  },
  // else/except/finally without colon
  {
    pattern: /^(\s*)(else|except|finally)\s*$/,
    type: 'SyntaxError',
    severity: 'syntax',
    getTitle: (match) => `Missing colon after '${match[2]}'`,
    getWhyItHappened: () => "In Python, 'else', 'except', and 'finally' clauses must end with a colon ':' to indicate the start of their code block.",
    getFix: (match, fullLine) => ({
      before: fullLine,
      after: fullLine.trimEnd() + ':',
    }),
    getRememberThis: () => 'Always add a colon after else, except, and finally.',
    getLearnMore: () => ({ title: 'Python Block Syntax', description: 'Understanding indentation and colons.', tag: '#python' }),
    getQuiz: () => ({
      question: 'What is required after "else" in Python?',
      options: ['a) Parentheses', 'b) A colon', 'c) A semicolon', 'd) Nothing'],
      correctIndex: 1,
      explanation: 'Else requires a colon to start its code block.',
    }),
  },
  // Division by zero risk
  {
    pattern: /\/\s*0(?![.\d])/,
    type: 'ZeroDivisionError',
    severity: 'runtime',
    getTitle: () => 'Division by zero detected',
    getWhyItHappened: () => "Division by zero is mathematically undefined. Python raises ZeroDivisionError when you attempt to divide any number by zero.",
    getFix: (_, fullLine) => ({
      before: fullLine,
      after: `# WARNING: Division by zero!\n# ${fullLine}`,
    }),
    getRememberThis: () => 'Never divide by zero. Always check the divisor before division.',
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
    pattern: /^(\s*)print\s+[^(]/,
    type: 'SyntaxError',
    severity: 'syntax',
    getTitle: () => 'print statement without parentheses (Python 3 requires parentheses)',
    getWhyItHappened: () => "In Python 3, 'print' is a function, not a statement. You must use parentheses: print('hello'). The old Python 2 style 'print hello' no longer works.",
    getFix: (_, fullLine) => {
      const match = fullLine.match(/^(\s*)print\s+(.+)$/);
      if (match) {
        return {
          before: fullLine,
          after: `${match[1]}print(${match[2]})`,
        };
      }
      return { before: fullLine, after: fullLine };
    },
    getRememberThis: () => 'In Python 3, print() is a function - always use parentheses.',
    getLearnMore: () => ({ title: 'Python 2 vs 3', description: 'Key syntax differences.', tag: '#python' }),
    getQuiz: () => ({
      question: 'How do you print in Python 3?',
      options: ['a) print "hello"', 'b) print("hello")', 'c) echo "hello"', 'd) console.log("hello")'],
      correctIndex: 1,
      explanation: 'In Python 3, print is a function that requires parentheses.',
    }),
  },
  // Missing closing parenthesis
  {
    pattern: /\([^)]*$/,
    type: 'SyntaxError',
    severity: 'syntax',
    getTitle: () => 'Unclosed parenthesis detected',
    getWhyItHappened: () => "Every opening parenthesis '(' must have a matching closing parenthesis ')'. Python will raise a SyntaxError if parentheses are unbalanced.",
    getFix: (_, fullLine) => ({
      before: fullLine,
      after: fullLine + ')',
    }),
    getRememberThis: () => 'Always match your parentheses. Use an editor that highlights matching brackets.',
    getLearnMore: () => ({ title: 'Syntax Errors', description: 'Understanding bracket matching.', tag: '#python' }),
    getQuiz: () => ({
      question: 'What happens if you forget a closing parenthesis?',
      options: ['a) Python auto-closes it', 'b) SyntaxError', 'c) The code runs anyway', 'd) Warning only'],
      correctIndex: 1,
      explanation: 'Unmatched parentheses cause a SyntaxError in Python.',
    }),
  },
  // Missing closing bracket
  {
    pattern: /\[[^\]]*$/,
    type: 'SyntaxError',
    severity: 'syntax',
    getTitle: () => 'Unclosed square bracket detected',
    getWhyItHappened: () => "Every opening bracket '[' must have a matching closing bracket ']'. This often happens in list definitions or array access.",
    getFix: (_, fullLine) => ({
      before: fullLine,
      after: fullLine + ']',
    }),
    getRememberThis: () => 'Match all brackets. Lists need both [ and ].',
    getLearnMore: () => ({ title: 'List Syntax', description: 'Proper list declaration.', tag: '#python' }),
    getQuiz: () => ({
      question: 'What symbol closes a list in Python?',
      options: ['a) )', 'b) }', 'c) ]', 'd) >'],
      correctIndex: 2,
      explanation: 'Lists use square brackets: [1, 2, 3]',
    }),
  },
  // Missing quotes in string
  {
    pattern: /"[^"\n]*$|'[^'\n]*$/,
    type: 'SyntaxError',
    severity: 'syntax',
    getTitle: () => 'Unclosed string literal',
    getWhyItHappened: () => "Strings must be enclosed in matching quotes. You started a string but didn't close it with the same quote character.",
    getFix: (_, fullLine) => {
      if (fullLine.includes('"') && !fullLine.match(/"[^"]*"/)) {
        return { before: fullLine, after: fullLine + '"' };
      }
      if (fullLine.includes("'") && !fullLine.match(/'[^']*'/)) {
        return { before: fullLine, after: fullLine + "'" };
      }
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
  // Bare except clause
  {
    pattern: /^\s*except\s*:\s*$/,
    type: 'Warning',
    severity: 'runtime',
    getTitle: () => 'Bare except clause catches ALL exceptions',
    getWhyItHappened: () => "A bare 'except:' catches everything including KeyboardInterrupt and SystemExit. This makes debugging harder and can hide real bugs.",
    getFix: (_, fullLine) => ({
      before: fullLine,
      after: fullLine.replace('except:', 'except Exception as e:'),
    }),
    getRememberThis: () => 'Always specify exception types: except ValueError as e:',
    getLearnMore: () => ({ title: 'Exception Handling', description: 'Best practices for try/except.', tag: '#python' }),
    getQuiz: () => ({
      question: 'Why is bare except: bad practice?',
      options: ['a) It is slower', 'b) It catches too much', 'c) It is invalid syntax', 'd) It only works in Python 2'],
      correctIndex: 1,
      explanation: 'Bare except catches everything, making bugs hard to find.',
    }),
  },
  // Comparing to True/False with ==
  {
    pattern: /==\s*(True|False)\b|\b(True|False)\s*==/,
    type: 'Style',
    severity: 'syntax',
    getTitle: () => 'Unnecessary comparison to True/False',
    getWhyItHappened: () => "Comparing 'x == True' is redundant. Just use 'if x:' for truthiness. Direct comparison can also fail for non-boolean truthy values.",
    getFix: (_, fullLine) => ({
      before: fullLine,
      after: '# Use: if x:  instead of: if x == True:',
    }),
    getRememberThis: () => 'Use "if x:" instead of "if x == True:".',
    getLearnMore: () => ({ title: 'Truthy Values', description: 'Python boolean context.', tag: '#python' }),
    getQuiz: () => ({
      question: 'What is the Pythonic way to check if x is true?',
      options: ['a) if x == True:', 'b) if x is True:', 'c) if x:', 'd) if bool(x):'],
      correctIndex: 2,
      explanation: 'Just "if x:" is cleaner and works with all truthy values.',
    }),
  },
  // Assignment instead of comparison in if
  {
    pattern: /if\s+\w+\s*=\s*[^=]/,
    type: 'SyntaxError',
    severity: 'syntax',
    getTitle: () => 'Assignment in condition (did you mean ==?)',
    getWhyItHappened: () => "You used '=' (assignment) instead of '==' (comparison) in a condition. In Python, this is a SyntaxError. Use '==' to compare values.",
    getFix: (_, fullLine) => ({
      before: fullLine,
      after: fullLine.replace(/if\s+(\w+)\s*=\s*([^=])/, 'if $1 == $2'),
    }),
    getRememberThis: () => '= is assignment, == is comparison. Use == in conditions.',
    getLearnMore: () => ({ title: 'Operators', description: 'Assignment vs comparison.', tag: '#python' }),
    getQuiz: () => ({
      question: 'Which operator compares two values?',
      options: ['a) =', 'b) ==', 'c) :=', 'd) ==='],
      correctIndex: 1,
      explanation: '== compares values, = assigns values.',
    }),
  },
  // Using = instead of == in general comparisons
  {
    pattern: /\bwhile\s+\w+\s*=\s*[^=]/,
    type: 'SyntaxError', 
    severity: 'syntax',
    getTitle: () => 'Assignment in while condition (did you mean ==?)',
    getWhyItHappened: () => "You used '=' (assignment) instead of '==' (comparison) in a while condition. Use '==' to compare values.",
    getFix: (_, fullLine) => ({
      before: fullLine,
      after: fullLine.replace(/while\s+(\w+)\s*=\s*([^=])/, 'while $1 == $2'),
    }),
    getRememberThis: () => 'Use == for comparisons in conditions, not =.',
    getLearnMore: () => ({ title: 'Loop Conditions', description: 'Proper comparison operators.', tag: '#python' }),
    getQuiz: () => ({
      question: 'What operator should you use in a while condition to compare?',
      options: ['a) =', 'b) ==', 'c) ===', 'd) :'],
      correctIndex: 1,
      explanation: '== is the comparison operator for conditions.',
    }),
  },
  // Indentation error indicator (tabs mixed with spaces is common)
  {
    pattern: /^\t+ +|^ +\t+/,
    type: 'IndentationError',
    severity: 'syntax',
    getTitle: () => 'Mixed tabs and spaces in indentation',
    getWhyItHappened: () => "Python is strict about indentation. Mixing tabs and spaces causes IndentationError. Use either tabs OR spaces consistently (spaces are recommended).",
    getFix: (_, fullLine) => ({
      before: fullLine,
      after: fullLine.replace(/^\t+/, '    '.repeat((fullLine.match(/^\t+/) || [''])[0].length)),
    }),
    getRememberThis: () => 'Use spaces for indentation, never mix tabs and spaces.',
    getLearnMore: () => ({ title: 'Indentation', description: 'Python whitespace rules.', tag: '#python' }),
    getQuiz: () => ({
      question: 'What is the recommended indentation in Python?',
      options: ['a) Tabs', 'b) 2 spaces', 'c) 4 spaces', 'd) 8 spaces'],
      correctIndex: 2,
      explanation: 'PEP 8 recommends 4 spaces per indentation level.',
    }),
  },
];

// Java error patterns
const JAVA_PATTERNS: ErrorPattern[] = [
  // Missing semicolon at end of statement
  {
    pattern: /^(?!\s*(if|for|while|class|public|private|protected|\/\/|\/\*|\*|import|package|try|catch|else|finally|switch|case|default|\{|\}|\)|@)).*[^;{}\s]\s*$/,
    type: 'SyntaxError',
    severity: 'syntax',
    getTitle: () => 'Missing semicolon at end of statement',
    getWhyItHappened: () => "Java requires semicolons to terminate most statements. Unlike Python, newlines don't end statements in Java.",
    getFix: (_, fullLine) => ({
      before: fullLine,
      after: fullLine.trimEnd() + ';',
    }),
    getRememberThis: () => 'Every Java statement (except blocks) must end with a semicolon.',
    getLearnMore: () => ({ title: 'Java Syntax', description: 'Statement termination.', tag: '#java' }),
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
    severity: 'runtime',
    getTitle: () => 'Variable set to null - risk of NullPointerException',
    getWhyItHappened: () => "When a variable is null, calling methods on it causes NullPointerException. Always check for null before using object methods.",
    getFix: (_, fullLine) => ({
      before: fullLine,
      after: '// WARNING: Check for null before using this variable\n' + fullLine,
    }),
    getRememberThis: () => 'Always null-check before calling methods on objects.',
    getLearnMore: () => ({ title: 'Null Safety', description: 'Avoiding NullPointerException.', tag: '#java' }),
    getQuiz: () => ({
      question: 'What happens when you call a method on null?',
      options: ['a) Returns null', 'b) NullPointerException', 'c) Compile error', 'd) Nothing'],
      correctIndex: 1,
      explanation: 'Calling methods on null throws NullPointerException.',
    }),
  },
  // String comparison with ==
  {
    pattern: /\w+\s*==\s*"[^"]*"|"[^"]*"\s*==\s*\w+/,
    type: 'Logic Error',
    severity: 'runtime',
    getTitle: () => 'Comparing String with == instead of .equals()',
    getWhyItHappened: () => "In Java, '==' compares object references, not content. Two strings with the same content can be different objects. Use .equals() for content comparison.",
    getFix: (_, fullLine) => ({
      before: fullLine,
      after: '// Use .equals() for String comparison, not ==',
    }),
    getRememberThis: () => 'For String comparison, always use .equals(), never ==.',
    getLearnMore: () => ({ title: 'String Comparison', description: 'Reference vs value equality.', tag: '#java' }),
    getQuiz: () => ({
      question: 'How should you compare string content in Java?',
      options: ['a) str1 == str2', 'b) str1.equals(str2)', 'c) str1.compare(str2)', 'd) str1 = str2'],
      correctIndex: 1,
      explanation: '== compares references, .equals() compares content.',
    }),
  },
  // parseInt without try-catch
  {
    pattern: /Integer\.parseInt\s*\(/,
    type: 'NumberFormatException',
    severity: 'runtime',
    getTitle: () => 'parseInt may throw NumberFormatException',
    getWhyItHappened: () => "Integer.parseInt() throws NumberFormatException if the string isn't a valid integer. Always wrap in try-catch or validate input.",
    getFix: (_, fullLine) => ({
      before: fullLine,
      after: `// Wrap in try-catch: try { ${fullLine.trim()} } catch (NumberFormatException e) { }`,
    }),
    getRememberThis: () => 'Parsing methods can throw exceptions. Always handle invalid input.',
    getLearnMore: () => ({ title: 'Exception Handling', description: 'Handling parse errors.', tag: '#java' }),
    getQuiz: () => ({
      question: 'What happens if parseInt receives "abc"?',
      options: ['a) Returns 0', 'b) Returns null', 'c) NumberFormatException', 'd) Returns -1'],
      correctIndex: 2,
      explanation: 'parseInt throws NumberFormatException for non-numeric strings.',
    }),
  },
  // Missing opening brace after class/method declaration
  {
    pattern: /^(\s*)(public|private|protected)?\s*(class|void|int|String|boolean)\s+\w+[^{;]*$/,
    type: 'SyntaxError',
    severity: 'syntax',
    getTitle: () => 'Missing opening brace or semicolon',
    getWhyItHappened: () => "Class and method declarations in Java must be followed by an opening brace '{'. Variable declarations need a semicolon.",
    getFix: (_, fullLine) => ({
      before: fullLine,
      after: fullLine.trimEnd() + ' {',
    }),
    getRememberThis: () => 'Class and method bodies start with {, variables end with ;',
    getLearnMore: () => ({ title: 'Java Structure', description: 'Class and method syntax.', tag: '#java' }),
    getQuiz: () => ({
      question: 'What follows a method declaration in Java?',
      options: ['a) Colon', 'b) Opening brace {', 'c) Parentheses', 'd) Nothing'],
      correctIndex: 1,
      explanation: 'Method bodies are enclosed in curly braces {}.',
    }),
  },
  // Array index access
  {
    pattern: /\w+\[\d+\]/,
    type: 'ArrayIndexOutOfBoundsException',
    severity: 'runtime',
    getTitle: () => 'Array index access - verify bounds',
    getWhyItHappened: () => "Accessing an array index outside its valid range (0 to length-1) throws ArrayIndexOutOfBoundsException.",
    getFix: (_, fullLine) => ({
      before: fullLine,
      after: `// Verify index is within bounds (0 to array.length - 1)\n${fullLine}`,
    }),
    getRememberThis: () => 'Array indices go from 0 to length-1.',
    getLearnMore: () => ({ title: 'Array Indexing', description: 'Zero-based indexing.', tag: '#java' }),
    getQuiz: () => ({
      question: 'Valid indices for an array of length 5?',
      options: ['a) 1 to 5', 'b) 0 to 5', 'c) 0 to 4', 'd) 1 to 4'],
      correctIndex: 2,
      explanation: 'Arrays are zero-indexed: 0, 1, 2, 3, 4 for length 5.',
    }),
  },
];

// C error patterns
const C_PATTERNS: ErrorPattern[] = [
  // Missing semicolon
  {
    pattern: /^(?!\s*(if|for|while|#|\/\/|\/\*|\*|else|\{|\}|\)|struct|enum|union)).*[^;{}\s]\s*$/,
    type: 'SyntaxError',
    severity: 'syntax',
    getTitle: () => 'Missing semicolon at end of statement',
    getWhyItHappened: () => "C requires semicolons to terminate statements. Missing semicolons cause compile errors.",
    getFix: (_, fullLine) => ({
      before: fullLine,
      after: fullLine.trimEnd() + ';',
    }),
    getRememberThis: () => 'Every C statement must end with a semicolon.',
    getLearnMore: () => ({ title: 'C Syntax', description: 'Statement termination.', tag: '#c' }),
    getQuiz: () => ({
      question: 'What terminates a statement in C?',
      options: ['a) Newline', 'b) Colon', 'c) Semicolon', 'd) Space'],
      correctIndex: 2,
      explanation: 'C uses semicolons to terminate statements.',
    }),
  },
  // malloc without free warning
  {
    pattern: /malloc\s*\(/,
    type: 'Memory Leak',
    severity: 'memory',
    getTitle: () => 'malloc() found - ensure matching free()',
    getWhyItHappened: () => "malloc() allocates heap memory that must be manually freed. Forgetting free() causes memory leaks.",
    getFix: (_, fullLine) => ({
      before: fullLine,
      after: `${fullLine}\n// Remember: free() this memory when done`,
    }),
    getRememberThis: () => 'Every malloc() needs a matching free().',
    getLearnMore: () => ({ title: 'Memory Management', description: 'malloc and free.', tag: '#c' }),
    getQuiz: () => ({
      question: 'What must you do after malloc() when done?',
      options: ['a) Set to NULL', 'b) Call free()', 'c) Call delete', 'd) Nothing'],
      correctIndex: 1,
      explanation: 'Always free() malloc\'d memory to prevent leaks.',
    }),
  },
  // NULL pointer
  {
    pattern: /=\s*NULL\s*;/,
    type: 'Null Pointer',
    severity: 'memory',
    getTitle: () => 'NULL pointer - dereferencing causes segfault',
    getWhyItHappened: () => "Dereferencing a NULL pointer causes a segmentation fault. Always check for NULL before dereferencing.",
    getFix: (_, fullLine) => ({
      before: fullLine,
      after: `${fullLine}\n// Check: if (ptr != NULL) before using`,
    }),
    getRememberThis: () => 'Always check pointers for NULL before dereferencing.',
    getLearnMore: () => ({ title: 'Pointers', description: 'NULL pointer safety.', tag: '#c' }),
    getQuiz: () => ({
      question: 'What happens when you dereference NULL?',
      options: ['a) Returns 0', 'b) Undefined', 'c) Segmentation fault', 'd) Compile error'],
      correctIndex: 2,
      explanation: 'Dereferencing NULL crashes the program with a segfault.',
    }),
  },
  // gets() - unsafe
  {
    pattern: /gets\s*\(/,
    type: 'Security',
    severity: 'memory',
    getTitle: () => 'gets() is UNSAFE - use fgets() instead',
    getWhyItHappened: () => "gets() has no bounds checking and was removed in C11. It's a major source of buffer overflow vulnerabilities.",
    getFix: (_, fullLine) => ({
      before: fullLine,
      after: fullLine.replace(/gets\s*\(\s*(\w+)\s*\)/, 'fgets($1, sizeof($1), stdin)'),
    }),
    getRememberThis: () => 'NEVER use gets(). Use fgets() with a size limit.',
    getLearnMore: () => ({ title: 'Secure Input', description: 'Why gets() is dangerous.', tag: '#c' }),
    getQuiz: () => ({
      question: 'Why is gets() dangerous?',
      options: ['a) It is slow', 'b) No bounds checking', 'c) Deprecated', 'd) Memory leak'],
      correctIndex: 1,
      explanation: 'gets() reads unlimited input, allowing buffer overflows.',
    }),
  },
  // scanf %s without width
  {
    pattern: /scanf\s*\(\s*"%s"/,
    type: 'Security',
    severity: 'memory',
    getTitle: () => 'scanf %s without width limit - buffer overflow risk',
    getWhyItHappened: () => "scanf with '%s' has no limit on input length. Use '%Ns' where N is buffer size minus 1.",
    getFix: (_, fullLine) => ({
      before: fullLine,
      after: fullLine.replace(/%s/, '%99s'),
    }),
    getRememberThis: () => 'Always specify width: %99s for a 100-char buffer.',
    getLearnMore: () => ({ title: 'Safe Input', description: 'Preventing overflows.', tag: '#c' }),
    getQuiz: () => ({
      question: 'How to safely scanf into a 50-char buffer?',
      options: ['a) scanf("%s", buf)', 'b) scanf("%49s", buf)', 'c) scanf("%50s", buf)', 'd) scanf(buf)'],
      correctIndex: 1,
      explanation: '%49s for 50-char buffer (leave room for null terminator).',
    }),
  },
  // printf format string
  {
    pattern: /printf\s*\(\s*"[^"]*%[diouxXeEfFgGaAcspn]/,
    type: 'Format String',
    severity: 'runtime',
    getTitle: () => 'printf with format specifiers - verify arguments match',
    getWhyItHappened: () => "printf format specifiers must match the number and types of arguments. Mismatch causes undefined behavior.",
    getFix: (_, fullLine) => ({
      before: fullLine,
      after: `// Verify: format specifiers match arguments in count and type\n${fullLine}`,
    }),
    getRememberThis: () => 'Count your %d, %s, etc. and match each to an argument.',
    getLearnMore: () => ({ title: 'Format Strings', description: 'printf safety.', tag: '#c' }),
    getQuiz: () => ({
      question: 'What if printf has more %d than arguments?',
      options: ['a) Prints 0', 'b) Compile error', 'c) Undefined behavior', 'd) Exception'],
      correctIndex: 2,
      explanation: 'Mismatched format strings cause undefined behavior.',
    }),
  },
  // Array bounds
  {
    pattern: /\w+\[\d+\]\s*=/,
    type: 'Buffer Overflow',
    severity: 'memory',
    getTitle: () => 'Array assignment - verify index within bounds',
    getWhyItHappened: () => "Writing beyond array bounds in C is undefined behavior. It may corrupt data, work sometimes, or crash randomly.",
    getFix: (_, fullLine) => ({
      before: fullLine,
      after: `// Verify index < array_size\n${fullLine}`,
    }),
    getRememberThis: () => 'C does not check array bounds. You must verify manually.',
    getLearnMore: () => ({ title: 'Buffer Overflows', description: 'Why bounds checking matters.', tag: '#c' }),
    getQuiz: () => ({
      question: 'What happens writing beyond array bounds in C?',
      options: ['a) Compile error', 'b) Runtime error', 'c) Undefined behavior', 'd) Auto-resize'],
      correctIndex: 2,
      explanation: 'C allows out-of-bounds writes, causing undefined behavior.',
    }),
  },
];

function getPatterns(language: Language): ErrorPattern[] {
  switch (language) {
    case 'python':
      return PYTHON_PATTERNS;
    case 'java':
      return JAVA_PATTERNS;
    case 'c':
      return C_PATTERNS;
    default:
      return PYTHON_PATTERNS;
  }
}

export function analyzeCode(code: string, language: Language): ErrorResult[] {
  const patterns = getPatterns(language);
  const lines = code.split('\n');
  const errors: ErrorResult[] = [];
  let errorId = 1;

  for (let lineIndex = 0; lineIndex < lines.length; lineIndex++) {
    const line = lines[lineIndex];
    const lineNumber = lineIndex + 1;

    // Skip empty lines and pure comment lines
    const trimmedLine = line.trim();
    if (!trimmedLine || trimmedLine.startsWith('#') || trimmedLine.startsWith('//') || trimmedLine.startsWith('/*') || trimmedLine.startsWith('*')) {
      continue;
    }

    for (const pattern of patterns) {
      const match = line.match(pattern.pattern);
      if (match) {
        // Special check for Python colon patterns - skip if line already has colon before comment
        if (language === 'python' && pattern.type === 'SyntaxError' && 
            pattern.getTitle(match, lineNumber).includes('colon')) {
          if (lineEndsWithColon(line)) {
            continue; // Line already has a colon, skip this error
          }
        }
        
        errors.push({
          id: `${language}-${errorId++}`,
          type: pattern.type,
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

  // Remove duplicates based on line and type
  const seen = new Set<string>();
  const uniqueErrors = errors.filter((error) => {
    const key = `${error.line}-${error.type}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });

  return uniqueErrors;
}
