import { createContext } from 'react';

export type IntroPhase = 'idle' | 'active' | 'revealing';
export type IntroReason = 'auth' | 'session' | null;

export interface WorkspaceIntroContextValue {
  isIntroVisible: boolean;
  phase: IntroPhase;
  reason: IntroReason;
  workspaceReady: boolean;
  revealTick: number;
  triggerAuthIntro: () => void;
  markWorkspaceReady: (ready: boolean) => void;
  skipIntro: () => void;
}

export const WorkspaceIntroContext = createContext<WorkspaceIntroContextValue | null>(null);
