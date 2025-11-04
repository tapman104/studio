'use client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { CreditCard, History, Package, User } from 'lucide-react';
import Link from 'next/link';


export default function CustomerDashboardPage() {
  const quickLinks = [
    { href: '/customer/profile', icon: User, label: 'My Profile' },
    { href: '/customer/orders', icon: Package, label: 'Order History' },
    { href: '/customer/transactions', icon: History, label: 'Transactions' },
    { href: '/customer/credits', icon: CreditCard, label: 'Credits' },
  ];

  return (
    <div>
      <div className="mb-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight font-headline">My Account</h1>
          <p className="text-muted-foreground">Manage your profile, orders, and credits.</p>
        </div>
      </div>
      
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {quickLinks.map((link) => (
          <Link href={link.href} key={link.href}>
            <Card className="hover:bg-muted/50 transition-colors">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{link.label}</CardTitle>
                <link.icon className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">View</div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
      
    </div>
  );
}
