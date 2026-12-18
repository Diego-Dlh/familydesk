"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const tabs = [
  { href: "/", label: "Lo mío", icon: IconHome },
  { href: "/todos", label: "Todos", icon: IconList },
  { href: "/nuevo", label: "Nuevo", icon: null },
  { href: "/mercado", label: "Mercado", icon: IconCart },
  { href: "/familia", label: "Familia", icon: IconPeople },
];

/** Barra inferior al alcance del pulgar, con el botón "+" grande al centro. */
export function TabBar({ marketCount = 0 }: { marketCount?: number }) {
  const path = usePathname();
  if (path === "/nuevo") return null;

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-40 border-t border-separator/60 bg-card/85 backdrop-blur-xl"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <ul className="mx-auto flex max-w-lg items-end justify-around px-2 pt-1.5 pb-1">
        {tabs.map((tab) => {
          const active = tab.href === "/" ? path === "/" : path.startsWith(tab.href);
          if (!tab.icon) {
            return (
              <li key={tab.href} className="-mt-6">
                <Link
                  href={tab.href}
                  aria-label="Nuevo pendiente"
                  className="pressable flex h-16 w-16 items-center justify-center rounded-full bg-tint text-white shadow-lg shadow-tint/40"
                >
                  <svg viewBox="0 0 24 24" className="h-8 w-8" fill="none" stroke="currentColor" strokeWidth={2.8}>
                    <path d="M12 5v14M5 12h14" strokeLinecap="round" />
                  </svg>
                </Link>
              </li>
            );
          }
          const Icon = tab.icon;
          return (
            <li key={tab.href}>
              <Link
                href={tab.href}
                className={`pressable flex min-w-14 flex-col items-center gap-0.5 py-1 text-[11px] font-medium ${
                  active ? "text-tint" : "text-secondary"
                }`}
                aria-current={active ? "page" : undefined}
              >
                <span className="relative">
                  <Icon filled={active} />
                  {tab.href === "/mercado" && marketCount > 0 && (
                    <span
                      className="absolute -top-1 -right-2.5 min-w-[18px] rounded-full bg-danger px-1 text-center text-[11px] leading-[18px] font-bold text-white"
                      aria-label={`${marketCount} por comprar`}
                    >
                      {marketCount > 99 ? "99+" : marketCount}
                    </span>
                  )}
                </span>
                {tab.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

function IconHome({ filled }: { filled: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className="h-7 w-7" fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth={1.8}>
      <path d="M3.5 10.5L12 3.5l8.5 7V20a1 1 0 0 1-1 1h-5v-6h-5v6h-5a1 1 0 0 1-1-1z" strokeLinejoin="round" />
    </svg>
  );
}

function IconList({ filled }: { filled: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth={filled ? 2.4 : 1.8}>
      <path d="M9 6h11M9 12h11M9 18h11" strokeLinecap="round" />
      <circle cx="4.5" cy="6" r="1.3" fill="currentColor" />
      <circle cx="4.5" cy="12" r="1.3" fill="currentColor" />
      <circle cx="4.5" cy="18" r="1.3" fill="currentColor" />
    </svg>
  );
}

function IconPeople({ filled }: { filled: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className="h-7 w-7" fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth={1.8}>
      <circle cx="9" cy="8" r="3.5" />
      <path d="M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6z" strokeLinejoin="round" />
      <circle cx="17" cy="9" r="2.6" />
      <path d="M16.5 14.2c3 .2 5 2.3 5 5.3h-4" strokeLinejoin="round" />
    </svg>
  );
}

function IconCart({ filled }: { filled: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth={filled ? 2.3 : 1.8}>
      <path d="M2.5 3.5h2.6l2.3 11.2a1.5 1.5 0 0 0 1.5 1.2h8.8a1.5 1.5 0 0 0 1.5-1.1l1.8-6.8H6.2" strokeLinecap="round" strokeLinejoin="round" fill={filled ? "currentColor" : "none"} fillOpacity={filled ? 0.18 : 0} />
      <circle cx="9.5" cy="19.6" r="1.4" fill="currentColor" />
      <circle cx="17.5" cy="19.6" r="1.4" fill="currentColor" />
    </svg>
  );
}
