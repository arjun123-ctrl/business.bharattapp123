"use client";
import Link from "next/link";
import Image from "next/image";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import Logo from "../../../public/Logo.png";

/* ------------ Icons (same) ------------ */
const HomeIcon = ({ active }) =>
  active ? (
    <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
      <path d="M10.707 2.293a1 1 0 00-1.414 0l-7 7A1 1 0 003 11h1v6a1 1 0 001 1h4a1 1 0 001-1v-3h2v3a1 1 0 001 1h4a1 1 0 001-1v-6h1a1 1 0 00.707-1.707l-7-7z" />
    </svg>
  ) : (
    <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 12l2-2m0 0 7-7 7 7m-2 2v7a1 1 0 01-1 1h-3m-6 0H7a1 1 0 01-1-1v-7" />
    </svg>
  );
const OrdersIcon = ({ active }) =>
  active ? (
    <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
      <path d="M7 4h14l-3 8H7z" />
      <circle cx="10" cy="20" r="1" />
      <circle cx="18" cy="20" r="1" />
    </svg>
  ) : (
    <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 3h2l.4 2M7 13h10l3-8H6.4M7 13l-2 9m12-9l2 9M9 22a1 1 0 100-2m9 2a1 1 0 100-2" />
    </svg>
  );
const PlusIcon = ({ active }) =>
  active ? (
    <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
      <path d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" />
    </svg>
  ) : (
    <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
    </svg>
  );
const ListIcon = ({ active }) =>
  active ? (
    <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
      <rect x="3" y="5" width="14" height="2" />
      <rect x="3" y="9" width="14" height="2" />
      <rect x="3" y="13" width="14" height="2" />
    </svg>
  ) : (
    <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
    </svg>
  );
const TicketIcon = ({ active }) =>
  active ? (
    <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
      <path d="M2 6a2 2 0 012-2h12a2 2 0 012 2v2a2 2 0 100 4v2a2 2 0 01-2 2H4a2 2 0 01-2-2v-2a2 2 0 100-4V6z" />
    </svg>
  ) : (
    <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" />
    </svg>
  );

/* Drawer icons helper */
function DrawerIcon({ label }) {
  switch (label) {
    case "Dashboard": return <HomeIcon active />;
    case "Orders": return <OrdersIcon active />;
    case "Add Order": return <PlusIcon active />;
    case "SUB_NP": return <ListIcon active />;
    case "Operation_NP":
    case "Shopify_DB": return <TicketIcon active />;
    default: return <HomeIcon active />;
  }
}

