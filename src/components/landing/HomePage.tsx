

'use client';

import { useEffect, useState, useRef, createElement } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import * as LucideIcons from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';
import { AuthProvider } from '@/hooks/use-auth';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { LogoutButton } from '../dashboard/LogoutButton';
import { cn } from '@/lib/utils';
import { SiteConfig } from '@/lib/site-config';

const { Smartphone, User, LayoutDashboard, Shield, Menu, Facebook, Instagram, Linkedin, Twitter, ArrowRight, ...icons } = LucideIcons;


function HeaderAuthButton() {
    const { user, loading } = useAuth();
  
    if (loading) {
      return (
        <Button disabled className="bg-brand-slate-blue hover:bg-brand-steel-blue text-white font-bold py-2 px-4 rounded-lg transition-all duration-300 shadow-md">
          <ArrowRight className="ml-2 h-4 w-4 animate-spin" />
        </Button>
      );
    }

    const getInitials = (name: string) => {
        return name.split(' ').map(n => n[0]).join('').toUpperCase();
    };
  
    if (user) {
      return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="relative h-10 w-10 rounded-full">
                <Avatar className="h-10 w-10">
                  <AvatarImage src={user?.photoURL || undefined} />
                  <AvatarFallback>{user?.displayName ? getInitials(user.displayName) : 'U'}</AvatarFallback>
                </Avatar>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>My Account</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild className="cursor-pointer">
                  <Link href={`/account`}><LayoutDashboard className="mr-2 h-4 w-4" />Dashboard</Link>
              </DropdownMenuItem>
               <DropdownMenuItem asChild className="cursor-pointer">
                  <Link href={`/${user?.role}/profile`}><User className="mr-2 h-4 w-4" />Profile</Link>
                </DropdownMenuItem>
              {user?.role === 'admin' && (
                <DropdownMenuItem asChild className="cursor-pointer">
                    <Link href="/admin"><Shield className="mr-2 h-4 w-4" />Admin Panel</Link>
                </DropdownMenuItem>
              )}
              <DropdownMenuSeparator />
              <LogoutButton />
            </DropdownMenuContent>
          </DropdownMenu>
      );
    }
  
    return (
        <Button asChild className="bg-brand-slate-blue hover:bg-brand-steel-blue text-white font-bold py-2 px-4 rounded-lg transition-all duration-300 shadow-md">
            <Link href="/login">Sign In</Link>
        </Button>
    );
  }

