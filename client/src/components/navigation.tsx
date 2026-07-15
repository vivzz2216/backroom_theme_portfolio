import { useState, useEffect } from 'react';
import { Menu, X } from 'lucide-react';
import FoxLogo from './fox-logo';

const navItems = [
  { id: 'about', label: 'About' },
  { id: 'projects', label: 'Projects' },
  { id: 'contact', label: 'Contact' },
];

export default function Navigation() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('hero');
  const [visible, setVisible] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      const currentY = window.scrollY;
      setVisible(currentY < lastScrollY || currentY < 80);
      setLastScrollY(currentY);

      const sections = ['hero', 'about', 'projects', 'contact'];
      let current = 'hero';
      for (const id of sections) {
        const el = document.getElementById(id);
        if (el && currentY >= el.offsetTop - 120) current = id;
      }
      setActiveSection(current);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [lastScrollY]);

  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) window.scrollTo({ top: el.offsetTop - 80, behavior: 'smooth' });
    setIsMenuOpen(false);
  };

  return (
    <>
      {/* Centred floating pill navbar */}
      <nav
        className={`fixed top-5 left-1/2 -translate-x-1/2 z-50
          transition-all duration-500 ease-out
          ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-4 pointer-events-none'}`}
        style={{ width: 'max-content' }}
      >
        <div className="flex items-center gap-1 px-3 py-2 rounded-[28px] bg-yellow-500/20 backdrop-blur-xl border border-yellow-500/30 shadow-[0_0_20px_rgba(234,179,8,0.2)]">
          {/* Brand */}
          <button onClick={() => scrollTo('hero')} className="flex items-center justify-center mr-2 group px-2">
            <FoxLogo className="w-8 h-8 transform group-hover:scale-110 transition-transform duration-300" />
          </button>

          <div className="w-px h-4 bg-yellow-500/30 mr-2" />

          {/* Nav links — hidden on small screens */}
          <div className="hidden md:flex items-center gap-1">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => scrollTo(item.id)}
                className={`relative text-[0.8rem] font-medium px-3 py-1.5 rounded-full transition-all duration-200 whitespace-nowrap ${
                  activeSection === item.id 
                    ? 'text-yellow-900 bg-yellow-500/60 shadow-[0_0_10px_rgba(234,179,8,0.4)]' 
                    : 'text-yellow-500/80 hover:text-yellow-300 hover:bg-yellow-500/10'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="w-px h-4 bg-yellow-500/30 mx-2 hidden md:block" />

          {/* CTA */}
          <button onClick={() => scrollTo('contact')} className="hidden md:block text-[0.78rem] font-bold text-black bg-gradient-to-br from-yellow-400 to-yellow-600 px-4 py-1.5 rounded-full border border-yellow-400/50 shadow-[0_2px_12px_rgba(234,179,8,0.3)] hover:shadow-[0_4px_20px_rgba(234,179,8,0.5)] hover:-translate-y-px transition-all">
            Hire Me
          </button>

          {/* Mobile burger */}
          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="md:hidden p-1.5 text-yellow-500/80 hover:text-yellow-400 transition-colors ml-1"
            aria-label="Toggle menu"
          >
            {isMenuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </nav>

      {/* Mobile Drawer */}
      <div
        className={`fixed inset-0 z-40 md:hidden transition-all duration-300 ${
          isMenuOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      >
        <div
          className="absolute inset-0 bg-black/60 backdrop-blur-md"
          onClick={() => setIsMenuOpen(false)}
        />
        <div
          className={`absolute top-0 right-0 h-full w-72 bg-black/80 backdrop-blur-2xl border-l border-yellow-500/20 p-8 transition-transform duration-300 ${
            isMenuOpen ? 'translate-x-0' : 'translate-x-full'
          }`}
        >
          <button
            onClick={() => setIsMenuOpen(false)}
            className="absolute top-5 right-5 p-2 text-yellow-500/60 hover:text-yellow-400"
          >
            <X size={20} />
          </button>
          <span className="flex items-center gap-2 font-heading font-black text-2xl tracking-tight text-white mb-10 mt-2 drop-shadow-md">
            <FoxLogo className="w-8 h-8" />
          </span>
          <nav className="flex flex-col gap-2">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => scrollTo(item.id)}
                className={`text-left px-4 py-3 rounded-xl font-medium transition-all duration-200 ${
                  activeSection === item.id
                    ? 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30'
                    : 'text-gray-400 hover:text-yellow-300 hover:bg-yellow-500/10'
                }`}
              >
                {item.label}
              </button>
            ))}
            <button
              onClick={() => scrollTo('contact')}
              className="mt-4 justify-center py-3 rounded-xl bg-yellow-600 text-black font-bold tracking-wide hover:bg-yellow-500 transition-all shadow-[0_4px_20px_rgba(234,179,8,0.3)]"
            >
              Hire Me
            </button>
          </nav>
        </div>
      </div>
    </>
  );
}
