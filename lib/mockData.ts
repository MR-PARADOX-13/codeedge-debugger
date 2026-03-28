// DebugIQ — Mock Data — Pre-populated code examples and mock analysis results

import type {
  MockCode,
  MockResults,
  MockWhyContent,
  LanguageData,
  FeatureItem,
  HowItWorksStep,
  NavLink,
} from './types';

export const NAV_LINKS: NavLink[] = [
  { label: 'Home', href: '#home' },
  { label: 'Try It', href: '#try-it' },
  { label: 'Languages', href: '#languages' },
];

export const MOCK_CODE: MockCode = {
  python: `def calculate_average(numbers)
    total = 0
    for num in numbers
        total += num
    return total / len(numbers)

scores = [85, 92, 78, 95, 88]
print calculate_average(scores)
print(calculate_average([]))`,

  java: `public class Student {
    public static void main(String[] args) {
        String name = null;
        System.out.println(name.length())
        
        int[] grades = {85, 92, 78}
        System.out.println(grades[5])
        
        if (name == "test") {
            System.out.println("wrong comparison")
        }
    }
}`,

  c: `#include <stdio.h>
#include <stdlib.h>

int main() {
    int *ptr = malloc(sizeof(int) * 5);
    ptr[10] = 42

    char *str = NULL;
    printf("%s", str)

    char buffer[10]
    gets(buffer)
    scanf("%s", buffer)

    return 0
}`,
};

