
'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/use-auth';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { LogoutButton } from '../dashboard/LogoutButton';
import { cn } from '@/lib/utils';
import { SiteConfig } from '@/lib/site-config';
import { Smartphone, User, LayoutDashboard, Shield, Menu, ArrowRight } from 'lucide-react';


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

export function Header({ config }: { config: SiteConfig }) {
    const [isMenuOpen, setMenuOpen] = useState(false);
    const [isHeaderScrolled, setHeaderScrolled] = useState(false);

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
        <header id="header" className={cn("p-4 fixed top-0 left-0 right-0 z-50 transition-all duration-300", isHeaderScrolled ? 'bg-brand-dark-blue/80 backdrop-blur-sm shadow-lg' : 'bg-transparent')}>
            <div className="container mx-auto flex justify-between items-center text-brand-white">
                <Link href="/" className="text-2xl font-serif font-bold flex items-center gap-2">
                    <Smartphone />
                    {config.general.siteTitle.split(' ')[0]}
                </Link>
                
                <nav className="hidden md:flex space-x-6 items-center">
                    <a href="/#services" className="hover:text-brand-steel-blue transition-colors">Services</a>
                    <a href="/#request-repair" className="hover:text-brand-steel-blue transition-colors">Request Repair</a>
                    <a href="/#about" className="hover:text-brand-steel-blue transition-colors">About Us</a>
                    <HeaderAuthButton />
                </nav>

                <button id="mobile-menu-button" className="md:hidden" onClick={() => setMenuOpen(!isMenuOpen)}>
                    <Menu className="w-6 h-6" />
                </button>
            </div>

            <div id="mobile-menu" className={cn("md:hidden mt-4 text-brand-white", isMenuOpen ? '' : 'hidden')}>
                <nav className="flex flex-col space-y-4 items-center">
                    <a href="/#services" className="hover:text-brand-steel-blue transition-colors block px-4">Services</a>
                    <a href="/#request-repair" className="hover:text-brand-steel-blue transition-colors block px-4">Request Repair</a>
                    <a href="/#about" className="hover:text-brand-steel-blue transition-colors block px-4">About Us</a>
                    <HeaderAuthButton />
                </nav>
            </div>
        </header>
    )
}
