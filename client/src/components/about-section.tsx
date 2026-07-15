import React, { useRef, forwardRef } from 'react';
import { ArrowRight, Download, Heart, Star, Sparkles, Coffee } from 'lucide-react';
import { useStickman } from './StickmanContext';

/**
 * Phases:
 * landing    → stickman hits the ground
 * walk       → stickman walks slightly
 * idle       → stickman stops, weight shift
 * turn       → stickman turns to face left (toward rope/card)
 * reach      → stickman reaches for rope
 * strain     → grabs rope, starts pulling
 * pull       → both stickman AND card slide left together
 * unwrap     → stickman releases rope, wrapping falls off card
 * triumph    → thumbs-up, idle breathing
 */
const AboutSection = forwardRef<HTMLElement>(function AboutSection(_props, ref) {
  const sectionRef = useRef<HTMLElement>(null);
  const { phase, scrollProgress, isShaking } = useStickman();

  const showRope = ['reach', 'strain', 'pull'].includes(phase);
  const isUnwrapped = ['unwrap', 'waving'].includes(phase);

  // ── Card X position ──
  // Card starts off-screen right, and slides in purely based on scrollProgress
  const getCardLeft = () => {
    if (scrollProgress < 0.75) return '110vw';
    if (scrollProgress > 0.95) return 'max(2vw, calc(50vw - 550px))';
    const t = (scrollProgress - 0.75) / 0.2;
    const easedT = t * t * (3 - 2 * t);
    return `calc(110vw - (110vw - max(2vw, calc(50vw - 550px))) * ${easedT})`;
  };

  const getStickmanHandsX = () => {
    if (scrollProgress < 0.75) return 'calc(50vw + 60px)';
    if (scrollProgress > 0.95) return 'calc(15vw + 60px)';
    const t = (scrollProgress - 0.75) / 0.2;
    const easedT = t * t * (3 - 2 * t);
    return `calc(${50 - 35 * easedT}vw + 60px)`;
  };

  // Combine local ref and forwarded ref
  const setRefs = (el: HTMLElement | null) => {
    (sectionRef as React.MutableRefObject<HTMLElement | null>).current = el;
    if (typeof ref === 'function') ref(el);
    else if (ref) (ref as React.MutableRefObject<HTMLElement | null>).current = el;
  };

  return (
    <section
      ref={setRefs}
      id="about"
      className={`h-screen relative flex items-center justify-center overflow-hidden ${
        isShaking ? 'impact-shake' : ''
      }`}
    >
      {/* Subtle shadow on the floor under the dossier */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent to-black/40 pointer-events-none" />

      <style>{`
        .about-hi-bubble {
            position: absolute;
            left: clamp(82px, 8vw, 132px);
            bottom: clamp(300px, 47vh, 430px);
            z-index: 45;
            pointer-events: none;
            padding: 6px 13px;
            border: 2px solid #5a1a1a;
            border-radius: 999px;
            background: #ffebe5;
            color: #7f1d1d;
            font-family: 'VT323', monospace;
            font-size: 1.4rem;
            box-shadow: 0 8px 18px rgba(0,0,0,0.3);
            animation: about-hi-pop 0.38s ease-out both;
        }
        .about-hi-bubble::after {
            content: "";
            position: absolute;
            left: 12px;
            bottom: -8px;
            width: 13px;
            height: 13px;
            border-right: 2px solid #5a1a1a;
            border-bottom: 2px solid #5a1a1a;
            background: #ffebe5;
            transform: rotate(45deg);
        }
        @keyframes about-hi-pop {
            from { opacity: 0; transform: translateY(8px) scale(0.9); }
            to { opacity: 1; transform: translateY(0) scale(1); }
        }
        @media (prefers-reduced-motion: reduce) {
            .about-hi-bubble {
                animation: none !important;
            }
        }

        /* ===== INDUSTRIAL TWINE ROPE ===== */
        .simple-black-rope {
            display: block;
            height: 4px;
            background-color: #3e3223;
            border-radius: 2px;
            box-shadow: 0 1px 3px rgba(0,0,0,0.5);
        }

        /* ===== RED CAUTION TAPE / DUCT TAPE ===== */
        .caution-tape {
            position: absolute;
            background: repeating-linear-gradient(
              -45deg,
              #eab308,
              #eab308 10px,
              #000000 10px,
              #000000 20px
            );
            box-shadow: 0 3px 8px rgba(0,0,0,0.3);
            opacity: 0.85;
            z-index: 5;
        }
        .duct-tape {
            position: absolute;
            background: #78716c;
            border-left: 2px dashed rgba(255,255,255,0.1);
            border-right: 2px dashed rgba(0,0,0,0.1);
            box-shadow: 0 3px 6px rgba(0,0,0,0.25);
            opacity: 0.8;
            z-index: 5;
        }

        /* ===== CAMERA SHAKE ANIMATION ===== */
        .impact-shake {
            animation: screen-shake-anim 0.35s cubic-bezier(.36,.07,.19,.97) both;
            transform: translate3d(0, 0, 0);
        }
        @keyframes screen-shake-anim {
            10%, 90% { transform: translate3d(0, -2px, 0); }
            20%, 80% { transform: translate3d(0, 3px, 0); }
            30%, 50%, 70% { transform: translate3d(0, -4px, 0); }
            40%, 60% { transform: translate3d(0, 4px, 0); }
        }

        /* Dossier Stamps */
        .dossier-stamp {
          border: 3px double #7f1d1d;
          color: #7f1d1d;
          font-family: 'VT323', monospace;
          font-size: 1.6rem;
          font-weight: bold;
          padding: 2px 8px;
          border-radius: 4px;
          opacity: 0.8;
          pointer-events: none;
          user-select: none;
          box-shadow: 0 0 2px rgba(127,29,29,0.1);
        }
      `}</style>
      
      {phase === 'waving' && <div className="about-hi-bubble">Hello!</div>}

      {/* ─────────────────────────────────────────
           ANIMATION STAGE — absolute positioned
           ───────────────────────────────────────── */}
      <div className="relative w-full" style={{ minHeight: '520px' }}>

        {/* ══ ROPE ══ */}
        {showRope && (
          <div
            className="absolute z-10 pointer-events-none"
            style={{
              bottom: '60px',
              left: getStickmanHandsX(),
              right: `calc(100% - ${getCardLeft()})`,
              height: '10px',
              transform: 'translateY(-120px)',
              transition: 'left 0.8s cubic-bezier(0.3, 1, 0.3, 1), right 0.8s cubic-bezier(0.3, 1, 0.3, 1)',
            }}
          >
            <div className="simple-black-rope w-full" />
          </div>
        )}

        <div
          className="absolute z-10 drop-shadow-2xl"
          style={{
            left: getCardLeft(),
            top: '40px',
            width: 'min(1100px, 96vw)',
            height: '520px',
            perspective: '2000px',
            transition: 'left 0.8s cubic-bezier(0.3, 1, 0.3, 1)',
            transform: 'rotateX(25deg) rotateY(-5deg) rotateZ(2deg) scale(0.9)',
            transformStyle: 'preserve-3d',
          }}
        >
          {/* Deep shadow cast on the floor */}
          <div className="absolute inset-0 bg-black/60 blur-2xl transform translate-y-12 translate-x-4 -z-10 rounded-xl" />
          {/* Top Staples / Binder Clips */}
          <div className="absolute -top-3 left-0 right-0 h-8 flex justify-evenly px-4 z-40 pointer-events-none">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="w-8 h-4 rounded-t border border-neutral-700 bg-neutral-400 shadow-[1px_2px_3px_rgba(0,0,0,0.5)]" />
            ))}
          </div>

          {/* weathered Manila Folder Cover */}
          <div
            className="absolute inset-0 z-30 origin-top rounded-xl border-2 border-amber-950 shadow-[0_20px_45px_rgba(0,0,0,0.85)] flex items-center justify-center pointer-events-none"
            style={{
              background: 'linear-gradient(135deg, #dcb974 0%, #b28e44 100%)',
              transition: 'transform 1.2s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.8s cubic-bezier(0.4, 0, 0.2, 1) 0.2s',
              transform: isUnwrapped ? 'rotateX(130deg)' : 'rotateX(0deg)',
              opacity: isUnwrapped ? 0 : 1,
              transformStyle: 'preserve-3d',
            }}
          >
            {/* Folder Texture Overlay */}
            <div
              className="absolute inset-0 opacity-25 mix-blend-overlay rounded-xl"
              style={{
                backgroundImage: 'radial-gradient(circle, #5b4618 1px, transparent 1px)',
                backgroundSize: '16px 16px',
              }}
            />
            
            {/* Folder Tab Sticker */}
            <div className="absolute top-4 left-6 px-4 py-1.5 bg-[#fbf5e6] rounded shadow border border-amber-900/35 transform -rotate-1">
              <span className="text-amber-950 font-bold text-sm tracking-widest font-mono">ABOUT VIVEK PILLAI</span>
            </div>

            {/* Professional Label */}
            <div className="relative w-64 py-4 bg-[#fcf9ee] rounded-sm shadow-xl flex flex-col items-center justify-center border-2 border-amber-800/80 transform rotate-2">
               <div className="absolute inset-1 border border-amber-800/30 rounded-sm"></div>
               <span className="text-amber-800 font-bold text-2xl tracking-[0.2em] uppercase font-mono">SOFTWARE</span>
               <span className="text-amber-950 font-mono text-[0.65rem] tracking-[0.05em] mt-1">ENGINEER</span>
            </div>
          </div>

          {/* Dossier Document Page */}
          <div 
            className="bg-[#f7f3e3] rounded-xl p-6 md:p-8 pt-10 md:pt-10 relative overflow-hidden h-full flex flex-col shadow-[0_15px_30px_rgba(0,0,0,0.3)] border-2 border-amber-900/35 font-mono text-neutral-800"
            style={{
              backgroundImage: 'radial-gradient(rgba(0,0,0,0.025) 1px, transparent 0)',
              backgroundSize: '24px 24px',
            }}
          >
            {/* Caution/Duct Tape Deco */}
            <div className="caution-tape w-32 h-6 -top-2 -left-8 -rotate-12" />
            <div className="duct-tape w-24 h-8 -top-2 right-12 rotate-6" />
            <div className="caution-tape w-28 h-6 bottom-10 -right-10 -rotate-45" />

            {/* Stamped Warnings */}
            <div className="absolute top-12 right-12 rotate-[12deg] z-20 dossier-stamp">
              PORTFOLIO
            </div>
            <div className="absolute bottom-28 left-6 -rotate-[15deg] z-20 dossier-stamp border-red-700 text-red-700">
              EXPERIENCED
            </div>
            
            <div className="relative z-10 flex flex-col h-full gap-4 mt-2">
                
                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-2 border-b-2 border-amber-900/20 border-dashed pb-3 relative">
                    <div className="transform -rotate-0.5">
                        <h1 className="text-4xl md:text-5xl font-bold text-neutral-900 tracking-tight leading-none mb-1 font-mono uppercase">
                            VIVEK PILLAI
                        </h1>
                        <p className="text-lg md:text-xl text-amber-900 font-bold bg-amber-950/10 px-2 py-0.5 rounded inline-block mt-1">
                          BACKEND & MACHINE LEARNING
                        </p>
                    </div>
                    <div className="inline-flex items-center gap-2 px-3 py-1 bg-green-950/10 text-green-900 rounded text-sm font-bold border border-green-950/30 shrink-0 transform rotate-1 shadow-sm mb-1 font-mono">
                        <span className="w-2.5 h-2.5 bg-green-600 rounded-full animate-ping" />
                        AVAILABLE FOR HIRE
                    </div>
                </div>

                {/* Body - Single Column */}
                <div className="flex flex-col gap-8 h-full text-base md:text-lg leading-relaxed font-mono">
                    
                    {/* Summary & Skills */}
                    <div className="flex flex-col gap-5">
                        <section className="transform">
                            <h3 className="text-xl font-bold text-red-900 mb-1 font-mono uppercase tracking-wider">
                              ABOUT ME
                            </h3>
                            <p className="text-neutral-800 font-medium">
                              Information Technology graduate (2026) from SFIT, Mumbai. Proven experience in architecting robust backend infrastructures via FastAPI and crafting production-level machine learning pipelines.
                            </p>
                        </section>
                        
                        <section className="transform">
                            <h3 className="text-xl font-bold text-red-900 mb-2 font-mono uppercase tracking-wider">TECHNICAL SKILLS</h3>
                            <div className="flex flex-wrap gap-2.5">
                                {['Python', 'FastAPI', 'Node.js', 'React.js', 'Scikit-learn', 'PostgreSQL', 'Docker', 'GitHub'].map((skill) => (
                                    <span key={skill} 
                                      className="px-3 py-1 bg-neutral-900/10 text-neutral-900 border border-neutral-950/20 text-sm font-bold"
                                    >
                                        {skill}
                                    </span>
                                ))}
                            </div>
                        </section>

                        <section className="mt-6 pt-4 border-t border-amber-900/25 border-dashed">
                            <div className="flex flex-col sm:flex-row gap-4 max-w-lg font-mono">
                                <a href="https://www.linkedin.com/in/vivek-pillai2216/" target="_blank" rel="noreferrer" className="flex-1 py-2 bg-neutral-900 text-yellow-100 rounded text-base font-bold shadow-md hover:bg-neutral-800 transition-colors flex items-center justify-center gap-2 border border-neutral-950">
                                    View LinkedIn <ArrowRight className="w-4 h-4" />
                                </a>
                                <a href="/vivek_pillai_resume.pdf" target="_blank" rel="noreferrer" className="flex-1 py-2 bg-transparent text-neutral-800 border border-neutral-700 rounded text-base font-bold shadow-sm hover:bg-neutral-900/5 transition-colors flex items-center justify-center gap-2">
                                    <Download className="w-4 h-4" /> Download Resume
                                </a>
                            </div>
                        </section>
                    </div>

                </div>
            </div>
          </div>
        </div>

      </div>{/* /stage */}
    </section>
  );
});

export default AboutSection;
