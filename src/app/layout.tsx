import type { Metadata } from 'next';
import { Instrument_Sans, Spline_Sans_Mono, STIX_Two_Text } from 'next/font/google';
import './globals.css';

const stixTwoText = STIX_Two_Text({
  variable: '--font-stix-two',
  subsets: ['latin'],
  weight: ['500', '600', '700'],
});

const instrumentSans = Instrument_Sans({
  variable: '--font-instrument-sans',
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
});

const splineSansMono = Spline_Sans_Mono({
  variable: '--font-spline-sans-mono',
  subsets: ['latin'],
  weight: ['400', '500'],
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'),
  title: 'EcoSort AI - Pilah Sampah Lebih Tepat',
  description:
    'Aplikasi web klasifikasi sampah otomatis berbasis AI dengan panduan pemilahan, peta drop point daur ulang, dan papan peringkat.',
  openGraph: {
    title: 'EcoSort AI',
    description: 'Klasifikasi sampah otomatis, panduan pembuangan, dan peta drop point daur ulang.',
    type: 'website',
    locale: 'id_ID',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="id"
      className={`${stixTwoText.variable} ${instrumentSans.variable} ${splineSansMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-surface text-on-surface font-sans selection:bg-secondary-container selection:text-on-secondary-container">
        {children}
      </body>
    </html>
  );
}
