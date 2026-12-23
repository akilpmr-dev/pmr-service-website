"use client";

import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import Logo from "./Logo";
import { navLinks } from "@/config/site";
import { integration } from "@/config/integration";

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <nav
        className={`border-b transition-[background-color,box-shadow,border-color,backdrop-filter] duration-500 ease-out ${
          scrolled ? "glass border-white/10 shadow-xl shadow-black/30" : "border-transparent bg-transparent"
        }`}
      >
        <div className={`mx-auto flex max-w-7xl items-center justify-between px-6 transition-[padding] duration-500 ease-out ${scrolled ? "py-2.5" : "py-3.5"}`}>
          <Logo />
          <ul className="hidden items-center gap-4 xl:gap-8 lg:flex">
            {navLinks.map((l) => (
              <li key={l.href}>
                <a
                  href={l.href}
                  className="relative text-sm font-medium text-slate-300 transition-colors hover:text-white after:absolute after:-bottom-1 after:left-0 after:h-0.5 after:w-0 after:rounded-full after:bg-brand-gradient after:transition-all hover:after:w-full"
                >
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
          <div className="hidden items-center gap-3 lg:flex">
            {integration.loginUrl && (
              <a href={integration.loginUrl} className="rounded-full px-4 py-2 text-sm font-semibold text-slate-200 transition hover:text-white">
                Login
              </a>
            )}
            <a
              href="#register"
              className="btn bg-brand-gradient rounded-full px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-600/30 hover:shadow-indigo-500/50 hover:brightness-110"
            >
              Register now
            </a>
          </div>
          <button
            className="rounded-lg p-2 text-slate-200 lg:hidden"
            onClick={() => setOpen((o) => !o)}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
          >
            {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
        <div
          className={`overflow-hidden transition-[max-height] duration-300 lg:hidden ${open ? "max-h-[34rem]" : "max-h-0"}`}
        >
          <div className="glass mx-4 mb-4 rounded-2xl p-4">
            {navLinks.map((l) => (
              <a key={l.href} href={l.href} onClick={() => setOpen(false)} className="block rounded-lg px-3 py-2.5 text-slate-200 hover:bg-white/5">
                {l.label}
              </a>
            ))}
            <div className={`mt-3 grid gap-3 ${integration.loginUrl ? "grid-cols-2" : "grid-cols-1"}`}>
              {integration.loginUrl && (
                <a href={integration.loginUrl} className="rounded-full border border-white/15 py-2.5 text-center text-sm font-semibold text-white">
                  Login
                </a>
              )}
              <a href="#register" onClick={() => setOpen(false)} className="bg-brand-gradient rounded-full py-2.5 text-center text-sm font-semibold text-white">
                Register
              </a>
            </div>
          </div>
        </div>
      </nav>
    </header>
  );
}
