import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { useScrollAnimation } from '@/hooks/use-scroll-animation';
import { Github, ExternalLink, Users, MessageCircle, ShieldCheck, Brain, Database, Activity, Trophy, ArrowRight, FileText } from 'lucide-react';

interface FeaturedProject {
  id: string;
  title: string;
  headline: string;
  description: string;
  technologies: string[];
  liveDemo: string;
  github: string;
  image: string;
  badges: { icon: React.ElementType; text: string }[];
  polaroidRotation: string;
  docRotation: string;
  isEven: boolean;
}

const FEATURED_PROJECTS: FeaturedProject[] = [
  {
    id: '1',
    title: 'CampusSphere',
    headline: 'Student Marketplace & Community',
    description: 'A full-stack campus platform featuring a peer-to-peer marketplace for textbooks and course materials, alongside a Discord-style real-time group chat system via WebSockets for seamless student collaboration.',
    technologies: ['FastAPI', 'Node.js', 'React', 'WebSockets', 'MongoDB', 'PostgreSQL'],
    liveDemo: 'https://www.campussphere.co.in/',
    github: 'https://github.com/vivzz2216',
    image: '/campussphere_mockup.png', 
    badges: [
      { icon: Users, text: '20+ Beta Students' },
      { icon: MessageCircle, text: 'Real-time Chat' },
    ],
    polaroidRotation: "-4deg",
    docRotation: "2deg",
    isEven: true,
  },
  {
    id: '2',
    title: 'ETHOS Framework',
    headline: 'AI Ethics & Social Evaluation',
    description: 'An architectural LLM evaluation framework assessing 10 ethical dimensions aligned with the NIST AI Risk Management Framework. Features end-to-end automated pipelines for hallucination detection, truthfulness, and structured reporting.',
    technologies: ['Python', 'NLP', 'Machine Learning', 'LLMs', 'Scikit-learn'],
    liveDemo: 'https://github.com/vivzz2216',
    github: 'https://github.com/vivzz2216',
    image: '/ethos_mockup.png', 
    badges: [
      { icon: ShieldCheck, text: 'NIST Aligned' },
      { icon: Brain, text: 'Hallucination Detection' },
    ],
    polaroidRotation: "3deg",
    docRotation: "-2deg",
    isEven: false,
  },
  {
    id: '3',
    title: 'Drona AI',
    headline: 'Sports Career Analytics',
    description: 'Machine learning analytics platform predicting football player market values with 82% accuracy on 500+ records. Includes a fast API backend and side-by-side player ranking comparison dashboard.',
    technologies: ['Python', 'FastAPI', 'Pandas', 'NumPy', 'Scikit-learn'],
    liveDemo: 'https://github.com/vivzz2216',
    github: 'https://github.com/vivzz2216',
    image: '/drona_mockup.png', 
    badges: [
      { icon: Activity, text: '82% Model Accuracy' },
      { icon: Trophy, text: 'Predictive Analytics' },
    ],
    polaroidRotation: "-2deg",
    docRotation: "1.5deg",
    isEven: true,
  }
];

// --- 2D SIDE-VIEW STAIRCASE STICKMAN ---

