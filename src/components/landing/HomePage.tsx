
'use client';

import { AuthProvider } from '@/hooks/use-auth';
import { SiteConfig } from '@/lib/site-config';
import { Header } from './Header';
import { Footer } from './Footer';
import * as LucideIcons from 'lucide-react';
import { createElement } from 'react';

function HomePageContent({ config }: { config: SiteConfig }) {

  return (
    <div className="bg-brand-light-gray text-brand-dark-blue">
      <Header config={config} />
      <main>
        <section id="hero" className="relative h-screen w-full flex items-center justify-center overflow-hidden bg-brand-dark-blue">
            <div className="hero-content text-center text-brand-white p-4 relative z-10">
                <h1 className="text-5xl md:text-7xl font-bold mb-4 animate-fade-in-down font-serif">{config.homepage.hero.title}</h1>
                <p className="text-lg md:text-xl max-w-2xl mx-auto text-brand-light-gray animate-fade-in-up">{config.homepage.hero.subtitle}</p>
                <a href="/login" className="mt-8 inline-block bg-brand-slate-blue hover:bg-brand-steel-blue text-white font-bold py-3 px-8 rounded-lg transition-all duration-300 shadow-lg transform hover:scale-105 animate-fade-in-up delay-200" style={{animationDelay: '200ms'}}>{config.homepage.hero.cta}</a>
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

    <Footer config={config} />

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
