
'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Smartphone, LayoutDashboard, Menu, Package, FolderKanban, Users, User, Bug, Home, Shield, PanelLeft, History, BookCopy, CreditCard, Settings, Activity as ActivityIcon, LineChart, Banknote } from 'lucide-react';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { LogoutButton } from './LogoutButton';
import { Separator } from '@/components/ui/separator';
import { ThemeSwitcher } from '../ThemeSwitcher';

type NavLink = {
  href: string;
  label: string;
  icon: React.ElementType;
  roles: ('admin' | 'staff' | 'customer')[];
  section: 'admin' | 'staff' | 'customer' | 'common' | 'finance';
};

const navLinks: NavLink[] = [
  // Admin
  { href: '/admin/services', label: 'Services', icon: Package, roles: ['admin'], section: 'admin' },
  { href: '/admin/orders', label: 'All Orders', icon: FolderKanban, roles: ['admin'], section: 'admin' },
  { href: '/admin/users', label: 'Manage Users', icon: Users, roles: ['admin'], section: 'admin' },
  { href: '/admin/activity', label: 'Activity Log', icon: ActivityIcon, roles: ['admin'], section: 'admin' },
  { href: '/admin/debug-user', label: 'User Debug', icon: Bug, roles: ['admin'], section: 'admin' },
  { href: '/admin/settings', label: 'Settings', icon: Settings, roles: ['admin'], section: 'admin' },
  
  // Staff
  { href: '/staff', label: 'Staff Dashboard', icon: LayoutDashboard, roles: ['staff'], section: 'staff' },

  // Finance (Staff & Admin)
  { href: '/staff/finance', label: 'Finance Dashboard', icon: LayoutDashboard, roles: ['staff', 'admin'], section: 'finance' },
  { href: '/staff/finance/accounts', label: 'Accounts', icon: Banknote, roles: ['staff', 'admin'], section: 'finance' },
  { href: '/staff/finance/ledger', label: 'Ledger', icon: BookCopy, roles: ['staff', 'admin'], section: 'finance' },
  { href: '/staff/finance/reports', label: 'Reports', icon: LineChart, roles: ['staff', 'admin'], section: 'finance' },


  // Customer
  { href: '/customer', label: 'My Dashboard', icon: LayoutDashboard, roles: ['customer'], section: 'customer' },
  { href: '/customer/orders', label: 'Order History', icon: Package, roles: ['customer'], section: 'customer' },
  { href: '/customer/transactions', label: 'Transactions', icon: History, roles: ['customer'], section: 'customer' },
  { href: '/customer/credits', label: 'Credits', icon: CreditCard, roles: ['customer'], section: 'customer' },


  // Common profile link
  { href: '/profile', label: 'Profile', icon: User, roles: ['admin', 'staff', 'customer'], section: 'common' },
];

const getVisibleLinks = (role?: 'admin' | 'staff' | 'customer') => {
  if (!role) return {};

  if (role === 'admin') {
    return {
        main: [], // Admin main dashboard redirects, so no primary links needed here.
        admin: navLinks.filter(l => l.section === 'admin'),
        finance: navLinks.filter(l => l.section === 'finance'),
        common: navLinks.filter(link => link.roles.includes(role) && link.section === 'common'),
    };
  }

  const links = {
    main: navLinks.filter(link => link.roles.includes(role) && link.section === role),
    common: navLinks.filter(link => link.roles.includes(role) && link.section === 'common'),
  };
  
   if (role === 'staff') {
    return {
        ...links,
        finance: navLinks.filter(l => l.section === 'finance')
    }
   }
  
  return links;
};


export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const pathname = usePathname();

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  const NavContent = ({links, title}: {links?: NavLink[], title?: string}) => {
    if (!links || links.length === 0) return null;
    return (
    <>
        {title && <p className="px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider mt-4 mb-2">{title}</p>}
        {links.map(link => {
          const actualPath = link.href === '/profile' ? `/${user?.role}/profile` : link.href;
          return (
            <Link
              key={link.href}
              href={actualPath}
              className={`flex items-center gap-3 rounded-lg px-3 py-2 transition-all hover:text-primary ${
                pathname === actualPath ? 'bg-muted text-primary' : 'text-muted-foreground'
              }`}
            >
              <link.icon className="h-4 w-4" />
              {link.label}
            </Link>
          )
        })}
    </>
  )};

  const SidebarContent = () => {
    const role = user?.role;
    if (!role) return null;

    const visibleLinks = getVisibleLinks(role);

    return (
      <div className="flex h-full max-h-screen flex-col gap-2">
        <div className="flex h-14 items-center border-b px-4 lg:h-[60px] lg:px-6">
          <Link href={`/${role}`} className="flex items-center gap-2 font-semibold font-headline">
            <Smartphone className="h-6 w-6 text-primary" />
            <span className="">4u care</span>
          </Link>
        </div>
        <div className="flex-1 overflow-y-auto">
          <nav className="grid items-start px-2 text-sm font-medium lg:px-4">
            {role === 'admin' ? (
                 <>
                    <NavContent links={visibleLinks.admin} title="Admin" />
                    <Separator className="my-4" />
                    <NavContent links={visibleLinks.finance} title="Finance" />
                </>
            ) : (
                <>
                    <NavContent links={visibleLinks.main} />
                    {visibleLinks.finance && (
                        <>
                            <Separator className="my-4" />
                            <NavContent links={visibleLinks.finance} title="Finance" />
                        </>
                    )}
                </>
            )}
             <NavContent links={visibleLinks.common} />
          </nav>
        </div>
        <div className="mt-auto p-4">
            <Link href="/" className="flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary">
                <Home className="h-4 w-4" />
                Back to site
            </Link>
        </div>
      </div>
    );
  };

  return (
    <div className="grid min-h-screen w-full md:grid-cols-[220px_1fr] lg:grid-cols-[280px_1fr]">
      <div className="hidden border-r bg-card md:block">
        <SidebarContent />
      </div>
      <div className="flex flex-col">
        <header className="flex h-14 items-center gap-4 border-b bg-card px-4 lg:h-[60px] lg:px-6">
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="outline" size="icon" className="shrink-0 md:hidden">
                <Menu className="h-5 w-5" />
                <span className="sr-only">Toggle navigation menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="flex flex-col p-0">
              <SidebarContent />
            </SheetContent>
          </Sheet>
          <div className="w-full flex-1">
            {/* Can add search or other header items here */}
          </div>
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
              <ThemeSwitcher />
              <DropdownMenuSeparator />
              <LogoutButton />
            </DropdownMenuContent>
          </DropdownMenu>
        </header>
        <main className="flex flex-1 flex-col gap-4 p-4 lg:gap-6 lg:p-6 bg-background">
          {children}
        </main>
      </div>
    </div>
  );
}