const StaircaseStickman = ({ direction = 'left' }: { direction?: 'left' | 'right' }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const isRight = direction === 'right';
  
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"]
  });

  const stickmanX = useTransform(scrollYProgress, [0, 1], isRight ? [-54, 54] : [54, -54]);
  const stickmanY = useTransform(scrollYProgress, [0, 1], [-54, 54]);

  return (
    <div ref={containerRef} className={`staircase-open ${isRight ? 'staircase-open--right' : 'staircase-open--left'} relative w-full max-w-[420px] h-[380px] overflow-visible opacity-95 mx-auto pointer-events-none`}>
      
      <style>{`
        .staircase-open {
          --face-direction: -1;
          --danger-offset: 54px;
        }

        .staircase-open--right {
          --face-direction: 1;
          --danger-offset: -54px;
        }

        .stairs-2d {
          --step: 42px;
          position: absolute;
          inset: -64px -140px -32px -42px;
          overflow: hidden;
          background:
            radial-gradient(circle at 44% 38%, rgba(220,38,38,0.14), transparent 28%);
          perspective: 700px;
          -webkit-mask-image: linear-gradient(90deg, transparent 0%, #000 12%, #000 86%, transparent 100%);
          mask-image: linear-gradient(90deg, transparent 0%, #000 12%, #000 86%, transparent 100%);
        }

        .stairs-2d::before {
          content: "";
          position: absolute;
          inset: 0;
          background:
            repeating-linear-gradient(
              0deg,
              rgba(255,255,255,0.035) 0 1px,
              transparent 1px 5px
            );
          opacity: 0.35;
          mix-blend-mode: screen;
          pointer-events: none;
          z-index: 4;
        }

        .staircase-open--right .stairs-2d {
          transform: scaleX(-1);
        }

        .stairs-2d span {
          position: absolute;
          top: calc(44px + (var(--i) * var(--step)));
          left: calc(344px - (var(--i) * var(--step)));
          width: 520px;
          height: var(--step);
          border-top: 3px solid rgba(244,239,227,0.24);
          border-left: 3px solid rgba(244,239,227,0.18);
          background:
            linear-gradient(90deg, rgba(244,239,227,0.065), rgba(255,255,255,0.012) 34%, transparent 72%),
            linear-gradient(180deg, rgba(255,255,255,0.03), rgba(0,0,0,0.1));
          box-shadow:
            -11px 11px 0 rgba(0,0,0,0.22),
            inset 0 1px 0 rgba(255,255,255,0.055);
          animation: stairsMove2D 1.05s linear infinite;
          will-change: transform;
        }
        
        .stairs-2d span::before {
          content: "";
          position: absolute;
          left: -3px;
          top: 0;
          width: 3px;
          height: var(--step);
          background: linear-gradient(180deg, rgba(255,255,255,0.22), rgba(90,80,72,0.04));
          box-shadow: 0 0 16px rgba(220,38,38,0.08);
        }

        .stairs-2d span::after {
          content: "";
          position: absolute;
          left: 0;
          top: -3px;
          width: 100%;
          height: 3px;
          background: linear-gradient(90deg, rgba(255,255,255,0.2), rgba(120,110,96,0.08), transparent 72%);
        }

        .stairs-2d span:nth-child(5n) {
          border-color: rgba(220,38,38,0.42);
          background:
            linear-gradient(90deg, rgba(220,38,38,0.14), rgba(60,12,12,0.06) 34%, transparent 75%),
            linear-gradient(180deg, rgba(255,255,255,0.03), rgba(0,0,0,0.14));
          box-shadow:
            -11px 11px 0 rgba(0,0,0,0.28),
            0 0 18px rgba(220,38,38,0.12);
        }

        @keyframes stairsMove2D {
          from { transform: translate3d(0, 0, 0); }
          to { transform: translate3d(var(--step), calc(var(--step) * -1), 0); }
        }

        .stairs-stickman-svg {
          width: 128px;
          height: 128px;
          overflow: visible;
          filter:
            drop-shadow(0 0 2px rgba(255,255,255,0.7))
            drop-shadow(0 0 14px rgba(220,38,38,0.75));
          transform: scaleX(var(--face-direction)) rotate(-7deg);
        }
        .stairs-stickman-svg line, .stairs-stickman-svg path, .stairs-stickman-svg circle {
          stroke: #f4efe3;
          stroke-width: 4.2;
          fill: none;
          stroke-linecap: round;
          stroke-linejoin: round;
          transform-box: view-box;
        }
        .stairs-stickman-svg .head {
          transform-origin: 50px 35px;
          animation: s-head-tilt 0.86s infinite cubic-bezier(.45,0,.2,1);
        }
        .stairs-stickman-svg .head circle.head-outline {
          fill: #f4efe3;
          stroke: rgba(10,10,10,0.65);
          stroke-width: 1.8;
        }
        .stairs-stickman-svg .head-outline {
          filter: drop-shadow(0 1px 0 rgba(0,0,0,0.5));
        }
        .stairs-stickman-svg .face {
          stroke: rgba(12,12,12,0.68);
          stroke-width: 1.2;
          fill: none;
          opacity: 0.62;
        }
        .stairs-stickman-svg .head .eye {
          fill: rgba(12,12,12,0.76);
          stroke: none;
          opacity: 0.8;
        }
        .stairs-stickman-svg .runner-step-shadow {
          fill: rgba(0,0,0,0.46);
          stroke: none;
          transform-origin: 50px 101px;
          animation: runner-shadow 0.86s infinite cubic-bezier(.45,0,.2,1);
        }
        .stairs-stickman-svg .neck {
          stroke-width: 3.8;
          opacity: 0.95;
        }

        .stairs-stickman-svg .head,
        .stairs-stickman-svg .torso,
        .stairs-stickman-svg .arm-l,
        .stairs-stickman-svg .arm-r,
        .stairs-stickman-svg .forearm-l,
        .stairs-stickman-svg .forearm-r,
        .stairs-stickman-svg .leg-l,
        .stairs-stickman-svg .leg-r,
        .stairs-stickman-svg .calf-l,
        .stairs-stickman-svg .calf-r {
          transform-box: view-box;
        }
        .stairs-stickman-svg .torso {
          animation: s-run-torso 0.86s infinite cubic-bezier(.45,0,.2,1);
          transform-origin: 50px 66px;
        }
        .stairs-stickman-svg .spine {
          stroke-width: 4.8;
        }
        .stairs-stickman-svg .bob { animation: s-run-bob 0.86s infinite cubic-bezier(.45,0,.2,1); }
        .stairs-stickman-svg .arm-l { animation: s-run-arm-l 0.86s infinite cubic-bezier(.45,0,.2,1); transform-origin: 50px 43px; }
        .stairs-stickman-svg .arm-r { animation: s-run-arm-r 0.86s infinite cubic-bezier(.45,0,.2,1); transform-origin: 50px 43px; }
        .stairs-stickman-svg .forearm-l { animation: s-run-forearm-l 0.86s infinite cubic-bezier(.45,0,.2,1); transform-origin: 40px 57px; }
        .stairs-stickman-svg .forearm-r { animation: s-run-forearm-r 0.86s infinite cubic-bezier(.45,0,.2,1); transform-origin: 60px 57px; }
        .stairs-stickman-svg .leg-l { animation: s-run-leg-l 0.86s infinite cubic-bezier(.45,0,.2,1); transform-origin: 50px 66px; }
        .stairs-stickman-svg .leg-r { animation: s-run-leg-r 0.86s infinite cubic-bezier(.45,0,.2,1); transform-origin: 50px 66px; }
        .stairs-stickman-svg .calf-l { animation: s-run-calf-l 0.86s infinite cubic-bezier(.45,0,.2,1); transform-origin: 37px 82px; }
        .stairs-stickman-svg .calf-r { animation: s-run-calf-r 0.86s infinite cubic-bezier(.45,0,.2,1); transform-origin: 63px 84px; }

        @keyframes s-run-bob {
          0%, 100% { transform: translate3d(0, 1px, 0); }
          20% { transform: translate3d(0, 3px, 0); }
          45% { transform: translate3d(-1px, -2px, 0); }
          70% { transform: translate3d(0, 2px, 0); }
        }
        @keyframes s-head-tilt {
          0%, 100% { transform: translate(0, 0) rotate(-2deg); }
          20% { transform: translate(0, 1px) rotate(-4deg); }
          45% { transform: translate(0, -1px) rotate(1deg); }
          70% { transform: translate(0, 0) rotate(-2deg); }
        }
        @keyframes s-run-torso {
          0%, 100% { transform: rotate(13deg) translateY(0); }
          20% { transform: rotate(15deg) translateY(1px); }
          45% { transform: rotate(9deg) translateY(-1px); }
          70% { transform: rotate(12deg) translateY(0); }
        }
        @keyframes s-run-arm-l {
          0%, 100% { transform: rotate(-28deg); }
          20% { transform: rotate(-34deg); }
          45% { transform: rotate(24deg); }
          70% { transform: rotate(32deg); }
        }
        @keyframes s-run-arm-r {
          0%, 100% { transform: rotate(26deg); }
          20% { transform: rotate(34deg); }
          45% { transform: rotate(-26deg); }
          70% { transform: rotate(-34deg); }
        }
        @keyframes s-run-forearm-l {
          0%, 100% { transform: rotate(-6deg); }
          20% { transform: rotate(2deg); }
          45% { transform: rotate(16deg); }
          70% { transform: rotate(8deg); }
        }
        @keyframes s-run-forearm-r {
          0%, 100% { transform: rotate(14deg); }
          20% { transform: rotate(8deg); }
          45% { transform: rotate(-6deg); }
          70% { transform: rotate(0deg); }
        }
        @keyframes s-run-leg-l {
          0%, 100% { transform: rotate(-24deg); }
          20% { transform: rotate(-34deg); }
          45% { transform: rotate(22deg); }
          70% { transform: rotate(30deg); }
        }
        @keyframes s-run-leg-r {
          0%, 100% { transform: rotate(24deg); }
          20% { transform: rotate(30deg); }
          45% { transform: rotate(-24deg); }
          70% { transform: rotate(-34deg); }
        }
        @keyframes s-run-calf-l {
          0%, 100% { transform: rotate(4deg); }
          20% { transform: rotate(26deg); }
          45% { transform: rotate(34deg); }
          70% { transform: rotate(2deg); }
        }
        @keyframes s-run-calf-r {
          0%, 100% { transform: rotate(34deg); }
          20% { transform: rotate(4deg); }
          45% { transform: rotate(6deg); }
          70% { transform: rotate(28deg); }
        }
        @keyframes runner-shadow {
          0%, 100% { transform: scaleX(1.05); opacity: 0.5; }
          20% { transform: scaleX(1.16); opacity: 0.58; }
          45% { transform: scaleX(0.88); opacity: 0.32; }
          70% { transform: scaleX(1); opacity: 0.44; }
        }

        .danger-figure {
          width: 188px;
          height: 188px;
          overflow: visible;
          opacity: 0.7;
          filter:
            blur(0.25px)
            drop-shadow(0 0 8px rgba(146,20,20,0.62))
            drop-shadow(0 0 28px rgba(0,0,0,1));
          transform: scaleX(var(--face-direction)) rotate(-14deg);
        }
        .danger-figure path,
        .danger-figure line {
          stroke: rgba(5,4,3,0.98);
          stroke-width: 5.8;
          fill: none;
          stroke-linecap: round;
          stroke-linejoin: round;
          transform-box: view-box;
        }
        .danger-figure .danger-body {
          fill: rgba(7,6,4,0.94);
          stroke: rgba(7,6,4,0.94);
          filter: drop-shadow(0 0 10px rgba(0,0,0,0.85));
        }
        .danger-figure .danger-head {
          fill: rgba(8,7,5,0.98);
          stroke: rgba(8,7,5,0.98);
        }
        .danger-figure .danger-spike,
        .danger-figure .danger-tendril {
          stroke: rgba(9,7,5,0.88);
          stroke-width: 3.2;
          opacity: 0.85;
        }
        .danger-figure .danger-rib {
          stroke: rgba(169,150,112,0.16);
          stroke-width: 1.8;
          opacity: 0.8;
        }
        .danger-figure .danger-eye {
          fill: #ef4444;
          stroke: none;
          animation: danger-eye-flicker 1.65s infinite steps(1, end);
          filter: drop-shadow(0 0 5px rgba(239,68,68,1));
        }
        .danger-figure .danger-shadow {
          fill: rgba(0,0,0,0.58);
          stroke: none;
          transform-origin: 54px 128px;
          animation: danger-shadow 0.78s infinite cubic-bezier(.33,0,.2,1);
        }
        .danger-figure .danger-claw {
          stroke: rgba(239,68,68,0.84);
          stroke-width: 2.8;
          opacity: 0.86;
        }
        .danger-figure .danger-jaw {
          stroke: rgba(239,68,68,0.66);
          stroke-width: 2.1;
          opacity: 0.72;
        }
        .danger-figure .danger-neck {
          stroke-width: 7.2;
        }
        .danger-figure .danger-shoulder {
          animation: danger-shoulder 0.78s infinite cubic-bezier(.33,0,.2,1);
          transform-origin: 50px 54px;
        }
        .danger-figure .danger-bob {
          transform-origin: 50px 70px;
          animation: danger-run-bob 0.78s infinite cubic-bezier(.33,0,.2,1);
        }
        .danger-figure .danger-arm-a { animation: danger-arm-a 0.78s infinite cubic-bezier(.33,0,.2,1); transform-origin: 37px 60px; }
        .danger-figure .danger-arm-b { animation: danger-arm-b 0.78s infinite cubic-bezier(.33,0,.2,1); transform-origin: 64px 61px; }
        .danger-figure .danger-forearm-a { animation: danger-forearm-a 0.78s infinite cubic-bezier(.33,0,.2,1); transform-origin: 18px 82px; }
        .danger-figure .danger-forearm-b { animation: danger-forearm-b 0.78s infinite cubic-bezier(.33,0,.2,1); transform-origin: 81px 79px; }
        .danger-figure .danger-leg-a,
        .danger-figure .danger-leg-b,
        .danger-figure .danger-shin-a,
        .danger-figure .danger-shin-b {
          transform-box: view-box;
        }
        .danger-figure .danger-leg-a { animation: danger-leg-a 0.78s infinite cubic-bezier(.33,0,.2,1); transform-origin: 43px 96px; }
        .danger-figure .danger-leg-b { animation: danger-leg-b 0.78s infinite cubic-bezier(.33,0,.2,1); transform-origin: 64px 95px; }
        .danger-figure .danger-shin-a { animation: danger-shin-a 0.78s infinite cubic-bezier(.33,0,.2,1); transform-origin: 31px 112px; }
        .danger-figure .danger-shin-b { animation: danger-shin-b 0.78s infinite cubic-bezier(.33,0,.2,1); transform-origin: 78px 111px; }
        @keyframes danger-run-bob {
          0%, 100% { transform: translate3d(0, 8px, 0) rotate(1deg) scaleY(0.98); }
          22% { transform: translate3d(-2px, 10px, 0) rotate(-3deg) scaleY(0.94); }
          48% { transform: translate3d(3px, -5px, 0) rotate(5deg) scaleY(1.06); }
          74% { transform: translate3d(0, 2px, 0) rotate(-1deg) scaleY(1.01); }
        }
        @keyframes danger-shoulder {
          0%, 100% { transform: rotate(11deg) translateY(0); }
          22% { transform: rotate(17deg) translateY(2px); }
          48% { transform: rotate(-7deg) translateY(-3px); }
          74% { transform: rotate(4deg) translateY(0); }
        }
        @keyframes danger-arm-a {
          0%, 100% { transform: rotate(-82deg); }
          22% { transform: rotate(-96deg); }
          48% { transform: rotate(18deg); }
          74% { transform: rotate(42deg); }
        }
        @keyframes danger-arm-b {
          0%, 100% { transform: rotate(36deg); }
          22% { transform: rotate(54deg); }
          48% { transform: rotate(-84deg); }
          74% { transform: rotate(-100deg); }
        }
        @keyframes danger-forearm-a {
          0%, 100% { transform: rotate(20deg); }
          22% { transform: rotate(54deg); }
          48% { transform: rotate(86deg); }
          74% { transform: rotate(22deg); }
        }
        @keyframes danger-forearm-b {
          0%, 100% { transform: rotate(80deg); }
          22% { transform: rotate(18deg); }
          48% { transform: rotate(8deg); }
          74% { transform: rotate(62deg); }
        }
        @keyframes danger-leg-a {
          0%, 100% { transform: rotate(18deg); }
          22% { transform: rotate(28deg); }
          48% { transform: rotate(-24deg); }
          74% { transform: rotate(-32deg); }
        }
        @keyframes danger-leg-b {
          0%, 100% { transform: rotate(-22deg); }
          22% { transform: rotate(-34deg); }
          48% { transform: rotate(22deg); }
          74% { transform: rotate(30deg); }
        }
        @keyframes danger-shin-a {
          0%, 100% { transform: rotate(24deg); }
          22% { transform: rotate(48deg); }
          48% { transform: rotate(8deg); }
          74% { transform: rotate(54deg); }
        }
        @keyframes danger-shin-b {
          0%, 100% { transform: rotate(48deg); }
          22% { transform: rotate(8deg); }
          48% { transform: rotate(24deg); }
          74% { transform: rotate(10deg); }
        }
        @keyframes danger-eye-flicker {
          0%, 13%, 16%, 54%, 58%, 100% { opacity: 1; }
          14%, 55% { opacity: 0.18; }
        }
        @keyframes danger-shadow {
          0%, 100% { transform: scaleX(1.14); opacity: 0.52; }
          22% { transform: scaleX(1.38); opacity: 0.66; }
          48% { transform: scaleX(0.82); opacity: 0.28; }
          74% { transform: scaleX(1.02); opacity: 0.44; }
        }
      `}</style>
      
      <div className="stairs-2d">
        {Array.from({ length: 30 }).map((_, idx) => {
          const i = idx - 7;
          return <span key={i} style={{ '--i': i } as React.CSSProperties} />;
        })}
      </div>

      <motion.div 
        className="absolute top-1/2 left-1/2 z-[8]"
        style={{ x: stickmanX, y: stickmanY, marginLeft: isRight ? '-238px' : '48px', marginTop: '-142px' }}
      >
        <svg viewBox="0 0 110 136" className="danger-figure" aria-hidden="true">
          <ellipse className="danger-shadow" cx="54" cy="128" rx="31" ry="7" />
          <g className="danger-bob">
            <path className="danger-tendril" d="M 43 21 C 33 8 26 12 29 26" />
            <path className="danger-tendril" d="M 52 19 C 55 5 67 6 64 24" />
            <path className="danger-tendril" d="M 59 24 C 73 15 80 24 67 34" />
            <path className="danger-head" d="M 39 25 C 29 31 28 46 36 55 C 44 65 60 62 68 51 C 76 39 70 26 57 22 C 50 20 44 21 39 25 Z" />
            <path className="danger-neck" d="M 50 54 L 48 66" />
            <g className="danger-shoulder">
              <path className="danger-body" d="M 34 62 C 24 74 29 91 43 99 C 56 107 72 99 75 83 C 78 67 63 58 49 59 C 43 59 38 60 34 62 Z" />
              <path className="danger-rib" d="M 43 70 C 51 76 59 76 68 70" />
              <path className="danger-rib" d="M 39 80 C 50 86 61 85 72 78" />
              <path className="danger-rib" d="M 40 90 C 50 94 60 93 69 88" />
            </g>
            <circle className="danger-eye" cx="45" cy="41" r="2.8" />
            <circle className="danger-eye" cx="59" cy="39" r="2.8" />
            <path className="danger-jaw" d="M 43 51 Q 52 58 63 48" />
            <g className="danger-arm-a">
              <path d="M 36 68 L 18 84" />
              <g className="danger-forearm-a">
                <path d="M 18 84 L 9 112" />
                <path className="danger-claw" d="M 9 112 L 2 112 M 9 112 L 5 121 M 9 112 L 16 119" />
              </g>
            </g>
            <g className="danger-arm-b">
              <path d="M 68 67 L 86 80" />
              <g className="danger-forearm-b">
                <path d="M 86 80 L 100 106" />
                <path className="danger-claw" d="M 100 106 L 107 103 M 100 106 L 106 114 M 100 106 L 94 115" />
              </g>
            </g>
            <g className="danger-leg-a">
              <path d="M 43 96 L 31 112" />
              <g className="danger-shin-a">
                <path d="M 31 112 L 18 130" />
                <path d="M 18 130 L 31 128" />
              </g>
            </g>
            <g className="danger-leg-b">
              <path d="M 64 95 L 78 111" />
              <g className="danger-shin-b">
                <path d="M 78 111 L 94 128" />
                <path d="M 94 128 L 81 129" />
              </g>
            </g>
          </g>
        </svg>
      </motion.div>

      <motion.div 
        className="absolute top-1/2 left-1/2 -ml-[62px] -mt-[96px] z-10"
        style={{ x: stickmanX, y: stickmanY }}
      >
        <svg viewBox="0 0 100 100" className="stairs-stickman-svg">
          <ellipse className="runner-step-shadow" cx="51" cy="101" rx="24" ry="5" />
          <g className="bob">
            <g className="torso">
              <g className="head">
                {/* Bigger Head */}
                <circle className="head-outline" cx="50" cy="25" r="10.5" />
                {/* Wide Scared Eyes */}
                <ellipse className="eye" cx="45" cy="22.5" rx="2" ry="2.8" />
                <ellipse className="eye" cx="55" cy="22.5" rx="2" ry="2.8" />
                {/* Tiny shocked pupils */}
                <circle fill="#f4efe3" cx="45" cy="22.5" r="0.7" />
                <circle fill="#f4efe3" cx="55" cy="22.5" r="0.7" />
                {/* Scared open screaming mouth */}
                <ellipse fill="rgba(12,12,12,0.8)" cx="50" cy="30" rx="3" ry="4.5" />
              </g>
              <path className="neck" d="M 50 35 L 50 40" />
              <path className="spine" d="M 50 40 L 50 66" />
              <g className="arm-r">
                <path d="M 50 43 L 60 57" />
                <g className="forearm-r">
                  <path d="M 60 57 L 71 68" />
                </g>
              </g>
              <g className="leg-r">
                <path d="M 50 66 L 63 84" className="thigh-r" />
                <g className="calf-r">
                  <path d="M 63 84 L 78 99" />
                </g>
              </g>
              <g className="leg-l">
                <path d="M 50 66 L 37 82" className="thigh-l" />
                <g className="calf-l">
                  <path d="M 37 82 L 26 101" />
                </g>
              </g>
              <g className="arm-l">
                <path d="M 50 43 L 40 57" />
                <g className="forearm-l">
                  <path d="M 40 57 L 28 67" />
                </g>
              </g>
            </g>
          </g>
        </svg>
      </motion.div>

      <div className="absolute inset-x-4 bottom-0 h-24 bg-gradient-to-t from-black/45 to-transparent blur-sm pointer-events-none z-20" />
    </div>
  );
};

