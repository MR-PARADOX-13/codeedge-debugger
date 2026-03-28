import { Navbar } from '@/components/Navbar';
import Link from 'next/link';

const MOCK_HISTORY = [
  {
    id: 1,
    title: "NullPointerException in Auth Manager",
    language: "Java",
    icon: "☕",
    date: "Today, 10:42 AM",
    status: "Resolved",
    codeSnippet: "User user = db.getUser(id);\nString name = user.getName(); // Crash here",
  },
  {
    id: 2,
    title: "TypeError: map is not a function",
    language: "JavaScript",
    icon: "JS",
    date: "Yesterday",
    status: "Resolved",
    codeSnippet: "const items = data.results;\nreturn items.map(i => <Card data={i} />);",
  },
  {
    id: 3,
    title: "IndexError in Quicksort Partition",
    language: "Python",
    icon: "Py",
    date: "Mar 25",
    status: "Unresolved",
    codeSnippet: "pivot = arr[high]\ni = low - 1\nfor j in range(low, high + 1):",
  }
];

export default function DashboardPage() {
  return (
    <>
      <Navbar />
      <main className="relative min-h-screen pt-[104px] pb-20 px-6 bg-bg-base overflow-hidden">
        <div className="relative z-10 max-w-[1000px] mx-auto">
          
          <div className="flex flex-col sm:flex-row items-center justify-between mb-10 gap-4">
            <div>
              <h1 className="font-heading font-extrabold text-3xl md:text-4xl text-text-primary mb-2">
                Query History
              </h1>
              <p className="font-sans text-sm text-text-secondary">
                Review your past bugs and explanations to understand your mistakes.
              </p>
            </div>
            <button
              className="px-6 py-3 font-sans font-medium text-sm rounded-lg transition-all duration-200 focus-ring hover:-translate-y-px whitespace-nowrap bg-cta text-white shadow-[0_4px_16px_var(--cta-glow)] hover:shadow-[0_4px_24px_var(--cta-glow)]"
            >
              + New Debug Query
            </button>
          </div>

          <div className="grid grid-cols-1 gap-6">
            {MOCK_HISTORY.map((item, i) => (
              <div
                key={item.id}
                className="group relative bg-bg-surface border border-border-subtle p-6 rounded-xl overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_8px_30px_rgba(0,0,0,0.5)]"
                style={{
                  animationDelay: `${i * 50}ms`,
                }}
              >
                <div className="flex flex-col md:flex-row gap-6">
                  {/* Left Column */}
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-3">
                      <span className="flex items-center justify-center w-8 h-8 rounded text-sm bg-bg-base border border-border-subtle text-text-secondary">
                        {item.icon}
                      </span>
                      <h2 className="font-heading font-semibold text-lg text-text-primary group-hover:text-primary transition-colors">
                        {item.title}
                      </h2>
                      {item.status === 'Resolved' ? (
                        <span className="px-2.5 py-1 rounded bg-success-dim text-success border border-success/20 font-sans text-xs font-semibold tracking-wide uppercase">
                          Resolved
                        </span>
                      ) : (
                        <span className="px-2.5 py-1 rounded bg-error-dim text-error border border-error/20 font-sans text-xs font-semibold tracking-wide uppercase">
                          Unresolved
                        </span>
                      )}
                    </div>
                    
                    <div className="flex items-center gap-3 font-sans text-sm text-text-muted mb-4">
                      <span>{item.date}</span>
                      <span className="w-1 h-1 rounded-full bg-border-mid" />
                      <span>{item.language}</span>
                    </div>

                    <Link href="#" className="font-sans text-sm text-primary font-medium flex items-center gap-1.5 hover:underline w-fit">
                      <span>View Full Explanation</span>
                      <span aria-hidden="true">→</span>
                    </Link>
                  </div>

                  {/* Right Column: Code Snippet Preview */}
                  <div className="md:w-[400px] shrink-0">
                    <div 
                      className="rounded-lg overflow-hidden border border-border-subtle bg-bg-base"
                    >
                      <div className="flex items-center gap-1.5 px-3 py-2 bg-bg-raised border-b border-border-subtle">
                        <span className="w-2.5 h-2.5 rounded-full bg-border-mid" />
                        <span className="w-2.5 h-2.5 rounded-full bg-border-mid" />
                        <span className="w-2.5 h-2.5 rounded-full bg-border-mid" />
                      </div>
                      <div className="p-4 bg-bg-surface overflow-x-auto">
                        <pre className="font-mono text-xs leading-relaxed text-text-secondary">
                          <code>{item.codeSnippet}</code>
                        </pre>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

        </div>
      </main>
    </>
  );
}
