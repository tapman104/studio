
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
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import { Smartphone, LayoutDashboard, Menu, Package, FolderKanban, Users, User, Bug, Home, Shield, PanelLeft, History, BookCopy, CreditCard, Settings, Activity as ActivityIcon, LineChart, Banknote, ChevronRight, Notebook, FileText, BookUser, BookUp, Landmark } from 'lucide-react';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { LogoutButton } from './LogoutButton';
import { Separator } from '@/components/ui/separator';
import { ThemeSwitcher } from '../ThemeSwitcher';
import { cn } from '@/lib/utils';

type NavLink = {
  href: string;
  label: string;
  icon: React.ElementType;
  roles: ('admin' | 'staff' | 'customer')[];
  section: 'admin' | 'staff' | 'customer' | 'common' | 'finance';
  subLinks?: NavLink[];
};

const navLinks: NavLink[] = [
  // Admin
  { href: '/admin/services', label: 'Services', icon: Package, roles: ['admin'], section: 'admin' },
  { href: '/admin/orders', label: 'All Orders', icon: FolderKanban, roles: ['admin'], section: 'admin' },
  { href: '/admin/users', label: 'Manage Users', icon: Users, roles: ['admin'], section: 'admin' },
  { href: '/admin/activity', label: 'Activity Log', icon: ActivityIcon, roles: ['admin'], section: 'admin' },
  { href: '/admin/debug-user', label: 'User Debug', icon: Bug, roles: ['admin'], section: 'admin' },
  { href: '/admin/settings', label: 'Settings', icon: Settings, roles: ['admin'], section: 'admin' },
  { href: '/admin/profile', label: 'Profile', icon: User, roles: ['admin'], section: 'admin' },
  
  // Staff
  { href: '/staff/orders', label: 'Manage Orders', icon: FolderKanban, roles: ['staff', 'admin'], section: 'staff' },
  { 
    href: '/staff/finance', 
    label: 'Finance', 
    icon: Banknote, 
    roles: ['staff', 'admin'], 
    section: 'finance',
    subLinks: [
      { href: '/staff/finance', label: 'Dashboard', icon: LayoutDashboard, roles: ['staff', 'admin'], section: 'finance' },
      { href: '/staff/finance/ledger', label: 'Ledger', icon: Notebook, roles: ['staff', 'admin'], section: 'finance' },
      { href: '/staff/finance/reports', label: 'Reports', icon: FileText, roles: ['staff', 'admin'], section: 'finance' },
      { href: '/staff/finance/transactions', label: 'Transactions Log', icon: History, roles: ['staff', 'admin'], section: 'finance' },
      { href: '/staff/finance/credit-book', label: 'Credit Book', icon: BookUser, roles: ['staff', 'admin'], section: 'finance' },
      { href: '/staff/finance/supplier-dues', label: 'Supplier Dues', icon: Landmark, roles: ['staff', 'admin'], section: 'finance' },
    ]
  },
  { href: '/staff/profile', label: 'Profile', icon: User, roles: ['staff'], section: 'common' },

  // Customer
  { href: '/customer', label: 'My Dashboard', icon: LayoutDashboard, roles: ['customer'], section: 'customer' },
  { href: '/customer/new-order', label: 'New Order', icon: Package, roles: ['customer'], section: 'customer' },
  { href: '/customer/orders', label: 'Order History', icon: History, roles: ['customer'], section: 'customer' },
  { href: '/customer/transactions', label: 'Transactions', icon: History, roles: ['customer'], section: 'customer' },
  { href: '/customer/credits', label: 'Credits', icon: CreditCard, roles: ['customer'], section: 'customer' },
  { href: '/customer/profile', label: 'Profile', icon: User, roles: ['customer'], section: 'common' },
];

const getVisibleLinks = (role?: 'admin' | 'staff' | 'customer') => {
  if (!role) return {};
  
  const links = {
    customer: role === 'customer' ? navLinks.filter(l => l.section === 'customer') : [],
    staff: (role === 'staff' || role === 'admin') ? navLinks.filter(l => l.section === 'staff' || l.section === 'finance') : [],
    admin: role === 'admin' ? navLinks.filter(l => l.section === 'admin') : [],
    common: navLinks.filter(link => link.roles.includes(role) && link.section === 'common'),
  };
  
  return links;
};


export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const pathname = usePathname();

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  const NavLinkItem = ({ link }: { link: NavLink }) => {
    // Special handling for profile link to route to correct sub-path
    const actualPath = link.href.endsWith('/profile') ? `/${user?.role}/profile` : link.href;
    const isActive = pathname.startsWith(actualPath) && (actualPath !== '/staff/finance' || pathname === '/staff/finance');
    const isFinanceRootActive = pathname.startsWith('/staff/finance');

    if (link.subLinks) {
      return (
        <Collapsible defaultOpen={isFinanceRootActive}>
          <CollapsibleTrigger className="w-full">
            <div className={cn(
                'flex items-center gap-3 rounded-lg px-3 py-2 transition-all hover:text-primary w-full',
                isFinanceRootActive ? 'text-primary' : 'text-muted-foreground'
            )}>
              <link.icon className="h-4 w-4" />
              {link.label}
              <ChevronRight className="ml-auto h-4 w-4 transition-transform [&[data-state=open]]:rotate-90" />
            </div>
          </CollapsibleTrigger>
          <CollapsibleContent>
            <div className="pl-8 border-l border-dashed border-muted-foreground/30 ml-5 flex flex-col gap-1 py-1">
              {link.subLinks.map(subLink => (
                <NavLinkItem key={subLink.href} link={subLink} />
              ))}
            </div>
          </CollapsibleContent>
        </Collapsible>
      );
    }
    
    return (
      <Link
        href={actualPath}
        className={cn('flex items-center gap-3 rounded-lg px-3 py-2 transition-all hover:text-primary',
          isActive ? 'bg-muted text-primary' : 'text-muted-foreground'
        )}
      >
        <link.icon className="h-4 w-4" />
        {link.label}
      </Link>
    )
  }

  const NavContent = ({links, title}: {links?: NavLink[], title?: string}) => {
    if (!links || links.length === 0) return null;
    return (
    <>
        {title && <p className="px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider mt-4 mb-2">{title}</p>}
        {links.map(link => <NavLinkItem key={link.href} link={link} />)}
    </>
  )};

  const SidebarContent = () => {
    const role = user?.role;
    if (!role) return null;

    const visibleLinks = getVisibleLinks(role);
    const financeLinks = visibleLinks.staff?.filter(l => l.section === 'finance');
    const otherStaffLinks = visibleLinks.staff?.filter(l => l.section !== 'finance');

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
            {role === 'admin' && <NavContent links={visibleLinks.admin} title="Admin Menu" />}
            
            {(role === 'admin' || role ==='staff') && (
              <>
                 <NavContent links={otherStaffLinks} title="Staff Menu" />
                 {financeLinks && financeLinks.length > 0 && (
                  <>
                    <p className="px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider mt-4 mb-2">Finance</p>
                    {financeLinks.map(link => <NavLinkItem key={link.href} link={link} />)}
                  </>
                 )}
              </>
            )}

            {role === 'customer' && <NavContent links={visibleLinks.customer} title="Customer Menu" />}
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
