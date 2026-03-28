// DebugIQ — Language Detector — Auto-detect programming language from code syntax

import type { Language } from './types';

interface LanguagePattern {
  language: Language;
  patterns: RegExp[];
  keywords: string[];
  weight: number;
}

const LANGUAGE_PATTERNS: LanguagePattern[] = [
  {
    language: 'python',
    patterns: [
      /^\s*def\s+\w+\s*\(/m,                    // def function_name(
      /^\s*class\s+\w+\s*[:(]/m,                // class ClassName: or class ClassName(
      /^\s*import\s+\w+/m,                       // import module
      /^\s*from\s+\w+\s+import/m,               // from module import
      /^\s*print\s*\(/m,                         // print()
      /^\s*if\s+.+:\s*$/m,                       // if condition:
      /^\s*for\s+\w+\s+in\s+.+:\s*$/m,          // for x in iterable:
      /^\s*while\s+.+:\s*$/m,                    // while condition:
      /^\s*elif\s+.+:\s*$/m,                     // elif condition:
      /^\s*except\s*.*:\s*$/m,                   // except Exception:
      /^\s*try\s*:\s*$/m,                        // try:
      /^\s*finally\s*:\s*$/m,                    // finally:
      /^\s*with\s+.+\s+as\s+\w+\s*:/m,          // with x as y:
      /^\s*lambda\s+/m,                          // lambda
      /^\s*@\w+/m,                               // decorators @decorator
      /#.*$/m,                                   // Python comments
      /"""/m,                                    // docstrings
      /:\s*$/m,                                  // lines ending with :
      /\bself\b/,                                // self keyword
      /\bNone\b/,                                // None keyword
      /\bTrue\b/,                                // True keyword
      /\bFalse\b/,                               // False keyword
      /\blen\s*\(/,                              // len()
      /\brange\s*\(/,                            // range()
      /\blist\s*\(/,                             // list()
      /\bdict\s*\(/,                             // dict()
      /\binput\s*\(/,                            // input()
    ],
    keywords: ['def', 'class', 'import', 'from', 'print', 'elif', 'except', 'self', 'None', 'True', 'False', 'lambda', 'pass', 'yield', 'async', 'await'],
    weight: 1,
  },
  {
    language: 'java',
    patterns: [
      /^\s*public\s+class\s+\w+/m,              // public class ClassName
      /^\s*private\s+class\s+\w+/m,             // private class ClassName
      /^\s*protected\s+class\s+\w+/m,           // protected class ClassName
      /^\s*class\s+\w+\s*\{/m,                  // class ClassName {
      /^\s*public\s+static\s+void\s+main/m,    // public static void main
      /^\s*System\.out\.print/m,                // System.out.print
      /^\s*import\s+java\./m,                   // import java.
      /^\s*package\s+\w+/m,                     // package name
      /\bnew\s+\w+\s*\(/,                       // new ClassName(
      /\bString\b/,                              // String type
      /\bint\b/,                                 // int type
      /\bboolean\b/,                             // boolean type
      /\bdouble\b/,                              // double type
      /\bfloat\b/,                               // float type
      /\bvoid\b/,                                // void keyword
      /\bstatic\b/,                              // static keyword
      /\bfinal\b/,                               // final keyword
      /\bprivate\b/,                             // private keyword
      /\bprotected\b/,                           // protected keyword
      /\bpublic\b/,                              // public keyword
      /\bthis\./,                                // this.
      /\bnull\b/,                                // null keyword
      /\bextends\b/,                             // extends keyword
      /\bimplements\b/,                          // implements keyword
      /\bthrows\b/,                              // throws keyword
      /;\s*$/m,                                  // lines ending with ;
      /\{\s*$/m,                                 // lines ending with {
      /\/\//,                                    // Java comments
      /\/\*/,                                    // Java block comments
    ],
    keywords: ['public', 'private', 'protected', 'class', 'static', 'void', 'final', 'extends', 'implements', 'throws', 'null', 'this', 'super', 'new', 'return'],
    weight: 1,
  },
  {
    language: 'c',
    patterns: [
      /^\s*#include\s*</m,                       // #include <
      /^\s*#include\s*"/m,                       // #include "
      /^\s*#define\s+\w+/m,                     // #define MACRO
      /^\s*#ifndef\s+/m,                         // #ifndef
      /^\s*#ifdef\s+/m,                          // #ifdef
      /^\s*#endif/m,                             // #endif
      /^\s*int\s+main\s*\(/m,                   // int main(
      /^\s*void\s+main\s*\(/m,                  // void main(
      /\bprintf\s*\(/,                           // printf(
      /\bscanf\s*\(/,                            // scanf(
      /\bmalloc\s*\(/,                           // malloc(
      /\bfree\s*\(/,                             // free(
      /\bcalloc\s*\(/,                           // calloc(
      /\brealloc\s*\(/,                          // realloc(
      /\bsizeof\s*\(/,                           // sizeof(
      /\bNULL\b/,                                // NULL macro
      /\bstruct\s+\w+/,                          // struct keyword
      /\btypedef\s+/,                            // typedef keyword
      /\benum\s+\w+/,                            // enum keyword
      /\bunion\s+\w+/,                           // union keyword
      /\bchar\s*\*/,                             // char* pointer
      /\bint\s*\*/,                              // int* pointer
      /\bvoid\s*\*/,                             // void* pointer
      /->/,                                      // pointer arrow operator
      /\*\w+/,                                   // pointer dereference
      /&\w+/,                                    // address-of operator
    ],
    keywords: ['include', 'define', 'ifdef', 'ifndef', 'endif', 'printf', 'scanf', 'malloc', 'free', 'sizeof', 'NULL', 'struct', 'typedef', 'enum', 'union'],
    weight: 1,
  },
];

export function detectLanguage(code: string): Language {
  if (!code.trim()) {
    return 'python'; // default
  }

  const scores: Record<Language, number> = {
    python: 0,
    java: 0,
    c: 0,
  };

  for (const { language, patterns, keywords, weight } of LANGUAGE_PATTERNS) {
    // Check patterns
    for (const pattern of patterns) {
      if (pattern.test(code)) {
        scores[language] += weight;
      }
    }

    // Check keywords in code
    const codeWords = code.toLowerCase().split(/\W+/);
    for (const keyword of keywords) {
      if (codeWords.includes(keyword.toLowerCase())) {
        scores[language] += weight * 0.5;
      }
    }
  }

  // Special disambiguations
  // C and Java both use curly braces, but C uses #include
  if (code.includes('#include')) {
    scores.c += 5;
  }

  // Java uses System.out, C doesn't
  if (code.includes('System.out')) {
    scores.java += 5;
  }

  // Python uses colons at end of statements
  const colonLines = (code.match(/:\s*$/gm) || []).length;
  if (colonLines > 0) {
    scores.python += colonLines * 2;
  }

  // Python uses indentation (no braces for blocks)
  if (!code.includes('{') && !code.includes('}')) {
    scores.python += 3;
  }

  // Java typically has class declarations
  if (/public\s+(class|static)/.test(code)) {
    scores.java += 3;
  }

  // C uses printf/scanf instead of System.out/print
  if (/printf|scanf/.test(code)) {
    scores.c += 3;
  }

  // Find the language with highest score
  let maxScore = 0;
  let detectedLanguage: Language = 'python';

  for (const [lang, score] of Object.entries(scores)) {
    if (score > maxScore) {
      maxScore = score;
      detectedLanguage = lang as Language;
    }
  }

  return detectedLanguage;
}

export function getLanguageDisplayName(language: Language): string {
  const names: Record<Language, string> = {
    python: 'Python',
    java: 'Java',
    c: 'C',
  };
  return names[language];
}

export function getLanguageIcon(language: Language): string {
  const icons: Record<Language, string> = {
    python: 'Py',
    java: '☕',
    c: '⚙️',
  };
  return icons[language];
}
