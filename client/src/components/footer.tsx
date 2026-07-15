import { Github, Linkedin, Mail, Code2 } from 'lucide-react';
import FoxLogo from './fox-logo';

const LINKS = [
  { label: 'About', id: 'about' },
  { label: 'Skills', id: 'skills' },
  { label: 'Projects', id: 'projects' },
  { label: 'Contact', id: 'contact' },
];

const SOCIALS = [
  { icon: Github, href: 'https://github.com/vivzz2216', label: 'GitHub' },
  { icon: Linkedin, href: 'https://www.linkedin.com/in/vivek-pillai2216/', label: 'LinkedIn' },
  { icon: Mail, href: 'mailto:pillaivivek16@gmail.com', label: 'Email' },
];

export default function Footer() {
  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <footer className="relative z-20 border-t border-white/10 py-14 bg-black/60 backdrop-blur-2xl">
      <div className="max-w-[1200px] mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 mb-12">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-3 mb-5 group cursor-default w-fit">
              <FoxLogo className="w-10 h-10 transform group-hover:scale-110 group-hover:rotate-6 transition-all duration-300" />
              <span className="font-heading font-black text-white text-2xl tracking-tight drop-shadow-md group-hover:text-yellow-500 transition-colors duration-300">
                vivekpillai
              </span>
            </div>
            <p className="text-gray-400 text-sm leading-relaxed max-w-xs font-medium">
              Full-Stack Developer & IT Engineer building scalable applications with modern technologies.
            </p>
          </div>

          {/* Quick links */}
          <div>
            <h4 className="font-heading font-bold text-white/90 text-sm mb-5 uppercase tracking-widest drop-shadow-sm">Navigation</h4>
            <nav className="flex flex-col gap-3">
              {LINKS.map(({ label, id }) => (
                <button
                  key={id}
                  onClick={() => scrollTo(id)}
                  className="text-left text-gray-400 font-medium hover:text-yellow-400 hover:drop-shadow-[0_0_8px_rgba(234,179,8,0.5)] text-sm transition-all duration-200 w-fit"
                >
                  {label}
                </button>
              ))}
            </nav>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-heading font-bold text-white/90 text-sm mb-5 uppercase tracking-widest drop-shadow-sm">Connect</h4>
            <div className="flex gap-4 mb-5">
              {SOCIALS.map(({ icon: Icon, href, label }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="w-10 h-10 bg-white/5 rounded-full flex items-center justify-center text-gray-400 border border-white/10 hover:bg-yellow-500/10 hover:text-yellow-400 hover:border-yellow-500/30 hover:shadow-[0_0_15px_rgba(234,179,8,0.3)] transition-all duration-300 hover:scale-110"
                >
                  <Icon className="w-4 h-4" />
                </a>
              ))}
            </div>
            <p className="text-gray-400 font-medium text-sm mb-1 hover:text-yellow-200 transition-colors cursor-pointer w-fit">pillaivivek16@gmail.com</p>
            <p className="text-gray-500 font-medium text-sm">Mumbai, India</p>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="border-t border-white/10 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-gray-500 font-medium text-sm">
            © {new Date().getFullYear()} Vivek Pillai. All rights reserved.
          </p>
          <p className="text-gray-500 text-xs font-mono font-medium">
            Built with React · TypeScript · Tailwind CSS
          </p>
        </div>
      </div>
    </footer>
  );
}