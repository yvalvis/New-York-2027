import './globals.css';
import type { Metadata } from 'next';
import { Inter, JetBrains_Mono } from 'next/font/google';

const inter = Inter({
  subsets: ['latin', 'greek'],
  variable: '--font-sans',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin', 'greek'],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'New York Family Trip 2027 • 22–29 Μαΐου',
  description:
    'Ιδιωτικό οικογενειακό ταξιδιωτικό portal για τη Νέα Υόρκη (22–29 Μαΐου 2027). Εισιτήρια, πρόγραμμα, μετακινήσεις και ιδέες.',
  viewport: {
    width: 'device-width',
    initialScale: 1,
    viewportFit: 'cover',
  },
  themeColor: '#070b14',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'NYC 2027',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="el" className={`${inter.variable} ${jetbrainsMono.variable}`}>
      <body className="min-h-screen bg-[#f6f4ef] font-sans text-slate-900 antialiased selection:bg-amber-200/70 selection:text-slate-950">
        {children}
      </body>
    </html>
  );
}
