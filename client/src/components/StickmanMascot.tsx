import React, { useEffect, useRef, useCallback, useState } from 'react';
import { useStickman } from './StickmanContext';

/**
 * StickmanMascot – the portfolio's global mascot.
 *
 * Architecture:
 *  - Rendered absolutely inside the wrapper that contains Hero + About.
 *  - Uses raw `window.scroll` + `getBoundingClientRect` for pixel-perfect
 *    positioning (Framer Motion's useTransform can't interpolate CSS strings).
 *  - Listens to scroll events via `requestAnimationFrame` for 60fps.
 *  - The SVG is drawn at viewBox 0 0 160 280 (compact) for a smaller character.
 */

interface Props {
  heroRef: React.RefObject<HTMLElement | null>;
  aboutRef: React.RefObject<HTMLElement | null>;
}

export default function StickmanMascot({ heroRef, aboutRef }: Props) {
  const {
    phase,
    setPhase,
    hoverTarget,
    scrollProgress,
    setScrollProgress,
    setIsShaking,
  } = useStickman();
  const containerRef = useRef<HTMLDivElement>(null);
  const rafId = useRef(0);
  const prevPhase = useRef(phase);

  // State for coordinating entry with Pixar lamp
  const [isIntro, setIsIntro] = useState(true);
  const [isWalking, setIsWalking] = useState(false);

  // Landing triggers & particle explosion state
  const [hasLanded, setHasLanded] = useState(false);

  interface DustParticle {
    id: number;
    left: string;
    bottom: string;
    dx: string;
    dy: string;
    scale: number;
    color: string;
    duration: string;
    delay: string;
  }
  const [dustParticles, setDustParticles] = useState<DustParticle[]>([]);
  const [shockwaves, setShockwaves] = useState<{ id: number }[]>([]);

  const triggerLandingEffects = () => {
    // 1. Screen Camera Shake
    setIsShaking(true);
    setTimeout(() => setIsShaking(false), 350);

    // 2. Generate Dust/Grass Spray Particles
    const newParticles: DustParticle[] = [];
    for (let i = 0; i < 16; i++) {
      const isLeft = i % 2 === 0;
      // Angle: 15deg to 75deg
      const angleDeg = 15 + Math.random() * 60;
      const angleRad = (angleDeg * Math.PI) / 180;
      
      const speed = 40 + Math.random() * 85; // launch speed (px/s)
      const dx = (isLeft ? -1 : 1) * Math.cos(angleRad) * speed;
      const dy = -Math.sin(angleRad) * speed * 0.7 - 20; // parabolic arc arch (negative Y is up)

      const colors = [
        'rgba(79, 155, 85, 0.85)',   // grass green
        'rgba(141, 211, 109, 0.85)', // lime green
        'rgba(150, 125, 95, 0.8)',   // dirt brown
        'rgba(210, 190, 160, 0.7)'   // dust beige
      ];
      const color = colors[Math.floor(Math.random() * colors.length)];

      newParticles.push({
        id: Date.now() + i + Math.random(),
        left: `${45 + Math.random() * 10}%`,
        bottom: `${5 + Math.random() * 10}px`,
        dx: `${dx}px`,
        dy: `${dy}px`,
        scale: 0.5 + Math.random() * 0.9,
        color,
        duration: `${0.6 + Math.random() * 0.4}s`,
        delay: `${Math.random() * 0.05}s`
      });
    }
    setDustParticles(newParticles);

    // 3. Shockwave ring
    setShockwaves([{ id: Date.now() }]);
    setTimeout(() => {
      setShockwaves([]);
    }, 900);
  };

  useEffect(() => {
    if (scrollProgress >= 0.7) {
      if (!hasLanded) {
        setHasLanded(true);
        triggerLandingEffects();
      }
    } else if (scrollProgress < 0.65) {
      setHasLanded(false);
      setDustParticles([]);
      setShockwaves([]);
    }
  }, [scrollProgress, hasLanded]);

  useEffect(() => {
    // 1. Stickman starts completely off-screen at 120vw
    
    // 2. At 1.5s, he starts cycling in while the Pixar lamp smash starts
    const walkTimer = setTimeout(() => {
      setIsIntro(false); 
      setIsWalking(true);
    }, 1500);

    // 3. Let the slower pedal cycle finish naturally before he parks the bike
    const stopTimer = setTimeout(() => {
      setIsWalking(false);
    }, 5200);

    return () => {
      clearTimeout(walkTimer);
      clearTimeout(stopTimer);
    };
  }, []);

  // Respect prefers-reduced-motion
  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ─── Scroll handler ───
  const onScroll = useCallback(() => {
    if (!aboutRef.current) return;

    const aboutRect = aboutRef.current.getBoundingClientRect();
    const vh = window.innerHeight;

    // Progress: 0 when hero bottom is at viewport bottom (about top at vh)
    // 1 when about top reaches viewport top
    // 2 when about top is at -vh
    const raw = 1 - aboutRect.top / vh;
    const progress = Math.max(0, Math.min(3.2, raw));
    setScrollProgress(progress);

    // Phase transitions purely based on scroll
    let newPhase = phase;
    if (progress < 0.05) newPhase = 'idle';
    else if (progress < 0.15) newPhase = 'flailing';
    else if (progress < 0.7) newPhase = 'falling';
    else if (progress < 0.75) newPhase = 'landing';
    else if (progress < 0.78) newPhase = 'reach';
    else if (progress < 0.82) newPhase = 'strain';
    else if (progress < 0.95) newPhase = 'pull';
    else if (progress < 1.0) newPhase = 'unwrap';
    else newPhase = 'waving';

    if (newPhase !== phase) {
      setPhase(newPhase);
    }
  }, [phase, setPhase, setScrollProgress, aboutRef]);

  useEffect(() => {
    const tick = () => {
      onScroll();
      rafId.current = requestAnimationFrame(tick);
    };
    rafId.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId.current);
  }, [onScroll]);

  // ─── Compute position ───
  const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
  const clampedP = Math.max(0, Math.min(1, scrollProgress));

  // Y position (falling effect) - completes by 0.7 progress
  const fallProgress = Math.max(0, Math.min(1, clampedP / 0.7));
  // Accelerating falling curve representing gravity pull (reduced exponent from 1.8 to 1.4 for a slightly slower visual landing impact)
  const easedP = Math.pow(fallProgress, 1.4);
  
  // Start at 65vh, land at 176vh (offset by 17.5px for feet alignment at scale 1.3)
  const yVh = 65 + (176 - 65) * easedP;
  const yPx = 17.5 * easedP; 
  const yStr = `calc(${yVh}vh + ${yPx}px)`;

  // X position and scale
  // Starts off to the right (50vw + 350px), lands exactly in the middle (50vw)
  let xStr = 'calc(50vw + 350px)';
  let scale = 0.8;
  
  if (scrollProgress < 0.7) {
    if (isIntro) {
      xStr = '120vw'; // Start off-screen right
    } else {
      const t = Math.pow(scrollProgress / 0.7, 0.7);
      const offset = 350 * (1 - t);
      xStr = `calc(50vw + ${offset}px)`;
    }
    scale = 0.8 + (1.3 - 0.8) * Math.pow(scrollProgress / 0.7, 0.7);
  } else if (scrollProgress < 0.82) {
    xStr = '50vw'; // Land on mid
    scale = 1.3;
  } else if (scrollProgress < 0.95) {
    // Pulling! Moves from 50vw to 15vw
    const t = (scrollProgress - 0.82) / 0.13;
    const easedT = t * t * (3 - 2 * t);
    xStr = `calc(${50 - 35 * easedT}vw)`;
    scale = 1.3;
  } else if (scrollProgress < 1.0) {
    // Unwrapping/Moving to corner
    const t = (scrollProgress - 0.95) / 0.05;
    xStr = `calc(${15 - 10 * t}vw)`;
    scale = 1.3;
  } else {
    // Waving from left corner
    xStr = '5vw';
    scale = 1.3;
  }

  // Rotation during fall
  const rotation =
    clampedP < 0.05 ? 0 :
    clampedP < 0.7 ? lerp(0, 360, (clampedP - 0.05) / 0.65) :
    0;

  // Whether facing left
  const isLeft = isWalking || (scrollProgress >= 0.82 && scrollProgress < 1.0) || ['reach', 'strain', 'pull', 'unwrap'].includes(phase);

  const activePhase = isWalking ? 'walk-in' : phase;
  const poseClass = hoverTarget
    ? `hover-${hoverTarget}`
    : activePhase;
  const mascotTop = yStr;

  // Dust particles on landing
  const showDust = phase === 'landing';

  return (
    <div
      ref={containerRef}
      className="absolute z-50 pointer-events-none"
      style={{
        top: mascotTop,
        left: xStr,
        transform: `translate(-50%, -100%) rotate(${rotation}deg) scale(${scale})`,
        transformOrigin: 'bottom center',
        transition: prefersReducedMotion
          ? 'none'
          : isWalking
            ? 'left 3.7s linear'
            : 'top 0.8s cubic-bezier(0.3, 1, 0.3, 1), left 0.8s cubic-bezier(0.3, 1, 0.3, 1)',
        willChange: 'transform, top, left',
      }}
    >
      <style>{`
        /* ===== MASCOT BASE ===== */
        .mascot-svg .torso-g, .mascot-svg .ul-g, .mascot-svg .ll-g,
        .mascot-svg .ur-g, .mascot-svg .lr-g, .mascot-svg .ual-g,
        .mascot-svg .lal-g, .mascot-svg .uar-g, .mascot-svg .lar-g,
        .mascot-svg .bob-g {
          transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }
        .mascot-svg .face-idle, .mascot-svg .face-happy,
        .mascot-svg .face-surprise, .mascot-svg .face-strain,
        .mascot-svg .face-triumph, .mascot-svg .brow-surprise,
        .mascot-svg .brow-strain, .mascot-svg .effort-marks,
        .mascot-svg .thumb-el {
          transition: opacity 0.2s ease;
        }

        /* ===== IDLE ===== */
        .mascot-svg.idle .bob-g { animation: m-breathe 3s infinite ease-in-out; }
        .mascot-svg.idle .torso-g { transform: rotate(2deg); }
        .mascot-svg.idle .ual-g, .mascot-svg.idle .uar-g { transform: rotate(8deg); }
        .mascot-svg.idle .ul-g { transform: rotate(5deg); }
        .mascot-svg.idle .ur-g { transform: rotate(-5deg); }
        .mascot-svg.idle .eyes-g {
          animation: m-blink 4s infinite;
          transform-origin: 80px 42px;
        }

        @keyframes m-breathe {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-2px); }
        }

        /* ===== HOVER: POINT UP-LEFT (projects button) ===== */
        .mascot-svg.hover-projects .face-idle { opacity: 0; }
        .mascot-svg.hover-projects .face-happy { opacity: 1; }
        .mascot-svg.hover-projects .torso-g { transform: rotate(-8deg); }
        .mascot-svg.hover-projects .ual-g { transform: rotate(-160deg); }
        .mascot-svg.hover-projects .lal-g { transform: rotate(-20deg); }
        .mascot-svg.hover-projects .bob-g { animation: m-breathe 3s infinite ease-in-out; }

        /* ===== HOVER: POINT UP-RIGHT (contact button) ===== */
        .mascot-svg.hover-contact .face-idle { opacity: 0; }
        .mascot-svg.hover-contact .face-happy { opacity: 1; }
        .mascot-svg.hover-contact .torso-g { transform: rotate(8deg); }
        .mascot-svg.hover-contact .uar-g { transform: rotate(-160deg); }
        .mascot-svg.hover-contact .lar-g { transform: rotate(-20deg); }
        .mascot-svg.hover-contact .bob-g { animation: m-breathe 3s infinite ease-in-out; }

        /* ===== FLAILING ===== */
        .mascot-svg.flailing .face-idle { opacity: 0; }
        .mascot-svg.flailing .face-surprise { opacity: 1; }
        .mascot-svg.flailing .brow-surprise { opacity: 1; }
        .mascot-svg.flailing .torso-g { transform: rotate(-12deg); }
        .mascot-svg.flailing .ual-g { animation: m-flail-l 0.25s infinite alternate ease-in-out; }
        .mascot-svg.flailing .uar-g { animation: m-flail-r 0.25s infinite alternate ease-in-out; }
        .mascot-svg.flailing .ul-g { transform: rotate(-15deg); }
        .mascot-svg.flailing .ur-g { transform: rotate(15deg); }

        @keyframes m-flail-l {
          from { transform: rotate(-130deg); }
          to   { transform: rotate(-170deg); }
        }
        @keyframes m-flail-r {
          from { transform: rotate(-170deg); }
          to   { transform: rotate(-130deg); }
        }

        /* ===== FALLING ===== */
        .mascot-svg.falling .face-idle { opacity: 0; }
        .mascot-svg.falling .face-surprise { opacity: 1; }
        .mascot-svg.falling .brow-surprise { opacity: 1; }
        .mascot-svg.falling .ual-g, .mascot-svg.falling .uar-g { transform: rotate(-160deg); }
        .mascot-svg.falling .lal-g, .mascot-svg.falling .lar-g { transform: rotate(15deg); }
        .mascot-svg.falling .ul-g { transform: rotate(25deg); }
        .mascot-svg.falling .ur-g { transform: rotate(-25deg); }
        .mascot-svg.falling .ll-g, .mascot-svg.falling .lr-g { transform: rotate(-20deg); }

        /* ===== LANDING ===== */
        .mascot-svg.landing { animation: m-squash 0.7s ease-out forwards; }
        .mascot-svg.landing .face-idle { opacity: 0; }
        .mascot-svg.landing .face-surprise { opacity: 1; }
        .mascot-svg.landing .brow-surprise { opacity: 1; }

        @keyframes m-squash {
          0%   { transform: scaleY(1) scaleX(1); }
          12%  { transform: scaleY(0.5) scaleX(1.35) translateY(15px); }
          30%  { transform: scaleY(1.15) scaleX(0.9) translateY(-8px); }
          50%  { transform: scaleY(0.85) scaleX(1.1) translateY(4px); }
          70%  { transform: scaleY(1.05) scaleX(0.97); }
          100% { transform: scaleY(1) scaleX(1); }
        }

        /* ===== REACH ===== */
        .mascot-svg.reach .face-idle { opacity: 0; }
        .mascot-svg.reach .face-surprise { opacity: 1; }
        .mascot-svg.reach .brow-surprise { opacity: 1; }
        .mascot-svg.reach .torso-g { transform: rotate(8deg); }
        .mascot-svg.reach .ual-g, .mascot-svg.reach .uar-g { transform: rotate(-90deg); }
        .mascot-svg.reach .lal-g, .mascot-svg.reach .lar-g { transform: rotate(-5deg); }

        /* ===== STRAIN ===== */
        .mascot-svg.strain .face-idle { opacity: 0; }
        .mascot-svg.strain .face-strain { opacity: 1; }
        .mascot-svg.strain .brow-strain { opacity: 1; }
        .mascot-svg.strain .effort-marks { opacity: 1; }
        .mascot-svg.strain .torso-g { transform: rotate(42deg); }
        .mascot-svg.strain .bob-g { transform: translateY(10px); }
        .mascot-svg.strain .ul-g { transform: rotate(-32deg); }
        
        /* ===== WALK IN (Riding Bicycle) ===== */
        .mascot-svg.walk-in .bicycle-g { opacity: 1; }
        .mascot-svg.walk-in {
          --bike-cycle-duration: 1.85s;
        }
        /* Wheels spin forward (left-facing, so clockwise on screen = moving left) */
        .mascot-svg.walk-in .bike-wheel-back,
        .mascot-svg.walk-in .bike-wheel-front {
          animation: m-spin-fwd var(--bike-cycle-duration) infinite linear;
        }
        /* Crank rotates */
        .mascot-svg.walk-in .bike-crank {
          animation: m-crank var(--bike-cycle-duration) infinite linear;
        }
        /* Body: lean forward while the hips/feet stay locked to the pedals */
        .mascot-svg.walk-in .torso-g {
          animation: m-bike-torso-balance var(--bike-cycle-duration) infinite linear;
        }
        /* Arms out toward handlebars (stickman is scaleX(-1) so directions flip) */
        .mascot-svg.walk-in .ual-g { transform: rotate(-58deg); }
        .mascot-svg.walk-in .lal-g { transform: rotate(26deg); }
        .mascot-svg.walk-in .uar-g { transform: rotate(-62deg); }
        .mascot-svg.walk-in .lar-g { transform: rotate(28deg); }
        /* Legs pedal — thigh swings in opposite phase, calf follows */
        .mascot-svg.walk-in .ul-g,
        .mascot-svg.walk-in .ur-g,
        .mascot-svg.walk-in .ll-g,
        .mascot-svg.walk-in .lr-g {
          animation-duration: var(--bike-cycle-duration);
          animation-iteration-count: infinite;
          animation-timing-function: linear;
        }
        .mascot-svg.walk-in .ul-g { animation-name: m-pedal-thigh-front; }
        .mascot-svg.walk-in .ll-g { animation-name: m-pedal-shin-front; }
        .mascot-svg.walk-in .ur-g { animation-name: m-pedal-thigh-back; }
        .mascot-svg.walk-in .lr-g { animation-name: m-pedal-shin-back; }
        /* Keep the leg rig fixed to the crank so the feet do not skate. */
        .mascot-svg.walk-in .bob-g {
          transform: translateY(0);
        }

        @keyframes m-spin-fwd {
          from { transform: rotate(0deg); }
          to   { transform: rotate(360deg); }
        }
        @keyframes m-crank {
          from { transform: rotate(0deg); }
          to   { transform: rotate(360deg); }
        }
        @keyframes m-bike-torso-balance {
          0%, 100% { transform: rotate(8deg) translateY(0); }
          25%      { transform: rotate(7deg) translateY(-1px); }
          50%      { transform: rotate(8deg) translateY(0); }
          75%      { transform: rotate(9deg) translateY(-0.5px); }
        }
        @keyframes m-pedal-thigh-front {
          0%, 100% { transform: rotate(-59deg); }
          25%      { transform: rotate(-56deg); }
          50%      { transform: rotate(-22deg); }
          75%      { transform: rotate(-26deg); }
        }
        @keyframes m-pedal-shin-front {
          0%, 100% { transform: rotate(115deg); }
          25%      { transform: rotate(81deg); }
          50%      { transform: rotate(43deg); }
          75%      { transform: rotate(81deg); }
        }
        @keyframes m-pedal-thigh-back {
          0%, 100% { transform: rotate(22deg); }
          25%      { transform: rotate(56deg); }
          50%      { transform: rotate(59deg); }
          75%      { transform: rotate(26deg); }
        }
        @keyframes m-pedal-shin-back {
          0%, 100% { transform: rotate(-43deg); }
          25%      { transform: rotate(-81deg); }
          50%      { transform: rotate(-115deg); }
          75%      { transform: rotate(-81deg); }
        }
        .mascot-svg.strain .ll-g { transform: rotate(0deg); }
        .mascot-svg.strain .ur-g { transform: rotate(38deg); }
        .mascot-svg.strain .lr-g { transform: rotate(55deg); }
        .mascot-svg.strain .ual-g, .mascot-svg.strain .uar-g { transform: rotate(-72deg); }
        .mascot-svg.strain .lal-g, .mascot-svg.strain .lar-g { transform: rotate(-8deg); }

        /* ===== PULL ===== */
        .mascot-svg.pull .face-idle { opacity: 0; }
        .mascot-svg.pull .face-strain { opacity: 1; }
        .mascot-svg.pull .brow-strain { opacity: 1; }
        .mascot-svg.pull .effort-marks { opacity: 1; }
        .mascot-svg.pull .torso-g { transform: rotate(42deg); }
        .mascot-svg.pull .bob-g { transform: translateY(10px); }
        .mascot-svg.pull .ual-g, .mascot-svg.pull .uar-g { transform: rotate(-72deg); }
        .mascot-svg.pull .lal-g, .mascot-svg.pull .lar-g { transform: rotate(-8deg); }
        .mascot-svg.pull .ul-g { animation: m-pull-ul 0.35s infinite ease-in-out; }
        .mascot-svg.pull .ur-g { animation: m-pull-ur 0.35s infinite ease-in-out; }
        .mascot-svg.pull .ll-g { animation: m-pull-ll 0.35s infinite ease-in-out; }
        .mascot-svg.pull .lr-g { animation: m-pull-lr 0.35s infinite ease-in-out; }

        @keyframes m-pull-ul { 0%,100%{transform:rotate(-32deg)} 50%{transform:rotate(-18deg)} }
        @keyframes m-pull-ur { 0%,100%{transform:rotate(38deg)}  50%{transform:rotate(22deg)} }
        @keyframes m-pull-ll { 0%,100%{transform:rotate(0deg)}   50%{transform:rotate(15deg)} }
        @keyframes m-pull-lr { 0%,100%{transform:rotate(55deg)}  50%{transform:rotate(35deg)} }

        /* ===== UNWRAP ===== */
        .mascot-svg.unwrap .face-idle { opacity: 0; }
        .mascot-svg.unwrap .face-happy { opacity: 1; }
        .mascot-svg.unwrap .torso-g { animation: m-settle 0.5s ease-out forwards; }
        .mascot-svg.unwrap .bob-g { transform: translateY(0); }
        .mascot-svg.unwrap .ul-g, .mascot-svg.unwrap .ur-g,
        .mascot-svg.unwrap .ll-g, .mascot-svg.unwrap .lr-g,
        .mascot-svg.unwrap .ual-g, .mascot-svg.unwrap .uar-g,
        .mascot-svg.unwrap .lal-g, .mascot-svg.unwrap .lar-g { transform: rotate(0); }

        @keyframes m-settle {
          0%  { transform: rotate(42deg); }
          40% { transform: rotate(-8deg); }
          70% { transform: rotate(4deg); }
          100%{ transform: rotate(0deg); }
        }

        /* ===== WAVING ===== */
        .mascot-svg.waving .face-idle { opacity: 0; }
        .mascot-svg.waving .face-happy { opacity: 1; }
        .mascot-svg.waving .uar-g { transform: rotate(-10deg); }
        .mascot-svg.waving .lar-g { transform: rotate(10deg); }
        .mascot-svg.waving .ual-g { transform: rotate(-130deg); animation: m-wave-arm 1s infinite ease-in-out; }
        .mascot-svg.waving .lal-g { transform: rotate(-30deg); }
        .mascot-svg.waving .bob-g { animation: m-breathe 2.8s infinite ease-in-out; }
        .mascot-svg.waving .eyes-g {
          animation: m-blink 4s infinite;
          transform-origin: 80px 42px;
        }

        @keyframes m-wave-arm {
          0%, 100% { transform: rotate(-130deg); }
          50% { transform: rotate(-100deg); }
        }
        @keyframes m-blink {
          0%,96%,100% { transform: scaleY(1); }
          98% { transform: scaleY(0.1); }
        }

        /* ===== SKILLS SUMMON ===== */
        .mascot-svg.skills-walk .face-idle,
        .mascot-svg.skills-sense .face-idle,
        .mascot-svg.skills-charge .face-idle,
        .mascot-svg.skills-strike .face-idle,
        .mascot-svg.skills-present .face-idle,
        .mascot-svg.skills-idle .face-idle { opacity: 0; }

        .mascot-svg.skills-walk .face-happy,
        .mascot-svg.skills-sense .face-surprise,
        .mascot-svg.skills-charge .face-strain,
        .mascot-svg.skills-strike .face-strain,
        .mascot-svg.skills-present .face-happy,
        .mascot-svg.skills-idle .face-happy { opacity: 1; }

        .mascot-svg.skills-walk .bob-g { animation: m-skills-walk-bob 0.68s infinite ease-in-out; }
        .mascot-svg.skills-walk .torso-g { transform: rotate(3deg); }
        .mascot-svg.skills-walk .ual-g { transform: rotate(28deg); animation: m-skills-arm-swing-a 0.68s infinite ease-in-out; }
        .mascot-svg.skills-walk .uar-g { transform: rotate(-28deg); animation: m-skills-arm-swing-b 0.68s infinite ease-in-out; }
        .mascot-svg.skills-walk .ul-g { animation: m-skills-leg-a 0.68s infinite ease-in-out; }
        .mascot-svg.skills-walk .ur-g { animation: m-skills-leg-b 0.68s infinite ease-in-out; }
        .mascot-svg.skills-walk .ll-g { animation: m-skills-shin-a 0.68s infinite ease-in-out; }
        .mascot-svg.skills-walk .lr-g { animation: m-skills-shin-b 0.68s infinite ease-in-out; }

        .mascot-svg.skills-sense .brow-surprise { opacity: 1; }
        .mascot-svg.skills-sense .bob-g { animation: m-breathe 2.4s infinite ease-in-out; }
        .mascot-svg.skills-sense .torso-g { transform: rotate(-5deg); }
        .mascot-svg.skills-sense .hat-head { transform: rotate(-12deg) translateY(-2px); }
        .mascot-svg.skills-sense .ual-g { transform: rotate(-18deg); }
        .mascot-svg.skills-sense .lal-g { transform: rotate(8deg); }
        .mascot-svg.skills-sense .uar-g { transform: rotate(18deg); }
        .mascot-svg.skills-sense .lar-g { transform: rotate(-8deg); }
        .mascot-svg.skills-sense .ul-g,
        .mascot-svg.skills-sense .ur-g { transform: rotate(72deg); }
        .mascot-svg.skills-sense .ll-g,
        .mascot-svg.skills-sense .lr-g { transform: rotate(-92deg); }

        .mascot-svg.skills-charge .brow-strain,
        .mascot-svg.skills-charge .effort-marks,
        .mascot-svg.skills-strike .brow-strain,
        .mascot-svg.skills-strike .effort-marks { opacity: 1; }
        .mascot-svg.skills-charge .bob-g { animation: m-summon-build 0.95s ease-in-out both; }
        .mascot-svg.skills-charge .torso-g { transform: rotate(-11deg); }
        .mascot-svg.skills-charge .ual-g { transform: rotate(-150deg); }
        .mascot-svg.skills-charge .lal-g { transform: rotate(-28deg); }
        .mascot-svg.skills-charge .uar-g { transform: rotate(16deg); }
        .mascot-svg.skills-charge .lar-g { transform: rotate(10deg); }
        .mascot-svg.skills-charge .ul-g,
        .mascot-svg.skills-charge .ur-g { transform: rotate(74deg); }
        .mascot-svg.skills-charge .ll-g,
        .mascot-svg.skills-charge .lr-g { transform: rotate(-96deg); }

        .mascot-svg.skills-strike .bob-g { animation: m-strike-brace 0.45s ease-out both; }
        .mascot-svg.skills-strike .torso-g { transform: rotate(-15deg); }
        .mascot-svg.skills-strike .ual-g { transform: rotate(-166deg); }
        .mascot-svg.skills-strike .lal-g { transform: rotate(-20deg); }
        .mascot-svg.skills-strike .uar-g { transform: rotate(34deg); }
        .mascot-svg.skills-strike .lar-g { transform: rotate(12deg); }
        .mascot-svg.skills-strike .ul-g,
        .mascot-svg.skills-strike .ur-g { transform: rotate(78deg); }
        .mascot-svg.skills-strike .ll-g,
        .mascot-svg.skills-strike .lr-g { transform: rotate(-102deg); }

        .mascot-svg.skills-present .bob-g { animation: m-breathe 2.6s infinite ease-in-out; }
        .mascot-svg.skills-present .torso-g { transform: rotate(5deg); }
        .mascot-svg.skills-present .ual-g { transform: rotate(-82deg); }
        .mascot-svg.skills-present .lal-g { transform: rotate(-18deg); }
        .mascot-svg.skills-present .uar-g { transform: rotate(10deg); }
        .mascot-svg.skills-present .lar-g { transform: rotate(8deg); }
        .mascot-svg.skills-present .ul-g,
        .mascot-svg.skills-present .ur-g { transform: rotate(70deg); }
        .mascot-svg.skills-present .ll-g,
        .mascot-svg.skills-present .lr-g { transform: rotate(-90deg); }

        .mascot-svg.skills-idle .bob-g { animation: m-breathe 3s infinite ease-in-out; }
        .mascot-svg.skills-idle .torso-g { transform: rotate(2deg); }
        .mascot-svg.skills-idle .ual-g,
        .mascot-svg.skills-idle .uar-g { transform: rotate(8deg); }
        .mascot-svg.skills-idle .ul-g,
        .mascot-svg.skills-idle .ur-g { transform: rotate(68deg); }
        .mascot-svg.skills-idle .ll-g,
        .mascot-svg.skills-idle .lr-g { transform: rotate(-88deg); }
        .mascot-svg.skills-idle .eyes-g {
          animation: m-blink 4s infinite;
          transform-origin: 80px 42px;
        }

        @keyframes m-skills-walk-bob {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-5px); }
        }
        @keyframes m-skills-arm-swing-a {
          0%, 100% { transform: rotate(28deg); }
          50% { transform: rotate(-24deg); }
        }
        @keyframes m-skills-arm-swing-b {
          0%, 100% { transform: rotate(-28deg); }
          50% { transform: rotate(24deg); }
        }
        @keyframes m-skills-leg-a {
          0%, 100% { transform: rotate(-22deg); }
          50% { transform: rotate(24deg); }
        }
        @keyframes m-skills-leg-b {
          0%, 100% { transform: rotate(24deg); }
          50% { transform: rotate(-22deg); }
        }
        @keyframes m-skills-shin-a {
          0%, 100% { transform: rotate(20deg); }
          50% { transform: rotate(-14deg); }
        }
        @keyframes m-skills-shin-b {
          0%, 100% { transform: rotate(-14deg); }
          50% { transform: rotate(20deg); }
        }
        @keyframes m-summon-build {
          0% { transform: translateY(0) scale(1); }
          65% { transform: translateY(-3px) scale(1.02); }
          100% { transform: translateY(0) scale(1); }
        }
        @keyframes m-strike-brace {
          0% { transform: translateY(-2px) scale(1.02); }
          35% { transform: translateY(4px) scaleY(0.96) scaleX(1.04); }
          100% { transform: translateY(0) scale(1); }
        }

        .summon-aura {
          position: absolute;
          left: 50%;
          bottom: 6px;
          width: 124px;
          height: 174px;
          border-radius: 999px;
          pointer-events: none;
          transform: translateX(-50%);
          background: radial-gradient(ellipse at center, rgba(96, 165, 250, 0.22), rgba(37, 99, 235, 0.08) 45%, transparent 72%);
          filter: blur(8px);
          opacity: 0;
          animation: m-aura-build 0.8s ease-out forwards;
        }
        .summon-aura.is-strong {
          animation: m-aura-pulse 0.45s ease-in-out infinite alternate;
        }
        .summon-spark {
          position: absolute;
          left: 50%;
          bottom: 130px;
          width: 4px;
          height: 16px;
          border-radius: 999px;
          pointer-events: none;
          background: #dbeafe;
          box-shadow: 0 0 12px rgba(96, 165, 250, 0.95);
          transform-origin: 50% 76px;
          animation: m-spark-orbit 0.72s linear infinite;
        }
        .summon-spark:nth-child(2) { animation-delay: -0.18s; transform-origin: 50% 64px; }
        .summon-spark:nth-child(3) { animation-delay: -0.36s; transform-origin: 50% 82px; }
        .summon-spark:nth-child(4) { animation-delay: -0.54s; transform-origin: 50% 58px; }
        @keyframes m-aura-build {
          from { opacity: 0; transform: translateX(-50%) scale(0.86); }
          to { opacity: 1; transform: translateX(-50%) scale(1); }
        }
        @keyframes m-aura-pulse {
          from { opacity: 0.55; transform: translateX(-50%) scale(0.96); }
          to { opacity: 1; transform: translateX(-50%) scale(1.08); }
        }
        @keyframes m-spark-orbit {
          from { transform: translateX(-50%) rotate(0deg) translateY(-28px) scaleY(0.65); opacity: 0.25; }
          40% { opacity: 1; }
          to { transform: translateX(-50%) rotate(360deg) translateY(-28px) scaleY(1); opacity: 0.25; }
        }

        /* ===== DUST & LEAF PARTICLES ===== */
        .dust-particle-v2 {
          position: absolute;
          width: 8px;
          height: 8px;
          border-radius: 50%;
          animation: m-dust-v2 cubic-bezier(0.25, 1, 0.5, 1) forwards;
          pointer-events: none;
          opacity: 0;
          will-change: transform, opacity;
        }
        @keyframes m-dust-v2 {
          0% {
            opacity: 0;
            transform: translate(0, 0) scale(0.2);
          }
          15% {
            opacity: 1;
            transform: translate(0, -5px) scale(var(--scale-start));
          }
          100% {
            opacity: 0;
            transform: translate(var(--dx), var(--dy)) scale(0.1);
          }
        }

        /* ===== ELLIPTICAL SHOCKWAVE ===== */
        .ground-shockwave {
          position: absolute;
          left: 50%;
          bottom: 0;
          width: 50px;
          height: 15px;
          border: 2px solid rgba(141, 211, 109, 0.8);
          border-radius: 50%;
          background: radial-gradient(circle, rgba(141, 211, 109, 0.25) 0%, transparent 70%);
          animation: m-shockwave 0.8s cubic-bezier(0.1, 0.8, 0.3, 1) forwards;
          pointer-events: none;
          will-change: transform, opacity;
        }
        @keyframes m-shockwave {
          0% {
            transform: translate(-50%, 0) scale(0.4);
            opacity: 1;
          }
          100% {
            transform: translate(-50%, 0) scale(4.5);
            opacity: 0;
          }
        }

        /* ===== SHAKE (for strain) ===== */
        .mascot-shake { animation: m-shake 0.06s infinite linear; }
        @keyframes m-shake {
          0%,100% { transform: translateX(0); }
          25%  { transform: translateX(-3px); }
          75%  { transform: translateX(3px); }
        }
      `}</style>

      {/* Dust and grass-leaf particle scatter on landing */}
      {dustParticles.length > 0 && (
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[120px] h-[40px] overflow-visible pointer-events-none">
          {dustParticles.map((p) => (
            <div
              key={p.id}
              className="dust-particle-v2"
              style={{
                left: p.left,
                bottom: p.bottom,
                backgroundColor: p.color,
                animationDelay: p.delay,
                animationDuration: p.duration,
                '--dx': p.dx,
                '--dy': p.dy,
                '--scale-start': p.scale,
              } as React.CSSProperties}
            />
          ))}
        </div>
      )}

      {/* Elliptical Ground Shockwave ripple */}
      {shockwaves.map((s) => (
        <div key={s.id} className="ground-shockwave" />
      ))}

      <style>{`
        @keyframes stickman-wave {
          0%, 100% { transform: rotate(0deg); }
          25% { transform: rotate(-20deg); }
          75% { transform: rotate(20deg); }
        }
        .animate-stickman-wave {
          animation: stickman-wave 1s ease-in-out infinite;
          transform-origin: 45px 70px;
        }
        @keyframes entity-glitch {
          0% { filter: drop-shadow(2px 0 0 red) drop-shadow(-2px 0 0 blue) drop-shadow(0 0 10px black); transform: translate(0); }
          5% { filter: drop-shadow(-2px 0 0 red) drop-shadow(2px 0 0 blue) drop-shadow(0 0 10px black); transform: translate(-3px, 2px); }
          10% { filter: drop-shadow(2px 0 0 red) drop-shadow(-2px 0 0 blue) drop-shadow(0 0 10px black); transform: translate(3px, -2px); }
          15% { filter: drop-shadow(0 0 15px black); transform: translate(0); }
          100% { filter: drop-shadow(0 0 15px black); transform: translate(0); }
        }
        .entity-glitch-fx {
          animation: entity-glitch 3s infinite;
          filter: drop-shadow(0 0 15px black);
        }
        /* Override all mascot colors to pure black for the shadow entity look */
        .mascot-svg line, .mascot-svg path:not(.face-idle):not(.face-happy):not(.face-surprise):not(.face-strain):not(.face-triumph), .mascot-svg circle:not([fill="#ff0000"]), .mascot-svg ellipse {
           stroke: #020202 !important;
        }
        .mascot-svg circle:not([fill="#ff0000"]), .mascot-svg ellipse, .mascot-svg path {
           fill: #020202 !important;
        }
        .mascot-svg .face-idle, .mascot-svg .face-happy, .mascot-svg .face-surprise, .mascot-svg .face-strain, .mascot-svg .face-triumph {
           stroke: transparent !important;
           fill: transparent !important;
        }
      `}</style>
      <div
        className="w-[90px] h-[160px] relative pointer-events-auto"
        style={{ 
          transform: isLeft ? 'scaleX(-1)' : 'scaleX(1)',
          transition: 'transform 0.3s ease',
        }}
      >
        <svg
          className={`mascot-svg ${poseClass} entity-glitch-fx`}
          viewBox="0 0 160 280"
          width="90"
          height="160"
          overflow="visible"
        >
          {/* Shadow */}
          <ellipse cx="80" cy="260" rx="35" ry="5" fill="#000" opacity={0.3} className="transition-opacity duration-1000" />

          {/* Bicycle — all coords matched to stickman at viewBox 0 0 160 280 */}
          {/* Stickman hips sit at y=150. Seat post connects to BB at ~y=210. Wheels at y=242. */}
          <g className="bicycle-g opacity-0 transition-opacity duration-300 pointer-events-none">

            {/* === REAR WHEEL === */}
            <g className="bike-wheel-back" style={{ transformOrigin: '48px 242px' }}>
              <circle cx="48" cy="242" r="28" fill="none" stroke="#475569" strokeWidth="4" />
              {/* Spokes */}
              <line x1="20" y1="242" x2="76" y2="242" stroke="#94a3b8" strokeWidth="1.5" />
              <line x1="48" y1="214" x2="48" y2="270" stroke="#94a3b8" strokeWidth="1.5" />
              <line x1="28" y1="222" x2="68" y2="262" stroke="#94a3b8" strokeWidth="1.5" />
              <line x1="68" y1="222" x2="28" y2="262" stroke="#94a3b8" strokeWidth="1.5" />
            </g>
            <circle cx="48" cy="242" r="4" fill="#1e293b" />

            {/* === FRONT WHEEL === */}
            <g className="bike-wheel-front" style={{ transformOrigin: '138px 242px' }}>
              <circle cx="138" cy="242" r="28" fill="none" stroke="#475569" strokeWidth="4" />
              <line x1="110" y1="242" x2="166" y2="242" stroke="#94a3b8" strokeWidth="1.5" />
              <line x1="138" y1="214" x2="138" y2="270" stroke="#94a3b8" strokeWidth="1.5" />
              <line x1="118" y1="222" x2="158" y2="262" stroke="#94a3b8" strokeWidth="1.5" />
              <line x1="158" y1="222" x2="118" y2="262" stroke="#94a3b8" strokeWidth="1.5" />
            </g>
            <circle cx="138" cy="242" r="4" fill="#1e293b" />

            {/* === FRAME === */}
            {/* Seat tube: seat to BB */}
            <line x1="80" y1="152" x2="80" y2="225" stroke="#3b82f6" strokeWidth="5" strokeLinecap="round" />
            {/* Chainstay: BB to rear axle */}
            <line x1="80" y1="225" x2="48" y2="242" stroke="#3b82f6" strokeWidth="5" strokeLinecap="round" />
            {/* Down tube: head tube top to BB */}
            <line x1="118" y1="155" x2="80" y2="225" stroke="#3b82f6" strokeWidth="5" strokeLinecap="round" />
            {/* Top tube: seat to head tube */}
            <line x1="80" y1="155" x2="118" y2="155" stroke="#3b82f6" strokeWidth="4" strokeLinecap="round" />
            {/* Fork: head tube to front axle */}
            <line x1="118" y1="155" x2="138" y2="242" stroke="#3b82f6" strokeWidth="5" strokeLinecap="round" />

            {/* === SEAT (saddle) === */}
            <line x1="68" y1="152" x2="95" y2="152" stroke="#0f172a" strokeWidth="7" strokeLinecap="round" />

            {/* === HANDLEBARS === */}
            <line x1="118" y1="155" x2="120" y2="125" stroke="#334155" strokeWidth="4" strokeLinecap="round" />
            <line x1="113" y1="125" x2="127" y2="125" stroke="#0f172a" strokeWidth="6" strokeLinecap="round" />

            {/* === CRANK & PEDALS (animated) === */}
            {/* The crank rotates around the BB at (80, 225) */}
            <g className="bike-crank" style={{ transformOrigin: '80px 225px' }}>
              <line x1="80" y1="205" x2="80" y2="245" stroke="#334155" strokeWidth="4" strokeLinecap="round" />
              {/* Pedal 1 (top) */}
              <line x1="72" y1="205" x2="88" y2="205" stroke="#0f172a" strokeWidth="5" strokeLinecap="round" />
              {/* Pedal 2 (bottom) */}
              <line x1="72" y1="245" x2="88" y2="245" stroke="#0f172a" strokeWidth="5" strokeLinecap="round" />
            </g>
            <circle cx="80" cy="225" r="5" fill="#1e293b" />

          </g>

          <g className="bob-g" style={{ transformOrigin: '80px 150px' }}>
            {/* Back leg */}
            <g className="ur-g" style={{ transformOrigin: '80px 150px' }}>
              <line x1="80" y1="150" x2="80" y2="200" stroke="#475569" strokeWidth="7" strokeLinecap="round" />
              <g className="lr-g" style={{ transformOrigin: '80px 200px' }}>
                <line x1="80" y1="200" x2="80" y2="248" stroke="#475569" strokeWidth="7" strokeLinecap="round" />
                <ellipse cx="80" cy="252" rx="10" ry="4.5" fill="#475569" />
              </g>
            </g>
            {/* Front leg */}
            <g className="ul-g" style={{ transformOrigin: '80px 150px' }}>
              <line x1="80" y1="150" x2="80" y2="200" stroke="#1e293b" strokeWidth="7" strokeLinecap="round" />
              <g className="ll-g" style={{ transformOrigin: '80px 200px' }}>
                <line x1="80" y1="200" x2="80" y2="248" stroke="#1e293b" strokeWidth="7" strokeLinecap="round" />
                <ellipse cx="80" cy="252" rx="10" ry="4.5" fill="#1e293b" />
              </g>
            </g>

            {/* Torso */}
            <g className="torso-g" style={{ transformOrigin: '80px 150px' }}>
              {/* Hat */}
              <g className="hat-head" style={{ transformOrigin: '80px 15px' }}>
                <g transform="translate(80, 26) rotate(-5)">
                  <ellipse cx="0" cy="0" rx="22" ry="4" fill="#0f172a" />
                  <path d="M -12 0 L -10 -16 Q 0 -19 10 -16 L 12 0 Z" fill="#0f172a" />
                  <path d="M -11 -4 L 11 -4 L 12 0 L -12 0 Z" fill="#3b82f6" />
                </g>
              </g>

              {/* Back arm */}
              <g className="uar-g" style={{ transformOrigin: '80px 85px' }}>
                <line x1="80" y1="85" x2="80" y2="118" stroke="#475569" strokeWidth="6" strokeLinecap="round" />
                <g className="lar-g" style={{ transformOrigin: '80px 118px' }}>
                  <line x1="80" y1="118" x2="80" y2="148" stroke="#475569" strokeWidth="6" strokeLinecap="round" />
                  <circle cx="80" cy="150" r="4" fill="#475569" />
                </g>
              </g>

              {/* Spine */}
              <line x1="80" y1="75" x2="80" y2="150" stroke="#1e293b" strokeWidth="9" strokeLinecap="round" />

              {/* Front arm */}
              <g className="ual-g" style={{ transformOrigin: '80px 85px' }}>
                <line x1="80" y1="85" x2="80" y2="118" stroke="#1e293b" strokeWidth="6" strokeLinecap="round" />
                <g className="lal-g" style={{ transformOrigin: '80px 118px' }}>
                  <line x1="80" y1="118" x2="80" y2="148" stroke="#1e293b" strokeWidth="6" strokeLinecap="round" />
                  <circle cx="80" cy="150" r="4" fill="#1e293b" />
                  {/* Thumbs-up */}
                  <line className="thumb-el opacity-0" x1="80" y1="148" x2="80" y2="138" stroke="#1e293b" strokeWidth="4" strokeLinecap="round" />
                </g>
              </g>

              {/* Head */}
              <circle cx="80" cy="48" r="23" fill="#0f172a" />

              <g className="eyes-g" style={{ filter: 'drop-shadow(0 0 8px #ff0000)' }}>
                <circle cx="73" cy="42" r="2.5" fill="#ff0000" />
                <circle cx="87" cy="42" r="2.5" fill="#ff0000" />
              </g>

              {/* Expressions */}
              <path className="face-idle" d="M 74 55 Q 80 60 86 55" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" />
              <path className="face-happy opacity-0" d="M 71 54 Q 80 65 89 54" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" />
              <ellipse className="face-surprise opacity-0" cx="80" cy="56" rx="4" ry="5" fill="none" stroke="white" strokeWidth="2" />
              <path className="face-strain opacity-0" d="M 73 56 L 76 53 L 79 56 L 82 53 L 85 56 L 88 53" fill="none" stroke="white" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
              <path className="face-triumph opacity-0" d="M 72 53 Q 80 68 88 53 Z" fill="white" />

              <g className="brow-surprise opacity-0">
                <path d="M 69 37 Q 73 33 77 37" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" />
                <path d="M 83 37 Q 87 33 91 37" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" />
              </g>
              <g className="brow-strain opacity-0">
                <line x1="68" y1="39" x2="76" y2="41" stroke="white" strokeWidth="2.5" strokeLinecap="round" />
                <line x1="92" y1="39" x2="84" y2="41" stroke="white" strokeWidth="2.5" strokeLinecap="round" />
              </g>
              <g className="effort-marks opacity-0">
                <line x1="64" y1="24" x2="58" y2="14" stroke="#1e293b" strokeWidth="3" strokeLinecap="round" />
                <line x1="96" y1="24" x2="102" y2="14" stroke="#1e293b" strokeWidth="3" strokeLinecap="round" />
              </g>
            </g>
          </g>
        </svg>
      </div>
    </div>
  );
}
