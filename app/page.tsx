// DebugIQ — Main Page — Single-page application with all sections
import { Navbar } from '@/components/Navbar';
import { Hero } from '@/components/Hero';

import { DebugTool } from '@/components/debug-tool/DebugTool';
import { Testimonials } from '@/components/Testimonials';
import { LanguagesSection } from '@/components/LanguagesSection';
import { Footer } from '@/components/Footer';

export default function Home() {
  return (
    <main className="min-h-screen">
      {/* Fixed Navigation */}
      <Navbar />

      {/* Hero Section */}
      <Hero />



      {/* Core Debugging Tool */}
      <DebugTool />

      {/* Student Testimonials Marquee */}
      <Testimonials />

      {/* Supported Languages */}
      <LanguagesSection />



      {/* Footer */}
      <Footer />
    </main>
  );
}
