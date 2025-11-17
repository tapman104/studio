
import type { Metadata } from 'next';
import { Montserrat, PT_Sans } from 'next/font/google';
import { Toaster } from '@/components/ui/toaster';
import './globals.css';
import FirebaseErrorListener from '@/components/FirebaseErrorListener';
import { ThemeProvider } from '@/components/ThemeProvider';

const fontHeadline = Montserrat({
  subsets: ['latin'],
  variable: '--font-headline',
  weight: '700',
});

const fontBody = PT_Sans({
  subsets: ['latin'],
  variable: '--font-body',
  weight: ['400', '700'],
});

export const metadata: Metadata = {
  title: 'GalaxyUnlock - Professional Device Services',
  description: 'Your reliable mobile phone repair service.',
  viewport: 'width=device-width, initial-scale=1',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${fontBody.variable} ${fontHeadline.variable} font-sans antialiased`}>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          {children}
          <Toaster />
          <FirebaseErrorListener />
        </ThemeProvider>
      </body>
    </html>
  );
}
