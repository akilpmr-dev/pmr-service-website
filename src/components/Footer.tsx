import Logo from "./Logo";
import { navLinks, site } from "@/config/site";
import { integration } from "@/config/integration";
import RegisterButton from "./registration/RegisterButton";

export default function Footer() {
  return (
    <footer className="relative mt-12 border-t border-white/8 pt-16">
      <div className="mx-auto grid max-w-7xl gap-12 px-6 pb-12 md:grid-cols-3">
        <div>
          <Logo />
          <p className="mt-5 text-sm leading-relaxed text-slate-400">{site.description}</p>
        </div>
        <div>
          <p className="font-display font-semibold text-white">Quick links</p>
          <ul className="mt-5 space-y-3 text-sm">
            {navLinks.map((l) => (
              <li key={l.href}><a href={l.href} className="text-slate-400 hover:text-white">{l.label}</a></li>
            ))}
          </ul>
        </div>
        <div>
          <p className="font-display font-semibold text-white">Register</p>
          <ul className="mt-5 space-y-3 text-sm">
            <li><RegisterButton type="retailer" label="Retailer" arrow={false} className="text-slate-400 hover:text-white" /></li>
            <li><RegisterButton type="distributor" label="Distributor" arrow={false} className="text-slate-400 hover:text-white" /></li>
            <li><RegisterButton type="super_distributor" label="Super Distributor" arrow={false} className="text-slate-400 hover:text-white" /></li>
            <li><a href="#status" className="text-slate-400 hover:text-white">Check registration status</a></li>
            {integration.loginUrl && (
              <li><a href={integration.loginUrl} className="text-slate-400 hover:text-white">Partner login</a></li>
            )}
          </ul>
        </div>
      </div>
      <div className="border-t border-white/8">
        <div className="mx-auto flex max-w-7xl flex-col items-center gap-2 px-6 py-6 text-center text-xs text-slate-500 sm:flex-row sm:justify-between sm:text-left">
          <p>© {site.copyrightYear} {site.name}. All rights reserved.</p>
          <p className="tracking-[0.12em] text-slate-500">
            BUILD BY{" "}
            <a
              href="https://www.instagram.com/akil_pmr/"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-indigo-300 transition-colors hover:text-white"
            >
              AKIL_PMR
              <span className="sr-only"> (Instagram, opens in a new tab)</span>
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
