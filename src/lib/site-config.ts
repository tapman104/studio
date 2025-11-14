

export const siteConfig = {
    general: {
      siteTitle: "4uCare - Professional Device Repair",
      faviconUrl: "/favicon.ico",
    },
    homepage: {
      hero: {
        title: "Expert Care for Your Devices",
        subtitle: "Fast, reliable, and professional repairs for all your electronics. We bring your devices back to life.",
        cta: "Get a Free Quote",
      },
      features: {
        title: "Why Choose Us?",
        subtitle: "We provide top-notch service and quality parts to ensure your devices are in the best hands.",
        items: [
          {
            icon: "FastForward",
            title: "Quick Turnaround",
            description: "Most repairs are completed within the same day, getting you back to what matters most."
          },
          {
            icon: "ShieldCheck",
            title: "Quality Guarantee",
            description: "We stand by our work with a 90-day warranty on all parts and labor."
          },
          {
            icon: "Users",
            title: "Expert Technicians",
            description: "Our certified technicians have years of experience repairing all makes and models."
          }
        ]
      },
      services: {
        title: "Our Core Services",
        subtitle: "We specialize in a wide range of electronic repairs, from cracked screens to battery replacements and water damage.",
      },
      requestRepair: {
        title: "Request a Repair",
        subtitle: "Fill out the form below, and one of our technicians will get back to you with a quote and next steps.",
      }
    },
    contact: {
      email: "contact@4ucare.com",
      phone: "1-800-555-4CARE",
      address: "123 Repair Rd, Tech City, 12345",
      socials: {
        facebook: "https://facebook.com",
        instagram: "https://instagram.com",
        linkedin: "https://linkedin.com",
        twitter: "https://twitter.com",
      }
    },
    footer: {
        description: "Your trusted partner in electronic device repair. We are committed to providing high-quality service with a quick turnaround.",
        aboutColumn: `
<h5 class="text-lg font-bold text-white mb-4 font-serif">About</h5>
<ul class="space-y-2 text-sm">
    <li><a href="#" class="text-gray-400 hover:text-white transition-colors">Our Story</a></li>
    <li><a href="#" class="text-gray-400 hover:text-white transition-colors">Careers</a></li>
    <li><a href="#" class="text-gray-400 hover:text-white transition-colors">Press</a></li>
</ul>
        `,
        contactColumn: `
<h5 class="text-lg font-bold text-white mb-4 font-serif">Contact</h5>
<ul class="space-y-2 text-sm">
    <li><a href="#" class="text-gray-400 hover:text-white transition-colors">Support</a></li>
    <li><a href="#" class="text-gray-400 hover:text-white transition-colors">Locations</a></li>
</ul>
        `,
    },
    legal: {
      privacyPolicy: "Your privacy is important to us. It is 4uCare's policy to respect your privacy regarding any information we may collect from you across our website...",
      termsOfService: "By accessing the website at https://4ucare.com, you are agreeing to be bound by these terms of service, all applicable laws and regulations...",
    }
  };
  
  export type SiteConfig = typeof siteConfig;
  
    

    
