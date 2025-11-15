
'use client';

import { AuthProvider } from '@/hooks/use-auth';
import { SiteConfig } from '@/lib/site-config';

function HomePageContent({ config }: { config: SiteConfig }) {
  return (
    <div>
      <main>
        {/* Hero Section */}
        <section 
            id="hero-section" 
            className="section"
            dangerouslySetInnerHTML={{ __html: config.homepage.heroHtml }}
        />
        
        {/* Features Section */}
        <section 
            id="features-section" 
            className="section"
            dangerouslySetInnerHTML={{ __html: config.homepage.featuresHtml }}
        />
      </main>

      {/* Footer */}
      <footer 
        id="footer-section" 
        className="footer"
        dangerouslySetInnerHTML={{ __html: config.footer.footerHtml }}
      />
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
