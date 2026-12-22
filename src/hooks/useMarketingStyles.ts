import { useEffect, useState } from 'react';

const stylesheets = [
  '/traveland/css/animate.css',
  '/traveland/css/nice-select.css',
  '/traveland/css/LineIcons.2.0.css',
  '/traveland/css/bootstrap.4.5.2.min.css',
  '/traveland/css/default.css',
  '/traveland/css/style.css',
];

export function useMarketingStyles() {
  const [stylesReady, setStylesReady] = useState(false);

  useEffect(() => {
    let remaining = stylesheets.length;
    let mounted = true;
    const links: HTMLLinkElement[] = [];

    const handleStylesheetReady = () => {
      remaining -= 1;
      if (mounted && remaining === 0) setStylesReady(true);
    };

    stylesheets.forEach((href) => {
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = href;
      link.onload = handleStylesheetReady;
      link.onerror = () => {
        console.error(`Failed to load marketing stylesheet: ${href}`);
        handleStylesheetReady();
      };
      document.head.appendChild(link);
      links.push(link);
    });

    return () => {
      mounted = false;
      links.forEach((link) => link.remove());
    };
  }, []);

  return stylesReady;
}
