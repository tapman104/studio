
import Link from "next/link";
import { getSiteConfig } from "@/lib/firebase/firestore.server";
import { SiteConfig } from "@/lib/site-config";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Card, CardContent } from "@/components/ui/card";
import { Smartphone } from "lucide-react";

export const dynamic = 'force-dynamic';

export default async function LegalPage() {
  const config: SiteConfig = await getSiteConfig();

  return (
    <div className="min-h-screen bg-background text-foreground">
        <header className="py-4 border-b">
            <div className="container mx-auto flex justify-between items-center">
                <Link href="/" className="flex items-center gap-2 font-semibold font-headline text-xl">
                    <Smartphone className="h-6 w-6 text-primary" />
                    <span className="">{config.general.siteTitle}</span>
                </Link>
            </div>
        </header>
        <div className="container mx-auto py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-4xl mx-auto">
                <div className="text-center mb-12">
                    <h1 className="text-4xl font-headline font-bold tracking-tight sm:text-5xl">Legal Documents</h1>
                    <p className="mt-4 text-lg text-muted-foreground">
                        Our policies on privacy, terms of service, and refunds.
                    </p>
                </div>
                <Card>
                    <CardContent className="p-6">
                        <Accordion type="single" collapsible className="w-full">
                            <AccordionItem value="item-1">
                                <AccordionTrigger className="text-xl font-semibold">Privacy Policy</AccordionTrigger>
                                <AccordionContent className="prose max-w-none text-muted-foreground pt-4">
                                    <p className="whitespace-pre-line">{config.legal.privacyPolicy}</p>
                                </AccordionContent>
                            </AccordionItem>
                            <AccordionItem value="item-2">
                                <AccordionTrigger className="text-xl font-semibold">Terms & Conditions</AccordionTrigger>
                                <AccordionContent className="prose max-w-none text-muted-foreground pt-4">
                                    <p className="whitespace-pre-line">{config.legal.termsAndConditions}</p>
                                </AccordionContent>
                            </AccordionItem>
                            <AccordionItem value="item-3">
                                <AccordionTrigger className="text-xl font-semibold">Refund Policy</AccordionTrigger>
                                <AccordionContent className="prose max-w-none text-muted-foreground pt-4">
                                    <p className="whitespace-pre-line">{config.legal.refundPolicy}</p>
                                </AccordionContent>
                            </AccordionItem>
                        </Accordion>
                    </CardContent>
                </Card>
             </div>
        </div>
    </div>
  );
}
