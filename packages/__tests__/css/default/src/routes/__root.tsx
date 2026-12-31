import { HeadContent, Scripts, createRootRoute } from '@tanstack/react-router';
/// <reference types="vite/client" />

import appCss from '../styles.css?url';

export const Route = createRootRoute({
  head: () => ({
    meta: [{ charSet: 'utf-8' }, { title: 'Tailwind luminance' }],
    links: [{ rel: 'stylesheet', href: appCss }],
  }),
  shellComponent: ({ children }) => (
    <html lang='en'>
      <head>
        <HeadContent />
      </head>
      <body>
        <main className='p-4'>{children}</main>
        <Scripts />
      </body>
    </html>
  ),
});
