import { useContext } from 'react';
import {
  WorkspaceIntroContext,
  type WorkspaceIntroContextValue,
} from '../contexts/workspaceIntroContextObject';

export function useWorkspaceIntro(): WorkspaceIntroContextValue {
  const ctx = useContext(WorkspaceIntroContext);
  if (!ctx) {
    throw new Error('useWorkspaceIntro must be used inside WorkspaceIntroProvider');
  }
  return ctx;
}
