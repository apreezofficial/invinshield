import type { Metadata } from 'next';
import './globals.css';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

export const metadata: Metadata = {
  title: 'InvinShield | Invisible Bot Blocker & Zero-Friction CAPTCHA Alternative',
  description:
    'No physical challenges, no puzzles, no 14% checkout drop-offs. InvinShield blocks bots invisibly with passive behavioral entropy and an ultra-fast PHP core engine.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen flex flex-col bg-[#06090e] text-slate-100 antialiased selection:bg-emerald-500 selection:text-black">
        <Navbar />
        <main className="flex-1 tech-grid">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
