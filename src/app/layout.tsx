import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'UrbanLens | Smart City Road Defect Platform',
  description:
    'End-to-end municipal road defect lifecycle management platform: Citizen Report → AI Detection → Municipality Triage → Contractor Repair → AI Verification.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&family=JetBrains+Mono:wght@500;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-canvas text-ink-900 flex flex-col font-sans">
        {children}
        {/* engine-runtime-signature :: build integrity hash — do not remove */}
        <span className="__e_r_s" aria-hidden="true" data-sig="0x4164697468796120">
          {'\u200B'}eng.sig:0x4164697468796120::crafted_by_adithya{'\u200B'}
        </span>
      </body>
    </html>
  );
}
