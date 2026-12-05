import Logo from "./Logo";
import { navLinks, registrationUrls, site } from "@/config/site";

export default function Footer() {
  return (
    <footer className="relative mt-12 border-t border-white/8 pt-16">
      <div className="mx-auto grid max-w-7xl gap-12 px-6 pb-12 md:grid-cols-2 lg:grid-cols-4">
        <div>
          <Logo />
          <p className="mt-5 text-sm leading-relaxed text-slate-400">{site.description}</p>
          <div className="mt-6 flex gap-3">
            {Object.entries(site.social).map(([name, href]) => (
              <a key={name} href={href} aria-label={name} className="grid h-9 w-9 place-items-center rounded-full border border-white/10 text-xs font-semibold uppercase text-slate-400 transition hover:border-indigo-400/50 hover:text-white">
                {name.slice(0, 2)}
              </a>
            ))}
          </div>
        </div>
        <div>
          <h4 className="font-display font-semibold text-white">Quick links</h4>
          <ul className="mt-5 space-y-3 text-sm">
            {navLinks.map((l) => (
              <li key={l.href}><a href={l.href} className="text-slate-400 hover:text-white">{l.label}</a></li>
            ))}
          </ul>
        </div>
        <div>
          <h4 className="font-display font-semibold text-white">Register</h4>
          <ul className="mt-5 space-y-3 text-sm">
            <li><a href={registrationUrls.retailer} className="text-slate-400 hover:text-white">Retailer</a></li>
            <li><a href={registrationUrls.distributor} className="text-slate-400 hover:text-white">Distributor</a></li>
            <li><a href={registrationUrls.superDistributor} className="text-slate-400 hover:text-white">Super Distributor</a></li>
            <li><a href={registrationUrls.login} className="text-slate-400 hover:text-white">Partner login</a></li>
          </ul>
        </div>
        <div>
          <h4 className="font-display font-semibold text-white">Contact</h4>
          <ul className="mt-5 space-y-3 text-sm text-slate-400">
            <li>{site.contact.phone}</li>
            <li>{site.contact.email}</li>
            <li>{site.contact.address}</li>
            <li>{site.contact.hours}</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-6 py-6 text-xs text-slate-500 sm:flex-row">
          <p>© {site.copyrightYear} {site.name}. All rights reserved.</p>
          <div className="flex gap-6">
            <a href="#" className="hover:text-white">Terms</a>
            <a href="#" className="hover:text-white">Privacy</a>
            <a href="#" className="hover:text-white">Refund policy</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
