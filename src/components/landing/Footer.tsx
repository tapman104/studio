
import { SiteConfig } from "@/lib/site-config"
import Link from "next/link"
import { Smartphone } from "lucide-react";

export function Footer({ config }: { config: SiteConfig }) {
    return (
        <footer id="about" className="bg-brand-dark-blue text-brand-light-gray pt-16 pb-8">
            <div className="container mx-auto px-6">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-8">
                    <div className="lg:col-span-1 space-y-4">
                        <Link href="/" className="text-2xl font-serif font-bold flex items-center gap-2 text-white">
                            <Smartphone />
                            {config.general.siteTitle.split(' ')[0]}
                        </Link>
                        <p className="max-w-md text-sm text-gray-400">{config.footer.description}</p>
                        <div dangerouslySetInnerHTML={{ __html: config.footer.socialsColumn }} />
                    </div>

                    {/* About Column */}
                    {config.footer.aboutColumn && (
                         <div dangerouslySetInnerHTML={{ __html: config.footer.aboutColumn }} />
                    )}

                    {/* Contact Column */}
                    <div>
                        <h5 className="text-lg font-bold text-white mb-4 font-serif">Contact</h5>
                        <ul className="space-y-2 text-sm">
                            <li><a href={`mailto:${config.contact.email}`} className="text-gray-400 hover:text-white transition-colors">{config.contact.email}</a></li>
                            <li><span className="text-gray-400">{config.contact.phone}</span></li>
                            <li><span className="text-gray-400">{config.contact.address}</span></li>
                        </ul>
                    </div>
                    
                    {/* Legal Column */}
                    {config.footer.legalColumn && (
                        <div dangerouslySetInnerHTML={{ __html: config.footer.legalColumn }} />
                    )}

                </div>
                <div className="border-t border-brand-steel-blue pt-6 text-center text-sm text-gray-500">
                    <p>&copy; {new Date().getFullYear()} {config.general.siteTitle}. All Rights Reserved.</p>
                    <p className="mt-1">Developed by a Gemini Prototype.</p>
                </div>
            </div>
        </footer>
    )
}
