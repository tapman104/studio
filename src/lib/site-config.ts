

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
        legalColumn: `
<h5 class="text-lg font-bold text-white mb-4 font-serif">Legal</h5>
<ul class="space-y-2 text-sm">
    <li><a href="/legal#privacy" class="text-gray-400 hover:text-white transition-colors">Privacy Policy</a></li>
    <li><a href="/legal#terms" class="text-gray-400 hover:text-white transition-colors">Terms & Conditions</a></li>
    <li><a href="/legal#refund" class="text-gray-400 hover:text-white transition-colors">Refund Policy</a></li>
</ul>
        `,
        socialsColumn: `
<div class="flex space-x-4 mt-4">
    <a href="https://facebook.com" target="_blank" rel="noreferrer" class="text-gray-400 hover:text-white">
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="h-6 w-6"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"></path></svg>
    </a>
    <a href="https://instagram.com" target="_blank" rel="noreferrer" class="text-gray-400 hover:text-white">
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="h-6 w-6"><rect width="20" height="20" x="2" y="2" rx="5" ry="5"></rect><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path><line x1="17.5" x2="17.51" y1="6.5" y2="6.5"></line></svg>
    </a>
    <a href="https://twitter.com" target="_blank" rel="noreferrer" class="text-gray-400 hover:text-white">
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="h-6 w-6"><path d="M22 4s-.7 2.1-2 3.4c1.6 1.4 3.3 4.4 3.3 4.4s-1.4 1.4-2.8 1.4c-1.4 0-2.8-1.4-2.8-1.4s-1.4 2.8-4.2 2.8c-2.8 0-4.2-2.8-4.2-2.8s-1.4 1.4-2.8 1.4c-1.4 0-2.8-1.4-2.8-1.4s1.7-3 3.3-4.4c-1.3-1.3-2-3.4-2-3.4s1.4 1.4 2.8 1.4c1.4 0 2.8-1.4 2.8-1.4s1.4 2.8 4.2 2.8c2.8 0 4.2-2.8 4.2-2.8z"></path></svg>
    </a>
    <a href="https://linkedin.com" target="_blank" rel="noreferrer" class="text-gray-400 hover:text-white">
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="h-6 w-6"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"></path><rect width="4" height="12" x="2" y="9"></rect><circle cx="4" cy="4" r="2"></circle></svg>
    </a>
</div>
`
    },
    legal: {
      privacyPolicy: "Your privacy is important to us. It is 4uCare's policy to respect your privacy regarding any information we may collect from you across our website...",
      termsAndConditions: "By accessing the website at https://4ucare.com, you are agreeing to be bound by these terms of service, all applicable laws and regulations...",
      refundPolicy: "Details about our refund policy will be updated here. Please check back later for more information."
    }
  };
  
  export type SiteConfig = typeof siteConfig;
  
    

    
