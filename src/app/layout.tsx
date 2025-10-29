import type { Metadata } from 'next';
import { Inter, Roboto } from 'next/font/google';
import { Toaster } from '@/components/ui/toaster';
import './globals.css';
import FirebaseErrorListener from '@/components/FirebaseErrorListener';

const fontHeadline = Inter({
  subsets: ['latin'],
  variable: '--font-headline',
});

const fontBody = Roboto({
  subsets: ['latin'],
  variable: '--font-body',
  weight: ['400', '700'],
});


export const metadata: Metadata = {
  title: 'MobileFix - Fast Phone Repair',
  description: 'Your reliable mobile phone repair service.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${fontBody.variable} ${fontHeadline.variable} font-body antialiased`}>
        {children}
        <Toaster />
        <FirebaseErrorListener />
      </body>
    </html>
  );
}