export default function Navbar() {
  const pathname = usePathname();

  const railRef = useRef(null);
  const indicatorRef = useRef(null);
  const itemRefs = useRef([]);

  const items = [
    { label: "Dashboard", href: "/operations/dashboard", Icon: HomeIcon },
    { label: "Orders", href: "/operations/orders", Icon: OrdersIcon },
    { label: "Add Order", href: "/operations/users", Icon: PlusIcon },
    { label: "SUB_NP", href: "/operations/Subscriptionshowandremove", Icon: ListIcon },
    { label: "Operation_NP", href: "/operations/subscriptionremove", Icon: TicketIcon },
    { label: "Shopify_DB", href: "/operations/ShowShopifyOrderDetail", Icon: TicketIcon },
  ];

  const normalize = (p) => (p || "").replace(/\/+$/, "");
  const indexFromPath = (p) => {
    const np = normalize(p);
    const i = items.findIndex((it) => np.startsWith(normalize(it.href)));
    return i === -1 ? 0 : i;
  };

  const [active, setActive] = useState(() => indexFromPath(pathname));
  useEffect(() => setActive(indexFromPath(pathname)), [pathname]);

  const moveIndicator = (index) => {
    const rail = railRef.current;
    const indicator = indicatorRef.current;
    const el = itemRefs.current[index];
    if (!rail || !indicator || !el) return;
    const railRect = rail.getBoundingClientRect();
    const elRect = el.getBoundingClientRect();
    const left = elRect.left - railRect.left;
    const width = elRect.width;
    indicator.style.transform = `translateX(${left}px) translateY(-50%)`;
    indicator.style.width = `${width}px`;
  };

  useLayoutEffect(() => {
    moveIndicator(active);
    const raf = requestAnimationFrame(() => moveIndicator(active));
    const t = setTimeout(() => moveIndicator(active), 200);
    const ro = new ResizeObserver(() => moveIndicator(active));
    railRef.current && ro.observe(railRef.current);
    const onResize = () => moveIndicator(active);
    window.addEventListener("resize", onResize);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(t);
      ro.disconnect?.();
      window.removeEventListener("resize", onResize);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active]);

  return (
    <header className="sticky z-40">
      <div className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-b from-sky-200/40 to-sky-100/0" />
      <nav className="mx-auto max-w-7xl px-3 md:px-6">
        <div className="mt-2 mb-2 flex h-14 items-center justify-between">
          {/* LEFT: mobile hamburger (opens LEFT drawer) + brand */}
          <MobileMenuLeft items={items} />
          <Link
            href="/operations/dashboard"
            className="flex items-center gap-2 rounded-full border border-white/40 bg-white/40 px-3 py-1.5 text-sm font-semibold text-sky-900/90 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.5)] backdrop-blur"
          >
            <span className="inline-grid h-6 w-6 place-items-center rounded-md bg-sky-500/90">
              <Image src={Logo} alt="Bharattapp logo" width={18} height={18} className="h-[18px] w-[18px] object-contain" priority />
            </span>
            <span className="tracking-wide">Bharattapp</span>
          </Link>

          {/* RIGHT: desktop menus */}
          <div className="relative hidden md:flex ml-auto justify-end">
            <div
              ref={railRef}
              className="relative flex items-center gap-2 rounded-full border border-white/50 bg-white/55 px-3 py-2 backdrop-blur-xl shadow-xl"
              style={{ boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.55), 0 10px 28px rgba(30,64,175,0.15)" }}
            >
              <div
                ref={indicatorRef}
                className="pointer-events-none absolute left-0 top-1/2 h-10 -translate-y-1/2 rounded-full bg-white shadow-[0_10px_24px_rgba(30,64,175,0.18)] transition-all duration-300 ease-[cubic-bezier(.2,.8,.2,1)]"
                aria-hidden
                style={{ width: 0 }}
              />
              {items.map((it, i) => {
                const isActive = active === i;
                const color = isActive ? "text-sky-900" : "text-sky-900/80";
                return (
                  <Link
                    key={it.label}
                    href={it.href}
                    ref={(el) => (itemRefs.current[i] = el)}
                    onMouseEnter={() => moveIndicator(i)}
                    onMouseLeave={() => moveIndicator(active)}
                    className={`group relative z-10 rounded-full px-5 py-2.5 text-[15px] font-medium ${color} transition-all duration-200 hover:text-sky-900`}
                  >
                    <span className="flex items-center gap-2">
                      <span className={isActive ? "text-sky-900" : "text-sky-700/70"}>
                        <it.Icon active={isActive} />
                      </span>
                      <span className="relative">
                        {it.label}
                        <span className="absolute -bottom-1 left-0 h-[2px] w-0 rounded-full bg-sky-600/70 transition-all duration-300 group-hover:w-full" />
                      </span>
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </nav>
    </header>
  );
}

/* --------- LEFT slide-in mobile drawer --------- */
function MobileMenuLeft({ items }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => (document.body.style.overflow = prev);
  }, [open]);

  return (
    <>
      {/* Left hamburger (mobile only) */}
      <button
        onClick={() => setOpen((s) => !s)}
        aria-label="Menu"
        className="mr-2 inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/50 bg-white/60 backdrop-blur hover:shadow md:hidden"
      >
        <span className="relative block h-4 w-5">
          <i className={`absolute left-0 top-0 block h-[2px] w-full bg-sky-900 transition-all duration-300 ${open ? "translate-y-[6px] rotate-45" : ""}`} />
          <i className={`absolute left-0 top-1/2 block h-[2px] w-full -translate-y-1/2 bg-sky-900 transition-opacity duration-300 ${open ? "opacity-0" : "opacity-100"}`} />
          <i className={`absolute left-0 bottom-0 block h-[2px] w-full bg-sky-900 transition-all duration-300 ${open ? "-translate-y-[6px] -rotate-45" : ""}`} />
        </span>
      </button>

      {/* Overlay (mobile only) */}
      <div
        onClick={() => setOpen(false)}
        className={`fixed inset-0 md:hidden transition-opacity duration-300 ${
          open ? "z-[2147483000] opacity-100 pointer-events-auto bg-black/30 backdrop-blur-sm" : "z-[-1] opacity-0 pointer-events-none"
        }`}
      />

      {/* Drawer from LEFT */}
      <aside
        role="dialog"
        aria-modal="true"
        className={`fixed left-0 top-0 md:hidden h-dvh w-72 max-w-[85vw] bg-white/90 backdrop-blur-xl shadow-2xl transition-transform duration-300 ${
          open ? "z-[2147483001] translate-x-0" : "z-[2147483001] -translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between border-b p-4">
          <span className="text-lg font-bold text-sky-900">Menu</span>
          <button
            onClick={() => setOpen(false)}
            className="rounded-full border border-sky-200 px-3 py-1 text-sky-800 hover:shadow"
          >
            Close
          </button>
        </div>

        <nav className="space-y-2 p-4">
          {items.map((it) => (
            <Link
              key={it.label}
              href={it.href}
              onClick={() => setOpen(false)}
              className="group flex items-center justify-between rounded-xl border border-sky-100 bg-white px-4 py-3 text-[15px] font-semibold text-sky-900 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md"
            >
              <span className="flex items-center gap-3">
                <span className="text-sky-700/80 group-hover:text-sky-900">
                  <DrawerIcon label={it.label} />
                </span>
                {it.label}
              </span>
              <span className="h-2 w-2 rounded-full bg-sky-400 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
            </Link>
          ))}
        </nav>
      </aside>
    </>
  );
}
