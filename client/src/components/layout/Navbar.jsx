import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Accessibility, Menu, X, SlidersHorizontal } from "lucide-react";
import Button from "../common/Button";

const links = [
  { href: "/planner", label: "Journey planner" },
  { href: "/safety", label: "Safety" },
  { href: "/#demo", label: "Live demo" },
  { href: "/#how", label: "How it works" },
  { href: "/#users", label: "Who it helps" },
];

export default function Navbar({ onOpenA11y }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const updateScrolled = () => setScrolled(window.scrollY > 8);
    updateScrolled();
    window.addEventListener("scroll", updateScrolled, { passive: true });

    return () => window.removeEventListener("scroll", updateScrolled);
  }, []);

  return (
    <header
      className={`site-header bg-surface border-b border-app sticky top-0 z-40 ${
        scrolled ? "is-scrolled" : ""
      }`}
    >
      <nav
        className="max-w-7xl mx-auto px-5 sm:px-6 py-3 flex items-center justify-between gap-4"
        aria-label="Main navigation"
      >
        <Link to="/" className="flex items-center gap-3" aria-label="Inclusive Mobility home">
          <span className="bg-primary p-2.5 rounded-xl">
            <Accessibility size={24} aria-hidden="true" />
          </span>
          <span className="text-lg font-bold">Inclusive Mobility</span>
        </Link>

        <ul className="hidden lg:flex items-center gap-6 font-medium">
          {links.map((l) => (
            <li key={l.href}>
              <a href={l.href} className="hover:underline underline-offset-4">
                {l.label}
              </a>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-2">
          <Button as={Link} to="/onboarding" className="hidden md:inline-flex">
            Get started
          </Button>
          <Button variant="secondary" onClick={onOpenA11y} aria-haspopup="dialog">
            <SlidersHorizontal size={18} aria-hidden="true" />
            <span className="hidden sm:inline">Accessibility</span>
            <span className="sr-only-live sm:hidden">Accessibility</span>
          </Button>
          <button
            type="button"
            className="lg:hidden p-3 rounded-lg border border-app"
            aria-label={open ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X size={22} aria-hidden="true" /> : <Menu size={22} aria-hidden="true" />}
          </button>
        </div>
      </nav>

      {open && (
        <ul id="mobile-menu" className="lg:hidden border-t border-app px-5 py-3">
          {links.map((l) => (
            <li key={l.href}>
              <a href={l.href} onClick={() => setOpen(false)} className="block py-3 font-medium">
                {l.label}
              </a>
            </li>
          ))}
          <li>
            <Link to="/onboarding" onClick={() => setOpen(false)} className="block py-3 font-semibold">
              Get started
            </Link>
          </li>
        </ul>
      )}
    </header>
  );
}