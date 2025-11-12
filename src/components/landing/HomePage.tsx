
'use client';

import { useEffect, useState, useRef } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ArrowRight, Smartphone, BatteryCharging, ScreenShare, Component, User, LayoutDashboard, LogOut, Shield, Menu, CheckCircle, Facebook, Instagram, Linkedin, Twitter } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';
import { AuthProvider } from '@/hooks/use-auth';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { LogoutButton } from '../dashboard/LogoutButton';
import { cn } from '@/lib/utils';
import Image from 'next/image';
import { siteConfig } from '@/lib/site-config';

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

const ServiceTab = ({
    tabId,
    activeTab,
    onClick,
    children
}: {
    tabId: string;
    activeTab: string;
    onClick: (tab: string) => void;
    children: React.ReactNode;
}) => (
    <button 
        className={cn(
            'py-3 px-6 text-lg font-semibold border-b-2 transition-colors duration-300',
            activeTab === tabId ? 'text-brand-slate-blue border-brand-slate-blue' : 'text-brand-steel-blue border-transparent'
        )}
        onClick={() => onClick(tabId)}
    >
        {children}
    </button>
);

const ServiceContent = ({
    tabId,
    activeTab,
    title,
    description,
    features,
    imageUrl,
    imageAlt,
}: {
    tabId: string;
    activeTab: string;
    title: string;
    description: string;
    features: string[];
    imageUrl: string;
    imageAlt: string;
}) => (
    <div className={cn(activeTab === tabId ? '' : 'hidden')}>
        <div className="grid md:grid-cols-2 gap-12 items-center">
            <Image 
                src={imageUrl} 
                alt={imageAlt} 
                width={600}
                height={400}
                className="rounded-lg shadow-xl w-full h-auto object-cover animate-slide-in-right"
            />
            <div className="animate-slide-in-left">
                <h3 className="text-3xl font-bold mb-4 text-brand-dark-blue font-serif">{title}</h3>
                <p className="text-brand-slate-blue mb-6">{description}</p>
                <ul className="space-y-3">
                    {features.map((feature, i) => (
                        <li key={i} className="flex items-center"><CheckCircle className="w-5 h-5 text-brand-slate-blue mr-3" />{feature}</li>
                    ))}
                </ul>
            </div>
        </div>
    </div>
);