export const MOCK_RESULTS: MockResults = {
  python: [
    {
      id: 'py-1',
      type: 'SyntaxError',
      severity: 'syntax',
      line: 3,
      title: 'Missing colon in for loop',
      whyItHappened:
        "In Python, a colon `:` tells the interpreter 'a block of code starts here.' Without it, Python doesn't know where your loop body begins. Every `for`, `while`, `if`, `def`, and `class` statement MUST end with a colon — it's not optional, it's syntax. Think of it like a sentence that ends without punctuation — confusing for the reader.",
      fix: {
        before: '    for num in numbers       # Missing colon',
        after: '    for num in numbers:      # Fixed: added colon',
      },
      rememberThis:
        'Rule: Every Python statement that starts a block (for, if, while, def, class) ends with `:` — no exceptions.',
      learnMore: {
        title: 'Python Syntax Rules',
        description: 'Why every block needs a colon — with examples.',
        tag: '#python',
      },
      quiz: {
        question:
          'In Python, what must appear at the end of every for loop statement?',
        options: [
          'a) A semicolon (;)',
          'b) A colon (:)',
          'c) Parentheses ()',
          'd) Nothing — it\'s optional',
        ],
        correctIndex: 1,
        explanation:
          'Correct! A colon tells Python a block starts here. Every for, if, while, def, and class statement needs one.',
      },
    },
    {
      id: 'py-2',
      type: 'ZeroDivisionError',
      severity: 'runtime',
      line: 5,
      title: 'Division by empty list',
      whyItHappened:
        'When `numbers` is an empty list `[]`, `len(numbers)` equals `0`. Dividing anything by `0` is mathematically undefined, and Python raises `ZeroDivisionError` rather than returning infinity or a wrong number. This is a runtime error — the code LOOKS correct until it actually runs with bad data.',
      fix: {
        before: '    return total / len(numbers)   # ZeroDivisionError if empty',
        after: `    if not numbers:
        return 0  # Handle empty list
    return total / len(numbers)`,
      },
      rememberThis:
        'Always validate your inputs before dividing. Ask: "What if this list is empty?" before writing division code.',
      learnMore: {
        title: 'Runtime vs Syntax Errors',
        description: 'The key difference every student must know.',
        tag: '#concepts',
      },
      quiz: {
        question: 'What happens when you divide by zero in Python?',
        options: [
          'a) Returns infinity',
          'b) Returns 0',
          'c) Raises ZeroDivisionError',
          'd) Returns None',
        ],
        correctIndex: 2,
        explanation:
          'Python raises ZeroDivisionError because division by zero is mathematically undefined.',
      },
    },
  ],

  java: [
    {
      id: 'java-1',
      type: 'NullPointerException',
      severity: 'runtime',
      line: 4,
      title: 'Calling method on null reference',
      whyItHappened:
        "You declared `name` as `null`, which means it doesn't point to any actual String object in memory. When you call `name.length()`, Java tries to find the String object to get its length — but there's nothing there. It's like trying to open a door that doesn't exist. Java throws NullPointerException to stop you from accessing memory that hasn't been allocated.",
      fix: {
        before: '        String name = null;\n        System.out.println(name.length());  // NullPointerException',
        after: '        String name = "Student";\n        System.out.println(name.length());  // Now works: prints 7',
      },
      rememberThis:
        'Before calling any method on an object, ask: "Could this variable be null?" If yes, check it first.',
      learnMore: {
        title: 'Understanding Null in Java',
        description: 'Why null exists and how to handle it safely.',
        tag: '#java',
      },
      quiz: {
        question: 'What does null mean in Java?',
        options: [
          'a) An empty string ""',
          'b) The number zero',
          'c) A reference that points to nothing',
          'd) An uninitialized variable',
        ],
        correctIndex: 2,
        explanation:
          'Null means the reference variable points to no object in memory. Calling methods on null causes NullPointerException.',
      },
    },
    {
      id: 'java-2',
      type: 'ArrayIndexOutOfBoundsException',
      severity: 'runtime',
      line: 7,
      title: 'Index 5 out of bounds for length 3',
      whyItHappened:
        'Your array `grades` has 3 elements, with valid indices 0, 1, and 2. When you try to access `grades[5]`, you\'re asking for the 6th element — which doesn\'t exist. Java arrays are zero-indexed, so an array of length 3 only has indices 0, 1, 2. Accessing index 5 is like asking for page 500 in a 300-page book.',
      fix: {
        before: '        System.out.println(grades[5]);      // ArrayIndexOutOfBoundsException',
        after: '        System.out.println(grades[2]);      // Fixed: use valid index (0-2)',
      },
      rememberThis:
        'Array indices go from 0 to length-1. Always check that your index is less than the array length.',
      learnMore: {
        title: 'Array Indexing in Java',
        description: 'Zero-based indexing explained with examples.',
        tag: '#java',
      },
      quiz: {
        question: 'What is the valid index range for an array of length 5?',
        options: [
          'a) 1 to 5',
          'b) 0 to 5',
          'c) 0 to 4',
          'd) 1 to 4',
        ],
        correctIndex: 2,
        explanation:
          'Arrays are zero-indexed. An array of length 5 has valid indices 0, 1, 2, 3, and 4.',
      },
    },
  ],

  c: [
    {
      id: 'c-1',
      type: 'Undefined Behavior',
      severity: 'memory',
      line: 6,
      title: 'Out-of-bounds write to heap memory',
      whyItHappened:
        "You allocated memory for 5 integers with `malloc(sizeof(int) * 5)`, creating valid indices 0-4. Writing to `ptr[10]` accesses memory beyond what you allocated. In C, this doesn't immediately crash — it's 'undefined behavior.' It might corrupt other data, work sometimes, or crash randomly. This is one of the most dangerous bugs in C because it's unpredictable.",
      fix: {
        before: '    ptr[10] = 42;        // Out-of-bounds write',
        after: '    ptr[4] = 42;         // Fixed: use valid index (0-4)',
      },
      rememberThis:
        'In C, you are responsible for staying within allocated memory. The compiler won\'t stop you — but undefined behavior will eventually bite.',
      learnMore: {
        title: 'Memory Safety in C',
        description: 'Understanding buffer overflows and how to prevent them.',
        tag: '#c',
      },
      quiz: {
        question: 'What happens when you write beyond allocated memory in C?',
        options: [
          'a) Compile error',
          'b) Runtime error immediately',
          'c) Undefined behavior',
          'd) Automatic memory expansion',
        ],
        correctIndex: 2,
        explanation:
          'C allows out-of-bounds access but the result is undefined behavior — it might work, crash, or corrupt data.',
      },
    },
    {
      id: 'c-2',
      type: 'Segmentation Fault',
      severity: 'memory',
      line: 9,
      title: 'Null pointer dereference + memory leak',
      whyItHappened:
        "You set `str` to `NULL`, then tried to print it with `printf(\"%s\", str)`. When printf tries to read the string at address NULL (address 0), the operating system kills your program with a segmentation fault — it's protecting memory that your program shouldn't access. Additionally, you never called `free(ptr)`, causing a memory leak.",
      fix: {
        before: '    char *str = NULL;\n    printf("%s\\n", str); // Null pointer dereference',
        after: '    char *str = "Hello";\n    printf("%s\\n", str); // Fixed: valid string\n    free(ptr);            // Fixed: free allocated memory',
      },
      rememberThis:
        'Always check pointers for NULL before dereferencing, and always free() what you malloc().',
      learnMore: {
        title: 'Pointers and Memory Management',
        description: 'Safe pointer practices every C programmer needs.',
        tag: '#c',
      },
      quiz: {
        question: 'What should you always do after malloc() when done with the memory?',
        options: [
          'a) Set it to NULL',
          'b) Call free()',
          'c) Call delete()',
          'd) Nothing — it auto-cleans',
        ],
        correctIndex: 1,
        explanation:
          'Always call free() to release malloc\'d memory. Forgetting causes memory leaks.',
      },
    },
  ],
};

