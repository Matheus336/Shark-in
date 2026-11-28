import { createContext, useContext, type ReactNode } from 'react';

import { useFeedState } from './hooks/use-feed';

type FeedState = ReturnType<typeof useFeedState>;

const FeedContext = createContext<FeedState | null>(null);

export function FeedProvider({ children, value }: { children: ReactNode; value: FeedState }) {
  return <FeedContext.Provider value={value}>{children}</FeedContext.Provider>;
}

export function FeedStateProvider({ children }: { children: ReactNode }) {
  const value = useFeedState();
  return <FeedProvider value={value}>{children}</FeedProvider>;
}

export function useFeed() {
  const context = useContext(FeedContext);
  if (!context) throw new Error('useFeed precisa ser usado dentro de FeedProvider.');
  return context;
}
