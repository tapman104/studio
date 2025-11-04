
'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ArrowRight, Smartphone, BatteryCharging, ScreenShare, Component, User, LayoutDashboard, LogOut, Shield } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import Image from 'next/image';
import { useAuth } from '@/hooks/use-auth';
import { AuthProvider } from '@/hooks/use-auth';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { LogoutButton } from '../dashboard/LogoutButton';

const features = [
  {
    icon: <Smartphone className="h-10 w-10 text-primary" />,
    title: 'Expert Technicians',
    description: 'Our certified technicians can fix any issue, big or small.',
  },
  {
    icon: <BatteryCharging className="h-10 w-10 text-primary" />,
    title: 'Quick Turnaround',
    description: 'Get your device back in your hands faster with our efficient service.',
  },
  {
    icon: <ScreenShare className="h-10 w-10 text-primary" />,
    title: 'Quality Parts',
    description: 'We use only high-quality, original parts for all repairs.',
  },
  {
    icon: <Component className="h-10 w-10 text-primary" />,
    title: 'Affordable Prices',
    description: 'Competitive pricing without compromising on quality.',
  },
];

const services = [
  {
    name: 'Screen Replacement',
    description: 'Cracked or shattered screen? We can make it look new again.',
    image: 'https://picsum.photos/seed/1/600/400',
    hint: 'phone screen',
  },
  {
    name: 'Battery Replacement',
    description: 'Boost your battery life with a brand new, genuine battery.',
    image: 'https://picsum.photos/seed/2/600/400',
    hint: 'phone battery'
  },
  {
    name: 'Water Damage Repair',
    description: 'Spilled something on your phone? Our experts can save it.',
    image: 'https://picsum.photos/seed/3/600/400',
    hint: 'water damage'
  },
   {
    name: 'Charging Port Repair',
    description: 'Phone not charging? We can fix or replace the charging port.',
    image: 'https://picsum.photos/seed/4/600/400',
    hint: 'phone charging'
  },
];

function HeaderAuthButton() {
    const { user, loading } = useAuth();
  
    if (loading) {
      return (
        <Button disabled>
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
              <LogoutButton />
            </DropdownMenuContent>
          </DropdownMenu>
      );
    }
  
    return (
      <Button asChild>
        <Link href="/login">
          Get Started <ArrowRight className="ml-2 h-4 w-4" />
        </Link>
      </Button>
    );
  }

function HomePageContent() {
  return (
    <div className="flex flex-col min-h-screen bg-background">
      <header className="container mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
        <div className="flex items-center gap-2">
          <Smartphone className="h-8 w-8 text-primary" />
          <h1 className="text-2xl font-bold font-headline text-primary">4u care</h1>
        </div>
        <nav className="hidden md:flex gap-4">
            <Button variant="ghost" asChild>
                <Link href="#services">Services</Link>
            </Button>
            <Button variant="ghost" asChild>
                <Link href="#why-us">Why Us</Link>
            </Button>
        </nav>
        <HeaderAuthButton />
      </header>

      <main className="flex-grow">
        {/* Hero Section */}
        <section className="relative py-20 md:py-32 bg-card">
           <div
            aria-hidden="true"
            className="absolute inset-0 grid grid-cols-2 -space-x-52 opacity-40 dark:opacity-20"
          >
            <div className="blur-[106px] h-56 bg-gradient-to-br from-primary to-purple-400 dark:from-blue-700"></div>
            <div className="blur-[106px] h-32 bg-gradient-to-r from-cyan-400 to-sky-300 dark:to-indigo-600"></div>
          </div>
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center relative">
            <h2 className="text-4xl md:text-6xl font-bold font-headline tracking-tight">
              Fast, Reliable Phone Repairs
            </h2>
            <p className="mt-4 max-w-2xl mx-auto text-lg md:text-xl text-muted-foreground">
              Your gadgets are in safe hands. From cracked screens to battery replacements, we do it all with speed and precision.
            </p>
            <div className="mt-8 flex justify-center gap-4">
              <Button size="lg" asChild>
                <Link href="/signup">Book a Repair</Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link href="#services">View Services</Link>
              </Button>
            </div>
          </div>
        </section>

        {/* Why Choose Us Section */}
        <section id="why-us" className="py-16 md:py-24 bg-background">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center">
              <h3 className="text-3xl md:text-4xl font-bold font-headline">Why Choose Us?</h3>
              <p className="mt-2 text-muted-foreground max-w-xl mx-auto">
                We provide top-notch repair services that are trusted by thousands of customers.
              </p>
            </div>
            <div className="mt-12 grid gap-8 md:grid-cols-2 lg:grid-cols-4">
              {features.map((feature, index) => (
                <Card key={index} className="text-center">
                  <CardHeader>
                    <div className="mx-auto bg-primary/10 p-3 rounded-full w-fit">
                        {feature.icon}
                    </div>
                  </CardHeader>
                  <CardContent>
                    <h4 className="text-xl font-bold">{feature.title}</h4>
                    <p className="mt-2 text-muted-foreground">{feature.description}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Services Section */}
        <section id="services" className="py-16 md:py-24 bg-card">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center">
              <h3 className="text-3xl md:text-4xl font-bold font-headline">Our Services</h3>
              <p className="mt-2 text-muted-foreground max-w-xl mx-auto">
                We offer a wide range of repair services for all major brands.
              </p>
            </div>
            <div className="mt-12 grid gap-8 md:grid-cols-2 lg:grid-cols-4">
              {services.map((service) => (
                <Card key={service.name} className="overflow-hidden">
                  <Image src={service.image} alt={service.name} width={600} height={400} className="w-full h-48 object-cover" data-ai-hint={service.hint}/>
                  <CardHeader>
                    <CardTitle>{service.name}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground">{service.description}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-16 md:py-24 bg-background">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h3 className="text-3xl md:text-4xl font-bold font-headline">Ready to Get Your Device Fixed?</h3>
            <p className="mt-2 text-muted-foreground">
              Don't wait! Book your repair online now and get it fixed today.
            </p>
            <div className="mt-8">
              <Button size="lg" asChild>
                <Link href="/signup">
                  Book a Repair Now <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-card border-t">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-6 text-center text-muted-foreground">
          <p>&copy; {new Date().getFullYear()} 4u care. All rights reserved.</p>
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
