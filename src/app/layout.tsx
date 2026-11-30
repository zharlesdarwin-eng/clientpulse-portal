import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'ClientPulse Portal | Hirschfeld Digital',
  description:
    'B2B Klantenportaal & Project-Intake voor Hirschfeld Digital partners en opdrachtgevers',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="nl" className="h-full">
      <body className="h-full antialiased bg-slate-50 text-slate-900 selection:bg-blue-100 selection:text-blue-900">
        {children}
      </body>
    </html>
  );
}
