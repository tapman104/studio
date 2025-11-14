import { getSiteConfig } from '@/lib/firebase/firestore.server';
import { SiteConfig } from '@/lib/site-config';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Smartphone } from 'lucide-react';
import Link from 'next/link';

export const dynamic = 'force-dynamic';

export default async function LegalPage() {
  const config: SiteConfig = await getSiteConfig();

  return (
    <div className="min-h-screen bg-brand-light-gray">
       <header className="bg-brand-dark-blue text-white p-4 shadow-md">
         <div className="container mx-auto flex justify-between items-center">
            <Link href="/" className="text-2xl font-serif font-bold flex items-center gap-2">
                <Smartphone />
                <span className="hidden sm:inline">{config.general.siteTitle}</span>
            </Link>
            <Link href="/" className="text-sm hover:underline">
                &larr; Back to Home
            </Link>
        </div>
       </header>
        <main className="container mx-auto py-12 px-4">
            <h1 className="text-4xl font-bold text-center mb-8 font-headline text-brand-dark-blue">Legal Information</h1>
            <Card className="max-w-4xl mx-auto">
                <CardHeader>
                    <CardTitle className="font-headline">Our Policies</CardTitle>
                </CardHeader>
                <CardContent>
                    <Accordion type="single" collapsible className="w-full">
                        <AccordionItem value="privacy-policy" id="privacy">
                            <AccordionTrigger className="text-lg font-semibold">Privacy Policy</AccordionTrigger>
                            <AccordionContent className="prose max-w-none text-muted-foreground p-4">
                                <p>{config.legal.privacyPolicy}</p>
                            </AccordionContent>
                        </AccordionItem>
                        <AccordionItem value="terms-conditions" id="terms">
                            <AccordionTrigger className="text-lg font-semibold">Terms & Conditions</AccordionTrigger>
                            <AccordionContent className="prose max-w-none text-muted-foreground p-4">
                                <p>{config.legal.termsAndConditions}</p>
                            </AccordionContent>
                        </AccordionItem>
                        <AccordionItem value="refund-policy" id="refund">
                            <AccordionTrigger className="text-lg font-semibold">Refund Policy</AccordionTrigger>
                            <AccordionContent className="prose max-w-none text-muted-foreground p-4">
                                <p>{config.legal.refundPolicy}</p>
                            </AccordionContent>
                        </AccordionItem>
                    </Accordion>
                </CardContent>
            </Card>
        </main>
    </div>
  );
}