export const MOCK_WHY_CONTENT: MockWhyContent = {
  python: {
    concepts: [
      {
        title: 'How Python Reads Your Code',
        titleColor: 'var(--primary)',
        body: "Python uses colons and indentation to understand code structure. When you write `for num in numbers`, Python expects a colon to signal 'here comes the loop body.' Without it, Python sees gibberish — like a sentence without punctuation. Think of it like an outline — every heading needs a colon to say 'sub-items follow.'",
      },
      {
        title: 'Why Division by Zero Crashes Everything',
        titleColor: 'var(--cta)',
        body: "Division by zero is mathematically undefined — there's no number that, multiplied by zero, gives you back a non-zero result. Python chooses to raise an error rather than return a misleading value like infinity or NaN. This error only appears when your program actually runs with real data — which is why testing with edge cases (like empty lists) matters.",
      },
    ],
    mentalModel:
      'Before running any function that divides, loops, or indexes, ask: "What\'s the worst valid input I could receive?" Designing for edge cases is what separates beginners from professionals.',
  },

  java: {
    concepts: [
      {
        title: 'Understanding Null References',
        titleColor: 'var(--primary)',
        body: "In Java, objects live in memory, and variables hold references (addresses) to them. When a variable is `null`, it's like having a map with no destination marked — the address is empty. Calling a method on null is asking Java to find an object that doesn't exist, which triggers NullPointerException.",
      },
      {
        title: 'Why Arrays Have Strict Boundaries',
        titleColor: 'var(--cta)',
        body: "Arrays in Java are fixed-size memory blocks. When you create `int[3]`, Java reserves exactly 3 integer slots. Accessing index 5 means going beyond those reserved slots into memory that might belong to something else. Java throws ArrayIndexOutOfBoundsException to prevent you from corrupting other data.",
      },
    ],
    mentalModel:
      'Before accessing any object or array, ask: "Is this initialized?" and "Is this index valid?" These two questions prevent 80% of Java runtime errors.',
  },

  c: {
    concepts: [
      {
        title: 'Memory: Your Responsibility in C',
        titleColor: 'var(--primary)',
        body: "Unlike Java or Python, C trusts you completely with memory. When you `malloc()`, you get raw bytes — C won't stop you from writing past them. This power enables performance but creates danger. Buffer overflows have caused countless security vulnerabilities because C assumes you know what you're doing.",
      },
      {
        title: 'Why Null Dereference Crashes Immediately',
        titleColor: 'var(--cta)',
        body: "Address 0 (NULL) is protected by the operating system — no program should read or write there. When you dereference NULL, the OS detects an illegal memory access and terminates your program with SIGSEGV (segmentation fault). This is actually a safety feature preventing worse corruption.",
      },
    ],
    mentalModel:
      'In C, you are the garbage collector. Every malloc() needs a free(), every pointer needs a NULL check, and every array access needs a bounds check. The compiler won\'t save you.',
  },
};

