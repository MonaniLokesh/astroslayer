import Link from "next/link";

const links = [
  { href: "/about", label: "About" },
  { href: "/services", label: "Services" },
  { href: "/packages", label: "Packages" },
  { href: "/faq", label: "FAQ" },
  { href: "/contact", label: "Contact" },
];

export function Navbar() {
  return (
    <header className="absolute inset-x-0 top-0 z-40">
      <nav className="mx-auto flex max-w-content items-center justify-between gap-4 px-5 py-5 md:px-8">
        <Link
          href="/"
          className="font-display text-xl tracking-wide text-paper transition-colors hover:text-gold-bright md:text-2xl"
        >
          AstroSlayer
        </Link>
        <ul className="hidden items-center gap-7 md:flex">
          {links.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                className="group relative text-sm tracking-wide text-paper/75 transition-colors hover:text-paper"
              >
                {link.label}
                <span className="absolute -bottom-1 left-0 h-px w-0 bg-gold transition-all duration-300 group-hover:w-full" />
              </Link>
            </li>
          ))}
        </ul>
        <div className="flex items-center gap-3">
          <Link
            href="/services"
            className="text-sm text-paper/70 md:hidden"
          >
            Services
          </Link>
          <Link
            href="/contact"
            className="rounded-sm bg-gold px-4 py-2 text-sm font-medium text-ink transition hover:bg-gold-bright"
          >
            Book
          </Link>
        </div>
      </nav>
    </header>
  );
}
