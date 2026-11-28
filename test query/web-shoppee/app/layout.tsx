import './globals.css';
import Providers from './providers';
import { Suspense } from 'react';

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="vi">
      <body>
        <Suspense fallback={<p>Đang tải…</p>}>
          <Providers>{children}</Providers>
        </Suspense>
      </body>
    </html>
  );
}
