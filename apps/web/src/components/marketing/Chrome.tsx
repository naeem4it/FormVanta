import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { buttonClass } from "@/components/ui/Button";
import { getCurrentSession } from "@/lib/session";

const NAV = [
  { href: "/#products", label: "Products" },
  { href: "/templates", label: "Templates" },
  { href: "/#features", label: "Features" },
  { href: "/pricing", label: "Pricing" },
];

export async function MarketingHeader() {
  const session = await getCurrentSession();
  return (
    <header className="sticky top-0 z-40 border-b border-line/70 bg-white/85 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5">
        <div className="flex items-center gap-10">
          <Link href="/" aria-label="FormVanta home">
            <Logo />
          </Link>
          <nav className="hidden items-center gap-7 md:flex">
            {NAV.map((n) => (
              <Link key={n.href} href={n.href} className="text-sm font-semibold text-ink-soft transition hover:text-primary">
                {n.label}
              </Link>
            ))}
          </nav>
        </div>
        <div className="flex items-center gap-2">
          {session ? (
            <Link href="/dashboard" className={buttonClass("primary")}>
              My Workspace
            </Link>
          ) : (
            <>
              <Link href="/login" className={buttonClass("ghost")}>
                Log in
              </Link>
              <Link href="/register" className={buttonClass("accent")}>
                Sign up for free
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

const FOOTER = {
  Product: [
    ["Form Builder", "/#products"],
    ["Tables", "/#products"],
    ["Templates", "/templates"],
    ["Pricing", "/pricing"],
  ],
  Solutions: [
    ["Registration", "/templates"],
    ["Surveys", "/templates"],
    ["Payments", "/templates"],
    ["HR & Hiring", "/templates"],
  ],
  Company: [
    ["About", "/"],
    ["Security", "/"],
    ["Privacy", "/"],
    ["Terms", "/"],
  ],
};

export function MarketingFooter() {
  return (
    <footer className="bg-ink text-white/70">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 md:grid-cols-5">
        <div className="md:col-span-2">
          <Logo dark />
          <p className="mt-4 max-w-sm text-sm leading-relaxed">
            Build forms, collect data, accept payments and automate the work that follows — all without writing code.
          </p>
        </div>
        {Object.entries(FOOTER).map(([title, links]) => (
          <div key={title}>
            <h4 className="mb-4 text-sm font-bold text-white">{title}</h4>
            <ul className="space-y-2.5 text-sm">
              {links.map(([label, href]) => (
                <li key={label}>
                  <Link href={href!} className="transition hover:text-white">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-white/10 py-6 text-center text-xs">© {new Date().getFullYear()} FormVanta. All rights reserved.</div>
    </footer>
  );
}
