import React, { createContext, useContext, useState, ReactNode } from 'react';

export type StickmanPhase =
  | 'idle'
  | 'flailing'
  | 'falling'
  | 'landing'
  | 'walk'
  | 'reach'
  | 'strain'
  | 'pull'
  | 'unwrap'
  | 'waving'
  | 'triumph';

interface StickmanContextType {
  phase: StickmanPhase;
  setPhase: (phase: StickmanPhase) => void;
  hoverTarget: 'projects' | 'contact' | null;
  setHoverTarget: (target: 'projects' | 'contact' | null) => void;
  scrollProgress: number; // 0 to 1, how far between hero and about
  setScrollProgress: (v: number) => void;
  isShaking: boolean;
  setIsShaking: (v: boolean) => void;
}

const StickmanContext = createContext<StickmanContextType | undefined>(undefined);

export function StickmanProvider({ children }: { children: ReactNode }) {
  const [phase, setPhase] = useState<StickmanPhase>('idle');
  const [hoverTarget, setHoverTarget] = useState<'projects' | 'contact' | null>(null);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [isShaking, setIsShaking] = useState(false);

  return (
    <StickmanContext.Provider
      value={{
        phase,
        setPhase,
        hoverTarget,
        setHoverTarget,
        scrollProgress,
        setScrollProgress,
        isShaking,
        setIsShaking,
      }}
    >
      {children}
    </StickmanContext.Provider>
  );
}

export function useStickman() {
  const context = useContext(StickmanContext);
  if (context === undefined) {
    throw new Error('useStickman must be used within a StickmanProvider');
  }
  return context;
}
