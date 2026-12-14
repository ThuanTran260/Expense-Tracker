import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { isAppWorkspacePath, normalizePath } from '../lib/motion';
import {
  WorkspaceIntroContext,
  type IntroPhase,
  type IntroReason,
} from './workspaceIntroContextObject';

const INTRO_SEEN_KEY = 'chi_tieu_workspace_intro_seen';
const MIN_INTRO_MS = 650;
const MAX_INTRO_MS = 1400;
const REVEAL_DURATION_MS = 440;

function safeSessionGet(key: string): string | null {
  try {
    return window.sessionStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeSessionSet(key: string, value: string): void {
  try {
    window.sessionStorage.setItem(key, value);
  } catch {
    // Ignore storage access errors in restricted privacy modes
  }
}

export function WorkspaceIntroProvider({ children }: { children: ReactNode }) {
  const { isAuthenticated, isLoading: isAuthLoading } = useAuth();
  const location = useLocation();

  const [phase, setPhase] = useState<IntroPhase>('idle');
  const [reason, setReason] = useState<IntroReason>(null);
  const [workspaceReady, setWorkspaceReady] = useState(false);
  const [revealTick, setRevealTick] = useState(0);

  const phaseRef = useRef<IntroPhase>('idle');
  const startedAtRef = useRef<number>(0);
  const revealStartedAtRef = useRef<number>(0);
  const hasBootstrappedRef = useRef(false);

  const beginReveal = useCallback(() => {
    if (phaseRef.current !== 'active') return;
    phaseRef.current = 'revealing';
    revealStartedAtRef.current = Date.now();
    setPhase('revealing');
    setRevealTick((prev) => prev + 1);
  }, []);

  const triggerAuthIntro = useCallback(() => {
    safeSessionSet(INTRO_SEEN_KEY, '1');
    hasBootstrappedRef.current = true;
    startedAtRef.current = Date.now();
    phaseRef.current = 'active';
    setWorkspaceReady(false);
    setReason('auth');
    setPhase('active');
  }, []);

  const markWorkspaceReady = useCallback((ready: boolean) => {
    if (!ready || phaseRef.current !== 'active') return;
    setWorkspaceReady(true);
  }, []);

  const skipIntro = useCallback(() => {
    if (phaseRef.current === 'idle') return;
    safeSessionSet(INTRO_SEEN_KEY, '1');
    phaseRef.current = 'idle';
    setPhase('idle');
    setReason(null);
    setRevealTick((prev) => prev + 1);
  }, []);

  // Cold bootstrap intro: runs once per new browser tab when an existing session restores on a workspace route (or /)
  useLayoutEffect(() => {
    if (isAuthLoading) return;

    let cancelled = false;

    if (!isAuthenticated) {
      if (phaseRef.current !== 'idle') {
        queueMicrotask(() => {
          if (cancelled || phaseRef.current === 'idle') return;
          phaseRef.current = 'idle';
          setPhase('idle');
          setReason(null);
          setWorkspaceReady(false);
        });
      }
      return () => {
        cancelled = true;
      };
    }

    if (hasBootstrappedRef.current) return;

    const currentPath = normalizePath(location.pathname);
    const isWorkspaceEntry = currentPath === '/' || isAppWorkspacePath(currentPath);
    if (!isWorkspaceEntry || safeSessionGet(INTRO_SEEN_KEY)) {
      queueMicrotask(() => {
        if (!cancelled) {
          hasBootstrappedRef.current = true;
        }
      });
      return () => {
        cancelled = true;
      };
    }

    queueMicrotask(() => {
      if (cancelled || hasBootstrappedRef.current || phaseRef.current !== 'idle') return;
      hasBootstrappedRef.current = true;
      safeSessionSet(INTRO_SEEN_KEY, '1');
      startedAtRef.current = Date.now();
      phaseRef.current = 'active';
      setWorkspaceReady(false);
      setReason('session');
      setPhase('active');
    });

    return () => {
      cancelled = true;
    };
  }, [isAuthLoading, isAuthenticated, location.pathname]);

  // Coordinate active -> revealing with MIN_INTRO_MS cadence and MAX_INTRO_MS safety ceiling (StrictMode safe)
  useEffect(() => {
    if (phase !== 'active') return;

    const elapsed = Date.now() - startedAtRef.current;
    const maxRemaining = Math.max(0, MAX_INTRO_MS - elapsed);
    const maxTimer = window.setTimeout(beginReveal, maxRemaining);

    let minTimer: number | undefined;
    if (workspaceReady) {
      const minRemaining = Math.max(0, MIN_INTRO_MS - elapsed);
      minTimer = window.setTimeout(beginReveal, minRemaining);
    }

    return () => {
      window.clearTimeout(maxTimer);
      if (minTimer !== undefined) {
        window.clearTimeout(minTimer);
      }
    };
  }, [phase, workspaceReady, beginReveal]);

  // Finish revealing -> idle after arch clip-path reveal completes (StrictMode safe)
  useEffect(() => {
    if (phase !== 'revealing') return;

    const elapsed = Date.now() - revealStartedAtRef.current;
    const remaining = Math.max(0, REVEAL_DURATION_MS - elapsed);
    const doneTimer = window.setTimeout(() => {
      phaseRef.current = 'idle';
      setPhase('idle');
      setReason(null);
    }, remaining);

    return () => {
      window.clearTimeout(doneTimer);
    };
  }, [phase]);

  const value = useMemo(
    () => ({
      isIntroVisible: phase !== 'idle',
      phase,
      reason,
      workspaceReady,
      revealTick,
      triggerAuthIntro,
      markWorkspaceReady,
      skipIntro,
    }),
    [phase, reason, workspaceReady, revealTick, triggerAuthIntro, markWorkspaceReady, skipIntro]
  );

  return (
    <WorkspaceIntroContext.Provider value={value}>
      {children}
    </WorkspaceIntroContext.Provider>
  );
}