export const LANGUAGES_DATA: LanguageData[] = [
  {
    name: 'Python',
    icon: 'Py',
    description: 'Beginner-friendly syntax with clear error messages. Perfect for learning programming fundamentals.',
    topBorderColor: 'var(--primary)',
    errorTypes: ['SyntaxError', 'ZeroDivisionError', 'IndexError'],
    exampleCode: MOCK_CODE.python,
  },
  {
    name: 'Java',
    icon: '☕',
    description: 'Object-oriented powerhouse with strict typing. Industry standard for enterprise development.',
    topBorderColor: 'var(--cta)',
    errorTypes: ['NullPointerException', 'ArrayIndexOutOfBoundsException', 'ClassCastException'],
    exampleCode: MOCK_CODE.java,
  },
  {
    name: 'C',
    icon: '⚙️',
    description: 'Low-level control with manual memory management. Essential for systems programming.',
    topBorderColor: 'var(--success)',
    errorTypes: ['Segmentation Fault', 'Memory Leak', 'Null Pointer'],
    exampleCode: MOCK_CODE.c,
  },
];

export const FEATURES_DATA: FeatureItem[] = [
  {
    icon: '🐛',
    iconGlow: 'rgba(255,107,107,0.4)',
    title: 'Error Detection',
    description: 'Instantly identifies syntax errors, runtime errors, and logic traps in your code.',
    learnMore: 'Scans every line for common student mistakes — from missing semicolons to null pointers.',
  },
  {
    icon: '💡',
    iconGlow: 'rgba(255,149,0,0.4)',
    title: 'Plain English WHY',
    description: 'Explains errors in simple language any student can understand — no jargon.',
    learnMore: 'Every explanation is written at a first-year CS level with real-world analogies.',
  },
  {
    icon: '🔧',
    iconGlow: 'rgba(59,158,255,0.4)',
    title: 'Code Fix',
    description: 'Shows exactly what to change with before/after code diffs you can copy.',
    learnMore: 'One-click copy for the fixed code — paste and move on with your assignment.',
  },
  {
    icon: '📚',
    iconGlow: 'rgba(167,139,250,0.4)',
    title: 'Learning Mode',
    description: 'Every fix includes a "Remember This" rule so you never make the same mistake.',
    learnMore: 'Quiz yourself on concepts to lock in the knowledge and track your streak.',
  },
  {
    icon: '✏️',
    iconGlow: 'rgba(52,211,153,0.4)',
    title: 'Multi-language',
    description: 'Supports Python, Java, and C — the languages most students learn first.',
    learnMore: 'Pre-loaded examples for each language help you see common bugs instantly.',
  },
];

export const HOW_IT_WORKS_DATA: HowItWorksStep[] = [
  {
    number: 1,
    icon: '📋',
    title: 'Paste Your Code',
    description: 'Copy any buggy Python, Java, or C code into the editor. No setup, no account, no BS.',
    iconGlow: 'rgba(59,158,255,0.4)',
  },
  {
    number: 2,
    icon: '🔍',
    title: 'Instant Analysis',
    description: 'DebugIQ scans for syntax errors, runtime errors, and logic traps — in under 2 seconds.',
    iconGlow: 'rgba(255,149,0,0.4)',
  },
  {
    number: 3,
    icon: '🎓',
    title: 'Learn Why',
    description: 'Get a plain-English explanation of what broke, why it broke, and how to think about it differently.',
    iconGlow: 'rgba(52,211,153,0.4)',
  },
];

export const COMPARISON_DATA = {
  headers: {
    other: 'Other Tools',
    debugiq: 'DebugIQ',
  },
  rows: [
    {
      other: 'Shows the error message',
      debugiq: 'Explains it in plain English',
    },
    {
      other: 'Tells you what broke',
      debugiq: 'Tells you why it broke + the mental model behind it',
    },
    {
      other: 'One-time fix, forgotten',
      debugiq: 'Teaches a reusable debugging approach',
    },
  ],
};

export const LEARN_MORE_RESOURCES = [
  {
    icon: '📖',
    iconGlow: 'rgba(59,158,255,0.4)',
    title: 'Python Syntax Rules',
    description: 'Why every block needs a colon — with examples.',
    tag: '#python',
  },
  {
    icon: '🔬',
    iconGlow: 'rgba(255,149,0,0.4)',
    title: 'Runtime vs Syntax Errors',
    description: 'The key difference every student must know.',
    tag: '#concepts',
  },
  {
    icon: '🛡',
    iconGlow: 'rgba(52,211,153,0.4)',
    title: 'Defensive Programming',
    description: 'How to write code that handles bad inputs gracefully.',
    tag: '#best-practices',
  },
];