// Helper component for Masking Tape
const MaskingTape = ({ className }: { className?: string }) => (
  <div className={`absolute bg-[#e8e6d9]/80 backdrop-blur-[2px] shadow-sm border-t border-white/40 border-b border-black/5 pointer-events-none ${className}`} style={{ mixBlendMode: 'luminosity' }} />
);

export default function ProjectsSection() {
  const { ref, isVisible } = useScrollAnimation({ threshold: 0.05 });
  const containerRef = useRef<HTMLDivElement>(null);

  return (
    <section ref={ref} id="projects" className="py-32 relative overflow-hidden min-h-screen">
      
      {/* 
        NO BACKGROUND IMAGE OR COLOR HERE! 
        We are keeping this completely transparent so the global eerie background 
        and the high-precision flashlight from portfolio.tsx shine through beautifully! 
      */}

      <div className="w-full px-6 md:px-12 lg:px-24 relative z-10" ref={containerRef}>
        
        {/* Creative Header */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={isVisible ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7 }}
          className="text-center mb-32 relative flex flex-col items-center"
        >
          {/* Warning tape effect behind the title */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120vw] h-12 bg-yellow-500/80 backdrop-blur-sm rotate-[-2deg] flex items-center justify-center overflow-hidden border-y-2 border-black pointer-events-none shadow-[0_0_40px_rgba(0,0,0,0.5)] z-0 mix-blend-hard-light">
             <div className="text-black font-black font-mono tracking-[0.4em] text-2xl whitespace-nowrap flex gap-8 opacity-80">
               <span>POLICE LINE DO NOT CROSS</span>
               <span>///</span>
               <span>RESTRICTED EVIDENCE</span>
               <span>///</span>
               <span>POLICE LINE DO NOT CROSS</span>
               <span>///</span>
               <span>RESTRICTED EVIDENCE</span>
             </div>
          </div>
          
          <div className="relative z-10 bg-[#fdfbf2] px-12 py-6 shadow-[0_20px_50px_rgba(0,0,0,0.6)] inline-block transform rotate-1 rounded-sm border border-neutral-300">
            <MaskingTape className="-top-3 left-1/2 -translate-x-1/2 w-32 h-8 rotate-[-3deg]" />
            <h2 className="font-heading font-black text-5xl sm:text-6xl text-neutral-900 tracking-tighter flex flex-col items-center leading-none mix-blend-multiply">
              <span className="text-xs font-mono text-red-700 tracking-[0.4em] mb-2 font-bold uppercase border-b border-red-700/30 pb-1">Confidential Archives</span>
              <span>EVIDENCE <span className="text-red-700 font-vcr tracking-widest">BOARD</span></span>
            </h2>
          </div>
        </motion.div>

        {/* The Evidence Board Layout */}
        <div className="relative flex flex-col gap-32 md:gap-40 w-full mt-16">
          
          {/* SVG Red String Connecting the projects */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full pointer-events-none z-0 hidden md:block">
            <svg width="100%" height="100%" preserveAspectRatio="none">
               <path d="M 20% 0 C 5% 15%, 95% 30%, 20% 50% C 5% 70%, 95% 85%, 20% 100%" fill="none" stroke="#dc2626" strokeWidth="2" strokeDasharray="5,5" className="opacity-70" />
               <path d="M 20% 0 C 95% 20%, 2% 40%, 20% 50% C 98% 60%, 5% 80%, 20% 100%" fill="none" stroke="#991b1b" strokeWidth="1" className="opacity-40" />
            </svg>
          </div>

          {FEATURED_PROJECTS.map((project, index) => (
            <motion.div 
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.6, delay: 0.1 }}
              key={project.id}
              className={`flex flex-col ${
                project.isEven 
                  ? 'lg:flex-row lg:justify-between' 
                  : 'lg:flex-row-reverse lg:justify-between'
              } items-center lg:items-center w-full relative z-10`}
            >
              
              {/* Project Content Cluster */}
              <div className={`flex flex-col lg:flex-row items-center lg:items-start gap-8 lg:gap-16 relative z-10`}>
                {/* Polaroids Component */}
                <motion.div 
                  whileHover={{ scale: 1.05, rotate: "0deg", zIndex: 50 }}
                  className="bg-[#f0f0f0] p-4 pb-16 shadow-[0_25px_50px_rgba(0,0,0,0.8)] border border-neutral-300 relative w-full max-w-[320px] shrink-0 cursor-crosshair group transition-shadow duration-500 hover:shadow-[0_40px_80px_rgba(0,0,0,1)]"
                  style={{ rotate: project.polaroidRotation }}
                >
                  <MaskingTape className="-top-4 left-1/2 -translate-x-1/2 w-24 h-8 rotate-[-4deg]" />
                  
                  <div className="w-full aspect-[4/5] bg-black border-2 border-[#111] overflow-hidden relative shadow-inner">
                     <div className="absolute inset-0 bg-red-900/20 mix-blend-overlay z-10 group-hover:bg-transparent transition-colors duration-500" />
                     <img 
                       src={project.image} 
                       alt={project.title}
                       className="w-full h-full object-cover grayscale-[0.8] contrast-125 brightness-75 group-hover:grayscale-[0.2] group-hover:brightness-100 transition-all duration-700 ease-out" 
                     />
                     {/* Scanning glare on hover */}
                     <div className="absolute inset-0 bg-gradient-to-t from-transparent via-white to-transparent opacity-0 group-hover:opacity-20 -translate-y-full group-hover:translate-y-full transition-all duration-[1.5s] ease-in-out pointer-events-none z-20 mix-blend-soft-light" />
                  </div>
                  
                  <div className="absolute bottom-4 left-0 w-full text-center font-mono text-neutral-800 text-xl font-bold tracking-tight opacity-80 uppercase rotate-[-1deg]">
                    {project.title}
                  </div>
                </motion.div>

                {/* Classified Document / Sticky Note Component */}
                <motion.div 
                  whileHover={{ scale: 1.02, rotate: "0deg", zIndex: 50 }}
                  className="bg-[#fdfbf2] p-8 lg:p-10 shadow-[0_20px_40px_rgba(0,0,0,0.6)] border border-neutral-300 relative w-full max-w-xl group transition-shadow duration-500 hover:shadow-[0_30px_60px_rgba(0,0,0,0.8)]"
                  style={{ rotate: project.docRotation }}
                >
                  <MaskingTape className="-top-3 -left-3 w-16 h-8 rotate-[45deg]" />
                  <MaskingTape className="-bottom-3 -right-3 w-16 h-8 rotate-[45deg]" />
                  
                  {/* Red Classified Stamp */}
                  <div className="absolute top-6 right-6 border-[4px] border-red-700/80 text-red-700/80 font-black tracking-widest text-2xl md:text-3xl px-4 py-1 rotate-[-12deg] mix-blend-multiply opacity-70 pointer-events-none group-hover:opacity-90 transition-opacity">
                    RESTRICTED
                  </div>

                  <div className="flex items-center gap-2 mb-4 text-neutral-500 font-mono text-xs font-bold uppercase tracking-widest border-b border-neutral-300 pb-2">
                    <FileText className="w-4 h-4" />
                    Attachment: 0{project.id}
                  </div>

                  <h3 className="font-heading text-3xl md:text-4xl font-black text-neutral-900 mb-4 leading-tight pr-24">
                    {project.headline}
                  </h3>
                  
                  <p className="font-mono text-neutral-700 text-sm md:text-base mb-8 leading-relaxed font-medium">
                    {project.description}
                  </p>
                  
                  <div className="flex flex-wrap gap-2 mb-10">
                     {project.technologies.map((tech) => (
                       <span key={tech} className="text-xs px-2.5 py-1 bg-neutral-200/80 text-neutral-800 font-mono border border-neutral-300 font-semibold shadow-sm">
                         {tech}
                       </span>
                     ))}
                  </div>

                  {/* Action Footer */}
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 pt-6 border-t border-neutral-300 border-dashed">
                     <div className="flex flex-col gap-2">
                       {project.badges.map((badge, bIndex) => {
                         const Icon = badge.icon;
                         return (
                           <div key={bIndex} className="flex items-center text-neutral-600 font-mono text-xs font-bold">
                             <Icon className="w-4 h-4 text-red-700 mr-2" />
                             {badge.text}
                           </div>
                         );
                       })}
                     </div>
                     
                     <div className="flex items-center gap-3 w-full sm:w-auto">
                       <a href={project.github} target="_blank" rel="noopener noreferrer" className="p-3 border-2 border-neutral-800 text-neutral-800 hover:text-white hover:bg-neutral-800 transition-colors font-bold shadow-[2px_2px_0px_rgba(0,0,0,1)] hover:shadow-none hover:translate-y-[2px] hover:translate-x-[2px]">
                         <Github className="w-5 h-5" />
                       </a>
                       <a href={project.liveDemo} target="_blank" rel="noopener noreferrer" className="flex-1 sm:flex-none flex items-center justify-center gap-2 bg-red-700 hover:bg-red-800 text-white font-bold font-mono py-3 px-6 text-sm transition-all shadow-[3px_3px_0px_rgba(0,0,0,1)] hover:shadow-none hover:translate-y-[3px] hover:translate-x-[3px]">
                         DECRYPT <ExternalLink className="w-4 h-4" />
                       </a>
                     </div>
                  </div>

                </motion.div>
              </div>

              {/* Empty Space Filler (Staircase) */}
              <div className="hidden lg:flex flex-1 items-center justify-center">
                <StaircaseStickman direction={index === 1 ? 'right' : 'left'} />
              </div>

            </motion.div>
          ))}
        </div>

        {/* View All CTA */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="text-center mt-32"
        >
          <a
            href="https://github.com/vivekpillai"
            target="_blank"
            rel="noopener noreferrer"
            className="group relative inline-flex items-center justify-center bg-[#fdfbf2] shadow-[0_10px_20px_rgba(0,0,0,0.4)] border border-neutral-300 text-neutral-900 font-bold font-mono transition-all text-sm py-4 px-10 rounded-sm overflow-hidden"
          >
            <div className="absolute inset-0 bg-red-700 translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-out z-0" />
            <div className="relative z-10 flex items-center group-hover:text-white transition-colors duration-300">
              <Github className="w-5 h-5 mr-3" />
              ACCESS ALL VAULT LOGS
              <ArrowRight className="w-4 h-4 ml-3" />
            </div>
            <MaskingTape className="-top-2 left-1/2 -translate-x-1/2 w-16 h-6 rotate-[-2deg]" />
          </a>
        </motion.div>

      </div>
    </section>
  );
}
