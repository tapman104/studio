
'use client';

import React from 'react';
import { SiteConfig } from "@/lib/site-config";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Card, CardContent } from "@/components/ui/card";
import Link from "next/link";
import { Smartphone, LogIn, LayoutDashboard, User, Shield } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';


function Footer({ config }: { config: SiteConfig }) {
  return (
    <footer id="footer-section" className="footer">
      <div className="container mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-8">
          <div className="lg:col-span-1">
              <h4 className="text-2xl font-serif font-bold text-white mb-4">
                {config.general.siteTitle.split(" ")[0]}
              </h4>
              <p className="max-w-md text-sm text-gray-400">{config.footer.description}</p>
            </div>
            <div dangerouslySetInnerHTML={{ __html: config.footer.socialsColumn }} />
            <div dangerouslySetInnerHTML={{ __html: config.footer.aboutColumn }} />
            <div>
              <div dangerouslySetInnerHTML={{ __html: config.footer.contactColumn }} />
              <ul className="space-y-2 text-sm">
                <li>
                  <a
                    href={`mailto:${config.contact.email}`}
                    className="text-gray-400 hover:text-white transition-colors"
                  >
                    {config.contact.email}
                  </a>
                </li>
                <li>
                  <span className="text-gray-400">{config.contact.phone}</span>
                </li>
                <li>
                  <span className="text-gray-400">{config.contact.address}</span>
                </li>
              </ul>
            </div>
            <div dangerouslySetInnerHTML={{ __html: config.footer.legalColumn }} />
        </div>
        <div className="border-t border-gray-700 pt-6 text-center text-sm text-gray-500">
            <p>
              &copy; {new Date().getFullYear()} {config.general.siteTitle}. All Rights Reserved.
            </p>
          </div>
      </div>
    </footer>
  );
}

export default function LegalPageClient({ config }: { config: SiteConfig }) {
    const { user, loading } = useAuth();
    
    const getInitials = (name: string) => {
      return name.split(' ').map(n => n[0]).join('').toUpperCase();
    };

  return (
    <div className="bg-background text-foreground min-h-screen">
       <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container h-14 flex items-center">
          <Link href="/" className="flex items-center gap-2 font-bold font-headline text-lg">
            <Smartphone className="h-6 w-6 text-primary" />
            <span>{config.general.siteTitle}</span>
          </Link>
           <nav className="ml-auto hidden md:flex items-center gap-6 text-sm font-medium">
            <Link className="transition-colors hover:text-primary" href="/">Home</Link>
            <Link className="transition-colors hover:text-primary" href="/#about">About Us</Link>
            <Link className="transition-colors hover:text-primary" href="/#contact">Contact</Link>
          </nav>
           <div className="ml-4 flex items-center">
              {!loading && (
                user ? (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="secondary" size="icon" className="rounded-full">
                        <Avatar>
                          <AvatarImage src={user?.photoURL || undefined} />
                          <AvatarFallback>{user?.displayName ? getInitials(user.displayName) : 'U'}</AvatarFallback>
                        </Avatar>
                        <span className="sr-only">Toggle user menu</span>
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuLabel>My Account</DropdownMenuLabel>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem asChild className="cursor-pointer">
                        <Link href="/account"><LayoutDashboard className="mr-2 h-4 w-4" />Dashboard</Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem asChild className="cursor-pointer">
                          <Link href={`/${user?.role}/profile`}><User className="mr-2 h-4 w-4" />Profile</Link>
                      </DropdownMenuItem>
                       {user?.role === 'admin' && (
                          <DropdownMenuItem asChild className="cursor-pointer">
                              <Link href="/admin"><Shield className="mr-2 h-4 w-4" />Admin Panel</Link>
                          </DropdownMenuItem>
                      )}
                    </DropdownMenuContent>
                  </DropdownMenu>
                ) : (
                  <Button asChild>
                     <Link href="/login"><LogIn className="mr-2 h-4 w-4" />Login</Link>
                  </Button>
                )
              )}
            </div>
        </div>
      </header>
      <div className="container mx-auto py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
            <div className="text-center mb-12">
                <h1 className="text-4xl font-headline font-bold tracking-tight sm:text-5xl">Legal Documents</h1>
                <p className="mt-4 text-lg text-muted-foreground">
                    Our policies on privacy, terms, and legal notices.
                </p>
            </div>
            <Card>
                <CardContent className="p-6">
                    <Accordion type="single" collapsible className="w-full" defaultValue="item-1">
                        <AccordionItem value="item-1" id="terms">
                            <AccordionTrigger className="text-xl font-semibold">Terms & Conditions</AccordionTrigger>
                            <AccordionContent className="prose max-w-none text-muted-foreground pt-4">
                                <div className="space-y-4" dangerouslySetInnerHTML={{ __html: config.legal.termsAndConditions }} />
                            </AccordionContent>
                        </AccordionItem>
                        <AccordionItem value="item-2" id="privacy">
                            <AccordionTrigger className="text-xl font-semibold">Privacy Policy</AccordionTrigger>
                            <AccordionContent className="prose max-w-none text-muted-foreground pt-4">
                                 <div className="space-y-4" dangerouslySetInnerHTML={{ __html: config.legal.privacyPolicy }} />
                            </AccordionContent>
                        </AccordionItem>
                        <AccordionItem value="item-3" id="legal">
                            <AccordionTrigger className="text-xl font-semibold">Legal Notice</AccordionTrigger>
                            <AccordionContent className="prose max-w-none text-muted-foreground pt-4">
                                <div className="space-y-4" dangerouslySetInnerHTML={{ __html: config.legal.refundPolicy }} />
                            </AccordionContent>
                        </AccordionItem>
                    </Accordion>
                </CardContent>
            </Card>
          </div>
      </div>
       <Footer config={config} />
    </div>
  );
}
