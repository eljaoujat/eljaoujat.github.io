/**
 * Custom GA4 events (the Google tag itself is loaded in Base.astro).
 * Everything is guarded: if gtag is blocked (ad blocker) nothing happens.
 *
 *  - contact_click : mailto / LinkedIn / GitHub links      (param: contact_method)
 *  - topic_click   : links to /topics/<slug>/              (param: topic)
 *  - article_read  : >= 75 % of the article scrolled AND >= 30 s on the page, once per page
 */
type Gtag = (command: 'event', name: string, params?: Record<string, unknown>) => void;
const gtag = (): Gtag | undefined => (window as unknown as { gtag?: Gtag }).gtag;
const send = (name: string, params: Record<string, unknown> = {}) => gtag()?.('event', name, params);

const READ_SCROLL_RATIO = 0.75;
const READ_MIN_SECONDS = 30;

function contactMethod(href: string): string | null {
  if (href.startsWith('mailto:')) return 'email';
  if (href.includes('linkedin.com/in/')) return 'linkedin';
  if (href.includes('github.com/eljaoujat') || href.includes('github.com/eljoujat')) return 'github';
  return null;
}

document.addEventListener('click', (event) => {
  const link = (event.target as Element | null)?.closest('a');
  const href = link?.getAttribute('href');
  if (!link || !href) return;

  const method = contactMethod(href);
  if (method) send('contact_click', { contact_method: method });

  const topic = /^\/topics\/([^/]+)\/?$/.exec(href)?.[1];
  if (topic) send('topic_click', { topic });
});

function trackArticleRead() {
  const article = document.querySelector<HTMLElement>('body[data-content-group="article"] .ye-article-body');
  if (!article) return;

  let visibleSeconds = 0;
  let scrolledEnough = false;
  let sent = false;

  const maybeSend = () => {
    if (sent || !scrolledEnough || visibleSeconds < READ_MIN_SECONDS) return;
    sent = true;
    send('article_read');
    window.clearInterval(timer);
  };
  const timer = window.setInterval(() => {
    if (document.visibilityState === 'visible') visibleSeconds += 1;
    maybeSend();
  }, 1000);

  const onScroll = () => {
    const rect = article.getBoundingClientRect();
    const readPx = Math.min(window.innerHeight - rect.top, rect.height);
    if (rect.height > 0 && readPx / rect.height >= READ_SCROLL_RATIO) {
      scrolledEnough = true;
      window.removeEventListener('scroll', onScroll);
      maybeSend();
    }
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

trackArticleRead();
