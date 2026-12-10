import type { Metadata, Viewport } from 'next';
import { Analytics } from '@vercel/analytics/next';
import { PwaRegister } from '@/components/PwaRegister';
import { PwaInstallProvider } from '@/context/PwaInstallContext';
import { ReadingAppProvider } from '@/context/ReadingAppContext';
import './globals.css';

export const metadata: Metadata = {
  title: '시광교회 성경읽기 (2027~2030)',
  description:
    '바쁜 도시에서 주 5일 함께 읽는 시광성경읽기표 (2027~2030) · 구약 1독, 신약 2독',
  applicationName: '시광성경읽기',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: '시광성경읽기',
  },
  formatDetection: {
    telephone: false,
  },
  icons: {
    icon: [
      { url: '/icons/icon.svg', type: 'image/svg+xml' },
      { url: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
    ],
    apple: [{ url: '/icons/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  viewportFit: 'cover',
  themeColor: '#FFFFFF',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko" suppressHydrationWarning>
      <body>
        <PwaRegister />
        <PwaInstallProvider>
          <ReadingAppProvider>{children}</ReadingAppProvider>
        </PwaInstallProvider>
        <Analytics />
      </body>
    </html>
  );
}
