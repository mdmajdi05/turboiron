"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { useQuote } from "@/components/enquiry/QuoteProvider";
import { Icon } from "@/components/ui/Icon";

export type NavigationItem = { label: string; href: string };

const MEGA_TABS = [
  {
    id: "featured",
    label: "Featured Platforms",
    items: [
      { title: "GE Frame 5 / 6B", desc: "Heavy-duty gas turbine components", href: "/platforms", icon: "cpu" as const },
      { title: "GE Frame 7EA / 9E", desc: "Power generation turbine spares", href: "/platforms", icon: "zap" as const },
      { title: "LM2500 / LM6000", desc: "Aeroderivative gas generator & power turbine", href: "/platforms", icon: "flame" as const },
      { title: "Siemens SGT Series", desc: "Industrial turbine & rotor spares", href: "/platforms", icon: "settings" as const },
      { title: "Solar Turbines", desc: "Centaur, Taurus & Mars platform parts", href: "/platforms", icon: "gauge" as const },
    ],
  },
  {
    id: "categories",
    label: "Turbine Parts & Controls",
    items: [
      { title: "Turbine Parts", desc: "Hot gas path, blades, nozzles & shrouds", href: "/categories/turbine-parts", icon: "flame" as const },
      { title: "Compressors & Pumps", desc: "Rotary, axial & centrifugal assemblies", href: "/categories/compressors-pumps", icon: "settings" as const },
      { title: "Valves & Actuators", desc: "Control, shutoff & servo valves", href: "/categories/valves-actuators", icon: "sliders" as const },
      { title: "Automation & Controls", desc: "PLC modules, relays & control cards", href: "/categories/automation-controls", icon: "cpu" as const },
      { title: "Instrumentation", desc: "Sensors, probes, gauges & transmitters", href: "/categories/instrumentation", icon: "activity" as const },
      { title: "Seals, Filters & Consumables", desc: "Gaskets, O-rings & filter elements", href: "/categories/seals-filters-consumables", icon: "shield-check" as const },
    ],
  },
  {
    id: "brands",
    label: "Parts by Manufacturer",
    items: [
      { title: "GE / General Electric", desc: "Part references by manufacturer", href: "/brands/ge", icon: "factory" as const },
      { title: "Siemens Energy", desc: "Gas turbine & plant spare parts", href: "/brands/siemens", icon: "factory" as const },
      { title: "Honeywell", desc: "Process controls & instrumentation", href: "/brands/honeywell", icon: "factory" as const },
      { title: "Woodward", desc: "Governors, actuators & fuel valves", href: "/brands/woodward", icon: "factory" as const },
      { title: "ABB", desc: "Electrical, drives & automation", href: "/brands/abb", icon: "factory" as const },
      { title: "All 37 Manufacturers", desc: "Browse complete OEM directory", href: "/brands", icon: "layers" as const },
    ],
  },
  {
    id: "tools",
    label: "Smart Procurement Tools",
    items: [
      { title: "All Parts Catalogue", desc: "Search by OEM number, NSN, CAGE or description", href: "/parts", icon: "search" as const },
      { title: "A–Z Parts Directory", desc: "Browse full structured part index", href: "/directory", icon: "list-filter" as const },
      { title: "Sourcing Services", desc: "End-to-end procurement & logistics", href: "/services", icon: "truck" as const },
      { title: "Procurement Guides", desc: "Technical checklists & field notes", href: "/blog", icon: "file-text" as const },
    ],
  },
];

export function Navbar({ items }: { items: NavigationItem[] }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [activeTabId, setActiveTabId] = useState(MEGA_TABS[0].id);
  const { openQuote } = useQuote();
  const activeTab = MEGA_TABS.find((t) => t.id === activeTabId) ?? MEGA_TABS[0];
  return <header className="site-header"><div className="container header-inner">
    <Link href="/" className="brand-lockup" aria-label="TurboIron home" onClick={() => { setMobileOpen(false); setOpenDropdown(null); }}><Image src="/images/turboiron-logo.png" alt="TurboIron" width={228} height={76} sizes="(max-width: 380px) 110px, (max-width: 760px) 164px, (max-width: 900px) 175px, 228px"/></Link>
    <nav className={`primary-nav ${mobileOpen ? "is-open" : ""}`} aria-label="Main navigation">
      {items.map((item) => {
        const active = pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href));
        const hasMegaMenu = item.href === "/parts" || item.href === "/products";
        if (!hasMegaMenu) {
          return <Link key={item.href} href={item.href} className={active ? "nav-link active" : "nav-link"} onClick={() => setMobileOpen(false)}>{item.label}</Link>;
        }
        const isOpen = openDropdown === item.href;
        return (
          <div
            key={item.href}
            className={`nav-dropdown${isOpen ? " is-open" : ""}`}
            onMouseEnter={() => setOpenDropdown(item.href)}
            onMouseLeave={() => setOpenDropdown(null)}
          >
            <div className="nav-dropdown-trigger">
              <Link href={item.href} className={active ? "nav-link active" : "nav-link"} onClick={() => { setMobileOpen(false); setOpenDropdown(null); }}>
                {item.label}
              </Link>
              <button
                type="button"
                className="nav-dropdown-toggle"
                aria-label={`Toggle ${item.label} menu`}
                aria-expanded={isOpen}
                onClick={() => setOpenDropdown(isOpen ? null : item.href)}
              >
                <Icon name="chevron-down" size={14} />
              </button>
            </div>
            <div className="nav-tabbed-menu" role="menu">
              <div className="nav-tabbed-body">
                <div className="nav-tabbed-sidebar" role="tablist" aria-label="Catalogue sections">
                  {MEGA_TABS.map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={activeTab.id === tab.id}
                      className={`nav-tabbed-btn${activeTab.id === tab.id ? " is-active" : ""}`}
                      onMouseEnter={() => setActiveTabId(tab.id)}
                      onClick={() => setActiveTabId(tab.id)}
                    >
                      <span>{tab.label}</span>
                      <Icon name="chevron-right" size={14} />
                    </button>
                  ))}
                </div>
                <div className="nav-tabbed-panel" role="tabpanel">
                  <div className="nav-tabbed-heading">{activeTab.label}</div>
                  <div className="nav-tabbed-grid">
                    {activeTab.items.map((entry) => (
                      <Link
                        key={entry.title}
                        href={entry.href}
                        className="nav-tabbed-item"
                        onClick={() => { setMobileOpen(false); setOpenDropdown(null); }}
                      >
                        <span className="nav-tabbed-icon"><Icon name={entry.icon} size={17} /></span>
                        <span className="nav-tabbed-copy">
                          <strong>{entry.title}</strong>
                          <small>{entry.desc}</small>
                        </span>
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
              <div className="nav-tabbed-footer">
                <span><Icon name="search" size={13} /> Part-number search</span>
                <span><Icon name="layers" size={13} /> Browse by platform</span>
                <span><Icon name="clock" size={13} /> Request-based sourcing</span>
                <span><Icon name="file-text" size={13} /> Documentation requests</span>
              </div>
            </div>
          </div>
        );
      })}
    </nav>
    <div className="header-actions"><button className="button button-primary header-quote" type="button" onClick={() => openQuote()}>Request Quote<Icon name="arrow-right" size={16}/></button><button className="menu-button" type="button" aria-label={mobileOpen ? "Close menu" : "Open menu"} aria-expanded={mobileOpen} onClick={() => setMobileOpen((value) => !value)}><Icon name={mobileOpen ? "x" : "menu"} size={22}/></button></div>
  </div></header>;
}
