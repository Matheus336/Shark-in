type ScrollToTopHandler = () => void;

let scrollToTopHandler: ScrollToTopHandler | null = null;

export function registerFeedScrollToTop(handler: ScrollToTopHandler) {
  scrollToTopHandler = handler;
  return () => {
    if (scrollToTopHandler === handler) scrollToTopHandler = null;
  };
}

export function scrollFeedToTop() {
  scrollToTopHandler?.();
}