function HomePageContent() {
    const { user } = useAuth();
    const [isMenuOpen, setMenuOpen] = useState(false);
    const [isHeaderScrolled, setHeaderScrolled] = useState(false);
    const [activeTab, setActiveTab] = useState('screen-repair');
    const heroCanvasRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleScroll = () => {
            setHeaderScrolled(window.scrollY > 10);
        };
        window.addEventListener('scroll', handleScroll);
        
        // The three.js implementation was removed as it's not compatible
        // with this Next.js/React environment without a library like react-three-fiber.

        return () => {
            window.removeEventListener('scroll', handleScroll);
        };
    }, []);

  return (
    <div className="bg-brand-light-gray text-brand-dark-blue">
      <header id="header" className={cn("p-4 fixed top-0 left-0 right-0 z-50 transition-all duration-300", isHeaderScrolled ? 'bg-brand-dark-blue/80 backdrop-blur-sm shadow-lg' : 'bg-transparent')}>
        <div className="container mx-auto flex justify-between items-center text-brand-white">
            <Link href="/" className="text-2xl font-serif font-bold">4uCare</Link>
            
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
                <h1 className="text-5xl md:text-7xl font-bold mb-4 animate-fade-in-down font-serif">{siteConfig.homepage.hero.title}</h1>
                <p className="text-lg md:text-xl max-w-2xl mx-auto text-brand-light-gray animate-fade-in-up">{siteConfig.homepage.hero.subtitle}</p>
                <a href="/login" className="mt-8 inline-block bg-brand-slate-blue hover:bg-brand-steel-blue text-white font-bold py-3 px-8 rounded-lg transition-all duration-300 shadow-lg transform hover:scale-105 animate-fade-in-up animate-pulse-slow delay-200" style={{animationDelay: '200ms'}}>{siteConfig.homepage.hero.cta}</a>
            </div>
        </section>

        <section id="services" className="py-20 bg-brand-white">
            <div className="container mx-auto px-6">
                <h2 className="text-4xl font-bold text-center mb-2 text-brand-dark-blue animate-fade-in-up font-serif">{siteConfig.homepage.services.title}</h2>
                <p className="text-center text-brand-steel-blue mb-12 max-w-2xl mx-auto animate-fade-in-up delay-100" style={{animationDelay: '100ms'}}>{siteConfig.homepage.services.subtitle}</p>
                <div className="max-w-4xl mx-auto">
                    <div className="flex border-b border-gray-300 mb-8 justify-center animate-fade-in-up delay-200" style={{animationDelay: '200ms'}}>
                        <ServiceTab tabId="screen-repair" activeTab={activeTab} onClick={setActiveTab}>Screen Repair</ServiceTab>
                        <ServiceTab tabId="battery-replacement" activeTab={activeTab} onClick={setActiveTab}>Battery Replacement</ServiceTab>
                        <ServiceTab tabId="water-damage" activeTab={activeTab} onClick={setActiveTab}>Water Damage</ServiceTab>
                    </div>

                    <div id="tab-content">
                        <ServiceContent
                            tabId="screen-repair"
                            activeTab={activeTab}
                            title={siteConfig.homepage.services.tabs.screen.title}
                            description={siteConfig.homepage.services.tabs.screen.description}
                            features={siteConfig.homepage.services.tabs.screen.features}
                            imageUrl={siteConfig.homepage.services.tabs.screen.imageUrl}
                            imageAlt={siteConfig.homepage.services.tabs.screen.imageAlt}
                        />
                        <ServiceContent
                            tabId="battery-replacement"
                            activeTab={activeTab}
                            title={siteConfig.homepage.services.tabs.battery.title}
                            description={siteConfig.homepage.services.tabs.battery.description}
                            features={siteConfig.homepage.services.tabs.battery.features}
                            imageUrl={siteConfig.homepage.services.tabs.battery.imageUrl}
                            imageAlt={siteConfig.homepage.services.tabs.battery.imageAlt}
                        />
                        <ServiceContent
                            tabId="water-damage"
                            activeTab={activeTab}
                            title={siteConfig.homepage.services.tabs.water.title}
                            description={siteConfig.homepage.services.tabs.water.description}
                            features={siteConfig.homepage.services.tabs.water.features}
                            imageUrl={siteConfig.homepage.services.tabs.water.imageUrl}
                            imageAlt={siteConfig.homepage.services.tabs.water.imageAlt}
                        />
                    </div>
                </div>
            </div>
        </section>

        <section id="request-repair" className="py-20 bg-brand-light-gray">
            <div className="container mx-auto px-6">
                <h2 className="text-4xl font-bold text-center mb-2 text-brand-dark-blue animate-fade-in-up font-serif">Request a Repair</h2>
                <p className="text-center text-brand-steel-blue mb-12 max-w-2xl mx-auto animate-fade-in-up delay-100" style={{animationDelay: '100ms'}}>Fill out the form below, and one of our technicians will get back to you with a quote and next steps.</p>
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
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-8 animate-fade-in-up">
                <div className="col-span-1 lg:col-span-1">
                    <h4 className="text-2xl font-serif font-bold text-white mb-4">{siteConfig.general.siteTitle.split(' ')[0]}</h4>
                    <p className="max-w-md text-sm text-gray-400">{siteConfig.footer.description}</p>
                    <div className="flex space-x-4 mt-4">
                        <a href={siteConfig.contact.socials.facebook} target="_blank" rel="noreferrer" className="text-gray-400 hover:text-white"><Facebook /></a>
                        <a href={siteConfig.contact.socials.instagram} target="_blank" rel="noreferrer" className="text-gray-400 hover:text-white"><Instagram /></a>
                        <a href={siteConfig.contact.socials.twitter} target="_blank" rel="noreferrer" className="text-gray-400 hover:text-white"><Twitter /></a>
                        <a href={siteConfig.contact.socials.linkedin} target="_blank" rel="noreferrer" className="text-gray-400 hover:text-white"><Linkedin /></a>
                    </div>
                </div>
                <div>
                    <h5 className="text-lg font-bold text-white mb-4 font-serif">About</h5>
                    <ul className="space-y-2 text-sm">
                        <li><a href="#" className="text-gray-400 hover:text-white transition-colors">Our Story</a></li>
                        <li><a href="#" className="text-gray-400 hover:text-white transition-colors">Careers</a></li>
                        <li><a href="#" className="text-gray-400 hover:text-white transition-colors">Press</a></li>
                    </ul>
                </div>
                <div>
                    <h5 className="text-lg font-bold text-white mb-4 font-serif">Contact</h5>
                     <ul className="space-y-2 text-sm">
                        <li><a href="#" className="text-gray-400 hover:text-white transition-colors">Support</a></li>
                        <li><a href="#" className="text-gray-400 hover:text-white transition-colors">Locations</a></li>
                        <li><a href={`mailto:${siteConfig.contact.email}`} className="text-gray-400 hover:text-white transition-colors">{siteConfig.contact.email}</a></li>
                    </ul>
                </div>
                {user?.role === 'admin' && (
                    <div>
                        <h5 className="text-lg font-bold text-white mb-4 font-serif">Admin</h5>
                        <ul className="space-y-2 text-sm">
                            <li><Link href="/admin/activity" className="text-gray-400 hover:text-white transition-colors">Activity Log</Link></li>
                            <li><Link href="/admin/users" className="text-gray-400 hover:text-white transition-colors">Manage Users</Link></li>
                            <li><Link href="/admin/settings" className="text-gray-400 hover:text-white transition-colors">Site Settings</Link></li>
                        </ul>
                    </div>
                )}
            </div>
            <div className="border-t border-brand-steel-blue pt-6 text-center text-sm text-gray-500">
                <p>&copy; {new Date().getFullYear()} {siteConfig.general.siteTitle.split(' ')[0]}. All Rights Reserved.</p>
                <p className="mt-1">Developed by a Gemini Prototype.</p>
            </div>
        </div>
    </footer>
    </div>
  );
}

export default function HomePage() {
    return (
      <AuthProvider>
        <HomePageContent />
      </AuthProvider>
    );
  }
