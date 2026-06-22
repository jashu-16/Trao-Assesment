import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { AuthProvider } from '@/context/AuthContext';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Trao AI Travel Planner | Plan Your Perfect Trip',
  description:
    'AI-powered travel planner that generates day-by-day itineraries, budget estimates, hotel suggestions, and personalized packing lists for your next adventure.',
  keywords: 'travel planner, AI travel, itinerary generator, trip planning, budget travel',
  openGraph: {
    title: 'Trao AI Travel Planner',
    description: 'Generate complete travel itineraries with AI in seconds.',
    type: 'website',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="bg-slate-950 text-slate-100 antialiased min-h-screen">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