function HomePageContent({ config }: { config: SiteConfig }) {
    const { user } = useAuth();
    const [isMenuOpen, setMenuOpen] = useState(false);
    const [isHeaderScrolled, setHeaderScrolled] = useState(false);
    const heroCanvasRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleScroll = () => {
            setHeaderScrolled(window.scrollY > 10);
        };
        window.addEventListener('scroll', handleScroll);
        
        return () => {
            window.removeEventListener('scroll', handleScroll);
        };
    }, []);

  return (
    <div className="bg-brand-light-gray text-brand-dark-blue">
      <header id="header" className={cn("p-4 fixed top-0 left-0 right-0 z-50 transition-all duration-300", isHeaderScrolled ? 'bg-brand-dark-blue/80 backdrop-blur-sm shadow-lg' : 'bg-transparent')}>
        <div className="container mx-auto flex justify-between items-center text-brand-white">
            <Link href="/" className="text-2xl font-serif font-bold flex items-center gap-2">
                <Smartphone />
                {config.general.siteTitle.split(' ')[0]}
            </Link>
            
            <nav className="hidden md:flex space-x-6 items-center">
                <a href="#services" className="hover:text-brand-steel-blue transition-colors">Services</a>
                <a href="#request-repair" className="hover:text-brand-steel-blue transition-colors">Request Repair</a>
                <a href="#about" className="hover:text-brand-steel-blue transition-colors">About Us</a>
                <HeaderAuthButton />
            </nav>

            <button id="mobile-menu-button" className="md:hidden" onClick={() => setMenuOpen(!isMenuOpen)}>
                <Menu className="w-6 h-6" />
            </button>
        </div>

        <div id="mobile-menu" className={cn("md:hidden mt-4 text-brand-white", isMenuOpen ? '' : 'hidden')}>
            <nav className="flex flex-col space-y-4 items-center">
                <a href="#services" className="hover:text-brand-steel-blue transition-colors block px-4">Services</a>
                <a href="#request-repair" className="hover:text-brand-steel-blue transition-colors block px-4">Request Repair</a>
                <a href="#about" className="hover:text-brand-steel-blue transition-colors block px-4">About Us</a>
                <HeaderAuthButton />
            </nav>
        </div>
    </header>

    <main>
        <section id="hero" className="relative h-screen w-full flex items-center justify-center overflow-hidden bg-brand-dark-blue">
            <div ref={heroCanvasRef} className="hero-canvas"></div>
            <div className="hero-content text-center text-brand-white p-4 relative z-10">
                <h1 className="text-5xl md:text-7xl font-bold mb-4 animate-fade-in-down font-serif">{config.homepage.hero.title}</h1>
                <p className="text-lg md:text-xl max-w-2xl mx-auto text-brand-light-gray animate-fade-in-up">{config.homepage.hero.subtitle}</p>
                <a href="/login" className="mt-8 inline-block bg-brand-slate-blue hover:bg-brand-steel-blue text-white font-bold py-3 px-8 rounded-lg transition-all duration-300 shadow-lg transform hover:scale-105 animate-fade-in-up animate-pulse-slow delay-200" style={{animationDelay: '200ms'}}>{config.homepage.hero.cta}</a>
            </div>
        </section>

        <section id="features" className="py-20 bg-brand-light-gray">
          <div className="container mx-auto px-6">
            <h2 className="text-4xl font-bold text-center mb-2 text-brand-dark-blue font-serif">{config.homepage.features.title}</h2>
            <p className="text-center text-brand-steel-blue mb-12 max-w-2xl mx-auto">{config.homepage.features.subtitle}</p>
            <div className="grid md:grid-cols-3 gap-8">
              {config.homepage.features.items.map((feature, index) => {
                const IconComponent = (LucideIcons as any)[feature.icon] || LucideIcons.Smartphone;
                return (
                  <div key={index} className="text-center p-6 bg-white rounded-lg shadow-md hover:shadow-xl transition-shadow">
                    <div className="flex justify-center items-center h-16 w-16 rounded-full bg-brand-slate-blue text-white mx-auto mb-4">
                      {createElement(IconComponent, { className: "h-8 w-8" })}
                    </div>
                    <h3 className="text-xl font-bold font-serif mb-2 text-brand-dark-blue">{feature.title}</h3>
                    <p className="text-brand-steel-blue">{feature.description}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <section id="services" className="py-20 bg-brand-white">
            <div className="container mx-auto px-6">
                <h2 className="text-4xl font-bold text-center mb-2 text-brand-dark-blue animate-fade-in-up font-serif">{config.homepage.services.title}</h2>
                <p className="text-center text-brand-steel-blue mb-12 max-w-2xl mx-auto animate-fade-in-up delay-100" style={{animationDelay: '100ms'}}>{config.homepage.services.subtitle}</p>
            </div>
        </section>

        <section id="request-repair" className="py-20 bg-brand-light-gray">
            <div className="container mx-auto px-6">
                <h2 className="text-4xl font-bold text-center mb-2 text-brand-dark-blue animate-fade-in-up font-serif">{config.homepage.requestRepair.title}</h2>
                <p className="text-center text-brand-steel-blue mb-12 max-w-2xl mx-auto animate-fade-in-up delay-100" style={{animationDelay: '100ms'}}>{config.homepage.requestRepair.subtitle}</p>
                <form className="max-w-2xl mx-auto bg-brand-white p-8 rounded-lg shadow-lg animate-fade-in-up delay-200" style={{animationDelay: '200ms'}}>
                    <div className="grid md:grid-cols-2 gap-6">
                        <div className="mb-4">
                            <label htmlFor="name" className="block text-brand-slate-blue font-bold mb-2">Full Name</label>
                            <input type="text" id="name" name="name" className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-steel-blue" required />
                        </div>
                        <div className="mb-4">
                            <label htmlFor="email" className="block text-brand-slate-blue font-bold mb-2">Email Address</label>
                            <input type="email" id="email" name="email" className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-steel-blue" required />
                        </div>
                    </div>
                    <div className="mb-4">
                        <label htmlFor="device" className="block text-brand-slate-blue font-bold mb-2">Device Model (e.g., iPhone 14 Pro)</label>
                        <input type="text" id="device" name="device" className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-steel-blue" required />
                    </div>
                    <div className="mb-4">
                        <label htmlFor="repair-type" className="block text-brand-slate-blue font-bold mb-2">Repair Type</label>
                        <select id="repair-type" name="repair-type" className="w-full px-4 py-2 border rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-brand-steel-blue">
                            <option>Screen Repair</option>
                            <option>Battery Replacement</option>
                            <option>Water Damage</option>
                            <option>Charging Port Issue</option>
                            <option>Other / Diagnostics</option>
                        </select>
                    </div>
                    <div className="mb-6">
                        <label htmlFor="description" className="block text-brand-slate-blue font-bold mb-2">Issue Description</label>
                        <textarea id="description" name="description" rows={4} className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-steel-blue" placeholder="Please describe the problem in as much detail as possible..."></textarea>
                    </div>
                    <div className="text-center">
                        <button type="submit" className="w-full bg-brand-slate-blue hover:bg-brand-steel-blue text-white font-bold py-3 px-8 rounded-lg transition-all duration-300 shadow-lg transform hover:scale-105">Submit Request</button>
                    </div>
                </form>
            </div>
        </section>
    </main>

    <footer id="about" className="bg-brand-dark-blue text-brand-light-gray pt-16 pb-8">
        <div className="container mx-auto px-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
                <div className="col-span-1 md:col-span-2">
                    <h4 className="text-2xl font-serif font-bold text-white mb-4">{config.general.siteTitle.split(' ')[0]}</h4>
                    <p className="max-w-md text-sm text-gray-400">{config.footer.description}</p>
                    <div className="flex space-x-4 mt-4">
                        {config.contact.socials.facebook && <a href={config.contact.socials.facebook} target="_blank" rel="noreferrer" className="text-gray-400 hover:text-white"><Facebook /></a>}
                        {config.contact.socials.instagram && <a href={config.contact.socials.instagram} target="_blank" rel="noreferrer" className="text-gray-400 hover:text-white"><Instagram /></a>}
                        {config.contact.socials.twitter && <a href={config.contact.socials.twitter} target="_blank" rel="noreferrer" className="text-gray-400 hover:text-white"><Twitter /></a>}
                        {config.contact.socials.linkedin && <a href={config.contact.socials.linkedin} target="_blank" rel="noreferrer" className="text-gray-400 hover:text-white"><Linkedin /></a>}
                    </div>
                </div>
                <div>
                    <h5 className="text-lg font-bold text-white mb-4 font-serif">About</h5>
                    <ul className="space-y-2 text-sm">
                        {config.footer.links.map(link => (
                            <li key={link.label}><a href={link.href} className="text-gray-400 hover:text-white transition-colors">{link.label}</a></li>
                        ))}
                    </ul>
                </div>
                <div>
                    <h5 className="text-lg font-bold text-white mb-4 font-serif">Contact</h5>
                     <ul className="space-y-2 text-sm">
                        {config.footer.contact.map(link => (
                            <li key={link.label}><a href={link.href} className="text-gray-400 hover:text-white transition-colors">{link.label}</a></li>
                        ))}
                        <li><a href={`mailto:${config.contact.email}`} className="text-gray-400 hover:text-white transition-colors">{config.contact.email}</a></li>
                    </ul>
                </div>
            </div>
            <div className="border-t border-brand-steel-blue pt-6 text-center text-sm text-gray-500">
                <p>&copy; {new Date().getFullYear()} {config.general.siteTitle}. All Rights Reserved.</p>
                <p className="mt-1">Developed by a Gemini Prototype.</p>
            </div>
        </div>
    </footer>
    </div>
  );
}

export default function HomePage({ config }: { config: SiteConfig }) {
    return (
      <AuthProvider>
        <HomePageContent config={config} />
      </AuthProvider>
    );
  }

    

    






