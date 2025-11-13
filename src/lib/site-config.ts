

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
      services: {
        title: "Our Core Services",
        subtitle: "We specialize in a wide range of electronic repairs. Here are some of our most requested services.",
        tabs: {
          screen: {
            title: "Cracked Screen Replacement",
            description: "Don't let a shattered screen ruin your day. We provide quick and affordable screen replacements for all major phone and tablet brands, using only high-quality parts.",
            features: [
              "OEM-quality replacement screens",
              "Same-day service available",
              "Includes a 90-day warranty",
            ],
            imageUrl: "https://picsum.photos/seed/screen/600/400",
            imageAlt: "Screen Repair"
          },
          battery: {
            title: "Expert Battery Replacement",
            description: "Is your device dying too quickly? A new battery can restore its life. We offer fast battery replacement services to get you back to full power in no time.",
            features: [
              "High-capacity, certified batteries",
              "Professional installation",
              "Improves performance and longevity",
            ],
            imageUrl: "https://picsum.photos/seed/battery/600/400",
            imageAlt: "Battery Replacement"
          },
          water: {
            title: "Water Damage Restoration",
            description: "Accidents happen. If your device took a dive, turn it off immediately and bring it to us. Our diagnostic and cleaning process can often save water-damaged electronics.",
            features: [
              "Advanced ultrasonic cleaning",
              "Component-level diagnostics",
              "High success rate for recovery",
            ],
            imageUrl: "https://picsum.photos/seed/water/600/400",
            imageAlt: "Water Damage"
          },
        },
      },
    },
    contact: {
      email: "contact@4ucare.com",
      phone: "1-800-555-4CARE",
      address: "123 Repair Rd, Tech City, 12345",
      socials: {
        facebook: "https://facebook.com/your-page",
        instagram: "https://instagram.com/your-profile",
        linkedin: "https://linkedin.com/company/your-company",
        twitter: "https://twitter.com/your-handle",
      }
    },
    footer: {
        description: "Your trusted partner in electronic device repair. We are committed to providing high-quality service with a quick turnaround, ensuring your technology works as hard as you do.",
        links: [
        "Privacy Policy",
        "Terms of Service"
      ],
    },
    legal: {
      privacyPolicy: "Your privacy is important to us. It is 4uCare's policy to respect your privacy regarding any information we may collect from you across our website...",
      termsOfService: "By accessing the website at https://4ucare.com, you are agreeing to be bound by these terms of service, all applicable laws and regulations...",
    }
  };
  
  export type SiteConfig = typeof siteConfig;
  
    

    

