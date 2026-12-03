import { createContext, useContext } from 'react';
import type { Paper } from '@/lib/pastPapers';

export type ViewerFile = 'qp' | 'ms' | 'insert' | 'er';
export type OpenPaper = (paper: Paper, kind: ViewerFile) => void;

export const ViewerContext = createContext<OpenPaper | null>(null);

/** Opens a paper file in the in-page viewer; null outside a PaperViewerProvider (links then open a new tab). */
export const useOpenPaper = () => useContext(ViewerContext);
