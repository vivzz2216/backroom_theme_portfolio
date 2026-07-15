import { useRef, useEffect } from 'react';
import Navigation from '@/components/navigation';
import HeroSection from '@/components/hero-section';
import AboutSection from '@/components/about-section';
import ProjectsSection from '@/components/projects-section-creative';
import ContactSection from '@/components/contact-section-modern';
import Footer from '@/components/footer';
import { StickmanProvider } from '@/components/StickmanContext';
import StickmanMascot from '@/components/StickmanMascot';

export default function Portfolio() {
  const heroRef = useRef<HTMLElement>(null);
  const aboutRef = useRef<HTMLElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Mouse tracking for flashlight effect
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (containerRef.current) {
        // e.clientX and e.clientY are viewport-relative, which perfectly matches the 'fixed' flashlight overlay
        containerRef.current.style.setProperty('--mouse-x', `${e.clientX}px`);
        containerRef.current.style.setProperty('--mouse-y', `${e.clientY}px`);
      }
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  return (
    <StickmanProvider>
      
      {/* Global Background Layer */}
      <div className="backrooms-bg-container fixed inset-0 z-0 pointer-events-none">
        <img 
          src="/backrooms_bg.png" 
          alt="Level 0" 
          className="backrooms-real-img"
        />
      </div>

      <div
        ref={containerRef}
        className="min-h-screen w-full relative text-neutral-100 z-10"
        style={{ '--mouse-x': '50%', '--mouse-y': '50%' } as React.CSSProperties}
      >
        {/* Flashlight Overlay */}
        <div className="flashlight-overlay fixed" />

        {/* Global CRT monitor & VHS overlays */}
        <div className="crt-screen" />
        <div className="crt-scanlines-moving" />
        <div className="vhs-tracking-bar opacity-40" />

        <Navigation />
        <main>
          <div className="relative">
            <HeroSection ref={heroRef} />
            <AboutSection ref={aboutRef} />
            <StickmanMascot heroRef={heroRef} aboutRef={aboutRef} />
          </div>
          <ProjectsSection />
          <ContactSection />
        </main>
        <Footer />
      </div>
    </StickmanProvider>
  );
}
