import { useEffect, useState, useRef, forwardRef } from 'react';
import { ChevronDown, ArrowRight, Github, Linkedin, Mail } from 'lucide-react';
import { motion, useAnimation } from 'framer-motion';
import { useStickman } from './StickmanContext';

const HeroSection = forwardRef<HTMLElement>(function HeroSection(_props, ref) {
  const [isVisible, setIsVisible] = useState(false);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [isAnimating, setIsAnimating] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const mounted = useRef(true);
  const { setHoverTarget } = useStickman();

  // Retro timecode ticking state for VHS HUD
  const [timecode, setTimecode] = useState('00:00:00:00');

  useEffect(() => {
    let frames = 0;
    let seconds = 0;
    let minutes = 0;
    let hours = 0;

    const interval = setInterval(() => {
      frames++;
      if (frames >= 30) {
        frames = 0;
        seconds++;
        if (seconds >= 60) {
          seconds = 0;
          minutes++;
          if (minutes >= 60) {
            minutes = 0;
            hours++;
          }
        }
      }
      const pad = (num: number) => String(num).padStart(2, '0');
      setTimecode(`${pad(hours)}:${pad(minutes)}:${pad(seconds)}:${pad(frames)}`);
    }, 33);
    return () => clearInterval(interval);
  }, []);

  const getRetroDateString = () => {
    const months = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
    const now = new Date();
    const monthStr = months[now.getMonth()];
    const dayStr = String(now.getDate()).padStart(2, '0');
    return `${monthStr}. ${dayStr} 1997`;
  };

  // Animation controls for Pixar Lamp and the squashed letter "I"
  const lampControls = useAnimation();
  const squashedIControls = useAnimation();
  const bulbControls = useAnimation(); // Controls the light glow of the lamp
  const spotlightControls = useAnimation(); // Controls the volumetric light cone

  // Sound effects — loaded lazily from local public/sounds/ folder.
  // Play ONLY after first user interaction so the browser won't block autoplay.
  const userInteracted = useRef(false);
  const hopSound = useRef<HTMLAudioElement | null>(null);
  const squishSound = useRef<HTMLAudioElement | null>(null);

  // Load audio objects once, after the first pointer-down.
  useEffect(() => {
    const unlock = () => {
      if (userInteracted.current) return;
      userInteracted.current = true;
      hopSound.current = new Audio('/sounds/hop.mp3');
      squishSound.current = new Audio('/sounds/squish.mp3');
      hopSound.current.volume = 0.5;
      squishSound.current.volume = 0.5;
      window.removeEventListener('pointerdown', unlock);
    };
    window.addEventListener('pointerdown', unlock, { once: true });
    return () => window.removeEventListener('pointerdown', unlock);
  }, []);

  useEffect(() => {
    mounted.current = true;
    const t = setTimeout(() => {
      if (mounted.current) setIsVisible(true);
    }, 150);
    return () => {
      clearTimeout(t);
      mounted.current = false;
    };
  }, []);

  const runPixarAnimation = async () => {
    if (isAnimating) return;
    setIsAnimating(true);

    try {
      // Reset "I" just in case it was squashed from a previous run
      squashedIControls.set({ scaleY: 1, opacity: 1, originY: 1 });

      // 1. Initial State: Lamp starts off-screen to the right
      await lampControls.set({ x: "200%", y: -50, rotate: -20, opacity: 0 });

      // Small delay before entry
      await new Promise((r) => setTimeout(r, 400));
      if (!mounted.current) return;

      // 2. Hop 1: Enter screen
      if (hopSound.current) { hopSound.current.currentTime = 0; hopSound.current.play().catch(() => {}); }
      await Promise.all([
        lampControls.start({
          opacity: 1,
          x: "100%",
          transition: { duration: 0.5, ease: 'linear' },
        }),
        lampControls.start({
          y: [-50, -180, 0],
          rotate: [-20, -10, -15],
          transition: { duration: 0.5, times: [0, 0.5, 1], ease: 'easeInOut' },
        }),
      ]);
      if (!mounted.current) return;

      // 3. Hop 2: Land exactly on the 'I'
      if (hopSound.current) { hopSound.current.currentTime = 0; hopSound.current.play().catch(() => {}); }
      await Promise.all([
        lampControls.start({
          x: "-50%", // Perfectly centered over the "I"
          transition: { duration: 0.45, ease: 'linear' },
        }),
        lampControls.start({
          y: [0, -150, -20], // Land on top of the 'I'
          rotate: [-15, 0, 0],
          transition: { duration: 0.45, times: [0, 0.5, 1], ease: 'easeInOut' },
        }),
      ]);
      if (!mounted.current) return;

      // Impact 1: 'I' squishes down slightly, lamp follows it
      squashedIControls.start({
        scaleY: 0.7,
        originY: 1,
        transition: { duration: 0.1, ease: 'easeOut' },
      });
      await lampControls.start({
        y: 10,
        transition: { duration: 0.1, ease: 'easeOut' },
      });
      if (!mounted.current) return;

      // 4. Bounce 1 (Up from the 'I')
      if (hopSound.current) { hopSound.current.currentTime = 0; hopSound.current.play().catch(() => {}); }

      squashedIControls.start({
        scaleY: 1, // 'I' springs back up
        transition: { duration: 0.2, ease: 'easeInOut' },
      });
      await lampControls.start({
        y: [10, -80, -20], // Jump and land back on 'I'
        transition: { duration: 0.35, ease: 'easeInOut' },
      });
      if (!mounted.current) return;

      // Impact 2: 'I' squishes further
      squashedIControls.start({
        scaleY: 0.5,
        transition: { duration: 0.1, ease: 'easeOut' },
      });
      await lampControls.start({
        y: 20,
        transition: { duration: 0.1, ease: 'easeOut' },
      });
      if (!mounted.current) return;

      // 5. Final Smash Jump
      if (hopSound.current) { hopSound.current.currentTime = 0; hopSound.current.play().catch(() => {}); }

      squashedIControls.start({
        scaleY: 1, // Spring up one last time
        transition: { duration: 0.2, ease: 'easeInOut' },
      });
      await lampControls.start({
        y: [20, -140, -10], // High jump!
        transition: { duration: 0.4, ease: 'easeIn' }, // Accelerate into smash
      });
      if (!mounted.current) return;

      // Slam! 'I' disappears completely
      if (squishSound.current) { squishSound.current.currentTime = 0; squishSound.current.play().catch(() => {}); }

      squashedIControls.start({
        scaleY: 0,
        opacity: 0, // completely disappear
        originY: 1,
        transition: { duration: 0.1, ease: 'easeOut' },
      });

      await lampControls.start({
        y: 35, // Crash all the way down since 'I' is gone
        transition: { duration: 0.1, ease: 'easeOut' },
      });
      if (!mounted.current) return;

      // Lamp recovers from its own squish
      await lampControls.start({
        scaleY: [0.8, 1],
        y: [35, 25],
        transition: { duration: 0.3, ease: 'easeOut' },
      });
      if (!mounted.current) return;

      // 6. Look around (Turn bulb towards the right where stickman will stand)
      await new Promise((r) => setTimeout(r, 600));
      if (!mounted.current) return;
      
      // Spotlight turns on precisely when the head finishes turning!
      spotlightControls.start({
        opacity: 1,
        transition: { duration: 0.5, ease: 'easeIn', delay: 0.3 }
      });

      await bulbControls.start({
        rotateY: 180,
        rotateX: -10,
        transition: { duration: 0.8, ease: 'easeInOut' },
      });
      if (!mounted.current) return;

      // 7. Light pulse
      bulbControls.start({
        scale: [1, 1.05, 1],
        transition: { repeat: Infinity, duration: 2, ease: 'easeInOut' },
      });
    } catch (error) {
      console.log("Animation interrupted", error);
    }

    if (mounted.current) {
      setIsAnimating(false);
    }
  };

  // Run on initial load
  useEffect(() => {
    if (isVisible) {
      runPixarAnimation();
    }
  }, [isVisible]);

  // Subtle mouse parallax
  useEffect(() => {
    const handleMouse = (e: MouseEvent) => {
      if (!sectionRef.current) return;
      const { width, height } = sectionRef.current.getBoundingClientRect();
      setMousePos({
        x: (e.clientX / width - 0.5) * 2,
        y: (e.clientY / height - 0.5) * 2,
      });
    };
    window.addEventListener('mousemove', handleMouse);
    return () => window.removeEventListener('mousemove', handleMouse);
  }, []);

  const scrollTo = (id: string) =>
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  // Combine local ref and forwarded ref
  const setRefs = (el: HTMLElement | null) => {
    (sectionRef as React.MutableRefObject<HTMLElement | null>).current = el;
    if (typeof ref === 'function') ref(el);
    else if (ref) (ref as React.MutableRefObject<HTMLElement | null>).current = el;
  };

  return (
    <section
      ref={setRefs}
      id="hero"
      className="relative min-h-screen flex flex-col overflow-hidden"
    >
      {/* Fluorescent flicker glow is still nice to have */}
      <div className="fluorescent-glow flicker-anim" />

      {/* VHS HUD Overlay */}
      <div className="absolute top-8 left-8 z-30 vhs-hud flex items-center gap-2 select-none">
        <span className="w-3.5 h-3.5 bg-red-600 rounded-full animate-pulse" />
        <span>REC</span>
      </div>
      <div className="absolute top-8 right-8 z-30 vhs-hud select-none">
        <span>PLAY ▶</span>
      </div>
      <div className="absolute bottom-8 left-8 z-30 vhs-hud flex flex-col gap-0.5 select-none">
        <div className="text-3xl tracking-widest">{timecode}</div>
        <div className="text-xl tracking-wider opacity-85">{getRetroDateString()}</div>
      </div>

      {/* Subtle mouse parallax ambient blob */}
      <div
        className="absolute pointer-events-none z-10"
        style={{
          width: '700px',
          height: '700px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(255,255,230,0.08), transparent 60%)',
          top: '10%',
          left: '50%',
          transform: `translate(-50%, 0) translate(${mousePos.x * 15}px, ${mousePos.y * 15}px)`,
          transition: 'transform 1.2s cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      />

      {/* ── POLAROID PHOTO ── */}
      <div className={`absolute bottom-8 right-12 z-20 transition-all duration-1000 delay-700 transform rotate-12 hover:rotate-6 hover:scale-105 cursor-pointer ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-20'}`}>
        <div className="bg-[#e4e1d1] p-3 pb-12 shadow-[0_20px_50px_rgba(0,0,0,0.8)] rounded-sm w-44 h-52 flex flex-col relative border border-gray-600">
          <div className="flex-1 w-full bg-black overflow-hidden relative border border-black">
            {/* Real photo from public/profile.jpg or a creepypasta styled fallback avatar */}
            <img 
              src="/profile.jpg" 
              alt="Vivek Pillai" 
              className="object-cover w-full h-full grayscale sepia brightness-90 contrast-125" 
              onError={(e) => { e.currentTarget.src = 'https://api.dicebear.com/7.x/notionists/svg?seed=Brian&backgroundColor=d4ccb6' }} 
            />
            {/* Scanlines on Polaroid */}
            <div className="absolute inset-0 bg-gradient-to-b from-transparent 50% to-black/10 bg-[length:100%_4px] pointer-events-none" />
          </div>
          <div className="absolute bottom-2 left-0 w-full text-center text-[#2a2515] font-bold font-vcr text-xl tracking-wider select-none opacity-80">
            VIVEK PILLAI
          </div>
          {/* Tape */}
          <div className="absolute -top-4 left-1/2 transform -translate-x-1/2 -rotate-3 w-16 h-6 bg-white/20 backdrop-blur-md shadow-sm border border-black/20 opacity-60" />
        </div>
      </div>

      {/* ── MAIN CENTRED CONTENT ── */}
      <div className="relative z-10 flex flex-col items-center justify-center flex-1 px-4 text-center">

        {/* Giant name layout containing the hopping lamp */}
        <h1
          className={`hero-name transition-all duration-900 delay-200 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
            }`}
          style={{ textShadow: '0 0 20px rgba(234, 179, 8, 0.4), 0 0 40px rgba(234, 179, 8, 0.2)' }}
        >
          {/* Line 1: VIVE + K (cursive K) */}
          <span className="hero-name-line mb-2 text-[#fde047]">
            <span className="hero-name-black !text-[#fde047]">VIVE</span>
            <span className="hero-name-k !text-[#eab308]">K</span>
          </span>

          {/* Line 2: P (cursive P) + ILLAI (with Pixar Lamp overlaying last I) */}
          <span className="hero-name-line relative text-[#fde047]">
            <span className="hero-name-p !text-[#eab308]">P</span>
            <span className="hero-name-black !text-[#fde047]">ILLA</span>

            {/* Container for the Pixar animation targeting the last 'I' */}
            <span className="relative inline-flex items-baseline justify-center" style={{ width: 'clamp(1.5rem, 5vw, 5rem)' }}>

              {/* The "I" to be squashed */}
              <motion.span
                animate={squashedIControls}
                className="hero-name-black !text-[#fde047] inline-block"
                style={{ transformOrigin: 'bottom center' }}
              >
                I
              </motion.span>

              {/* The Hopping Pixar Lamp SVG */}
              <motion.div
                initial={{ x: '-50%' }}
                animate={lampControls}
                className="absolute pointer-events-none z-20"
                style={{
                  bottom: '10%', // Sits right above baseline
                  left: '50%',
                  transformOrigin: 'bottom center', // Allows lamp to squash itself properly
                  width: 'clamp(3.5rem, 11vw, 11rem)',
                  height: 'clamp(4.5rem, 13vw, 13rem)',
                }}
              >
                <svg
                  viewBox="0 0 100 120"
                  className="w-full h-full"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  overflow="visible"
                >
                  {/* Clean Minimalist Base */}
                  <path
                    d="M15 112 C15 105, 85 105, 85 112 Z"
                    fill="#1f2937"
                  />
                  <path
                    d="M25 105 L75 105 L70 97 L30 97 Z"
                    fill="#374151"
                  />

                  {/* Bottom joint */}
                  <circle cx="50" cy="97" r="7" fill="#1f2937" />
                  <circle cx="50" cy="97" r="2.5" fill="#e5e7eb" />

                  {/* Lower Arm */}
                  <line x1="50" y1="97" x2="35" y2="55" stroke="#4b5563" strokeWidth="6" strokeLinecap="round" />
                  <line x1="56" y1="94" x2="41" y2="52" stroke="#4b5563" strokeWidth="2" strokeLinecap="round" />

                  {/* Middle joint */}
                  <circle cx="35" cy="55" r="6" fill="#1f2937" />
                  <circle cx="35" cy="55" r="2" fill="#e5e7eb" />

                  {/* Upper Arm */}
                  <line x1="35" y1="55" x2="60" y2="25" stroke="#4b5563" strokeWidth="6" strokeLinecap="round" />
                  <line x1="30" y1="51" x2="55" y2="21" stroke="#4b5563" strokeWidth="2" strokeLinecap="round" />

                  {/* Head joint */}
                  <circle cx="60" cy="25" r="6" fill="#1f2937" />
                  <circle cx="60" cy="25" r="2" fill="#e5e7eb" />

                  {/* Animated Head (Shade & Bulb) */}
                  <motion.g animate={bulbControls} style={{ transformOrigin: '60px 25px' }}>
                    {/* Head connector bracket */}
                    <path d="M60 25 Q70 25 75 15" stroke="#1f2937" strokeWidth="4" fill="none" strokeLinecap="round" />

                    {/* Lampshade */}
                    <path
                      d="M62 5 C80 -5, 95 10, 95 20 L75 48 C50 38, 45 25, 48 18 C50 10, 52 8, 62 5 Z"
                      fill="#f3f4f6"
                      stroke="#1f2937"
                      strokeWidth="3"
                      strokeLinejoin="round"
                    />

                    {/* Bulb inside shade */}
                    <circle cx="65" cy="22" r="9" fill="#fef08a" />

                    {/* Light Glow effect */}
                    <ellipse
                      cx="68"
                      cy="26"
                      rx="38"
                      ry="22"
                      fill="rgba(253, 224, 71, 0.35)"
                      className="blur-xl pointer-events-none"
                    />

                    {/* Spotlight Cone pointing out and down */}
                    <motion.polygon
                      initial={{ opacity: 0 }}
                      animate={spotlightControls}
                      points="65,22 600,280 200,350"
                      fill="url(#spotlightGrad)"
                      className="pointer-events-none mix-blend-screen"
                    />
                  </motion.g>

                  <defs>
                    <linearGradient id="spotlightGrad" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="rgba(255, 245, 200, 0.4)" />
                      <stop offset="100%" stopColor="rgba(255, 245, 200, 0)" />
                    </linearGradient>
                  </defs>
                </svg>
              </motion.div>
            </span>
          </span>
        </h1>

        {/* Location tag below name */}
        <p
          className={`hero-location mt-6 mb-10 transition-all duration-700 delay-300 text-yellow-500/60 drop-shadow-md ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
            }`}
        >
          Full Stack Developer · Welcome to my Portfolio
        </p>

        {/* CTAs */}
        <div
          className={`flex flex-wrap items-center justify-center gap-4 transition-all duration-700 delay-[400ms] ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
            }`}
        >
          <button 
            onClick={() => scrollTo('projects')} 
            onMouseEnter={() => setHoverTarget('projects')}
            onMouseLeave={() => setHoverTarget(null)}
            className="btn-primary group !bg-yellow-600 !text-black hover:!bg-yellow-500 hover:shadow-[0_0_20px_rgba(202,138,4,0.6)]"
          >
            View Projects
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
          </button>
          <button 
            onClick={() => scrollTo('contact')} 
            onMouseEnter={() => setHoverTarget('contact')}
            onMouseLeave={() => setHoverTarget(null)}
            className="btn-ghost !text-yellow-500 !border-yellow-600/50 hover:!bg-yellow-600/20 hover:!text-yellow-400"
          >
            Contact Me
          </button>
          <a 
            href="/vivek_pillai_resume.pdf"
            target="_blank"
            rel="noopener noreferrer"
            className="btn-ghost flex items-center justify-center !text-yellow-500 !border-yellow-600/50 hover:!bg-yellow-600/20 hover:!text-yellow-400"
          >
            Resume
          </a>
        </div>

        {/* Social icons */}
        <div
          className={`flex items-center gap-3 mt-8 transition-all duration-700 delay-500 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
            }`}
        >
          {[
            { icon: Github, href: 'https://github.com/vivekpillai', label: 'GitHub' },
            { icon: Linkedin, href: 'https://www.linkedin.com/in/vivek-pillai2216/', label: 'LinkedIn' },
            { icon: Mail, href: 'mailto:pillaivivek16@gmail.com', label: 'Email' },
          ].map(({ icon: Icon, href, label }) => (
            <a
              key={label}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={label}
              className="w-9 h-9 rounded-full flex items-center justify-center text-yellow-600/60 hover:text-yellow-400 border border-yellow-600/30 hover:border-yellow-400/60 transition-all duration-300 hover:scale-110 hover:bg-yellow-600/10 hover:shadow-[0_0_15px_rgba(202,138,4,0.4)]"
            >
              <Icon className="w-3.5 h-3.5" />
            </a>
          ))}
        </div>
      </div>

      {/* Scroll indicator */}
      <button
        onClick={() => scrollTo('about')}
        className="hero-scroll-btn absolute bottom-8 left-1/2 -translate-x-1/2 z-10 !text-yellow-600/50 hover:!text-yellow-400"
      >
        <span>Scroll Down</span>
        <ChevronDown className="w-3.5 h-3.5 animate-bounce" />
      </button>
    </section>
  );
});

export default HeroSection;
