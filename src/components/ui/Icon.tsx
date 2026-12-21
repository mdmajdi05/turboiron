import type { ReactNode, SVGProps } from "react";

import type { IconName } from "@/types";

const paths: Partial<Record<IconName, ReactNode>> = {
  "arrow-right": <path d="M5 12h14m-7-7 7 7-7 7" />,
  "arrow-up-right": <path d="M7 17 17 7M7 7h10v10" />,
  bot: <><rect x="4" y="8" width="16" height="12" rx="3"/><path d="M12 4v4M9 13h.01M15 13h.01M9 17h6M2 12h2m16 0h2"/><circle cx="12" cy="3" r="1"/></>,
  search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>,
  menu: <><path d="M4 7h16M4 12h16M4 17h16" /></>,
  x: <><path d="m6 6 12 12M18 6 6 18" /></>,
  "chevron-down": <path d="m6 9 6 6 6-6" />,
  "chevron-left": <path d="m14 18-6-6 6-6" />,
  "chevron-right": <path d="m10 18 6-6-6-6" />,
  "chevron-up": <path d="m6 15 6-6 6 6" />,
  "search-x": <><circle cx="10.8" cy="10.8" r="7.2"/><path d="m16.2 16.2 4.3 4.3M8.5 8.5l4.6 4.6m0-4.6-4.6 4.6"/></>,
  filter: <><path d="M4 6h16M7 12h10m-7 6h4" /><circle cx="8" cy="6" r="1.5" /><circle cx="15" cy="12" r="1.5" /><circle cx="11" cy="18" r="1.5" /></>,
  check: <path d="m5 12 4 4L19 6" />,
  "check-circle": <><circle cx="12" cy="12" r="9" /><path d="m8 12 2.5 2.5L16 9" /></>,
  "shield-check": <><path d="M12 3 19 6v5c0 5-3 8-7 10-4-2-7-5-7-10V6l7-3Z" /><path d="m9 12 2 2 4-4" /></>,
  "file-search": <><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h7" /><path d="M14 2v6h6M14 2l6 6" /><circle cx="17" cy="17" r="3" /><path d="m19.2 19.2 2 2" /></>,
  "building-2": <><path d="M4 21V5l8-3 8 3v16M8 9h2m4 0h2M8 13h2m4 0h2M8 17h2m4 0h2M2 21h20" /></>,
  phone: <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.4 19.4 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 2 .7 3a2 2 0 0 1-.5 2.1L8 10.1a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.5c1 .3 2 .6 3 .7a2 2 0 0 1 1.6 1.9Z" />,
  mail: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></>,
  "message-circle": <><path d="M21 11.5a8.5 8.5 0 0 1-12.4 7.6L3 21l1.9-5.6A8.5 8.5 0 1 1 21 11.5Z" /><path d="M8 11h8M8 15h5" /></>,
  "external-link": <><path d="M14 4h6v6m0-6-9 9" /><path d="M18 13v5a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h5" /></>,
  clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  package: <><path d="m12 3 9 5-9 5-9-5 9-5Z" /><path d="M3 8v9l9 5 9-5V8M12 13v9" /></>,
  clipboard: <><rect x="5" y="4" width="14" height="17" rx="2" /><path d="M9 4V2h6v2M8 10h8M8 14h8M8 18h5" /></>,
  wrench: <path d="M14.7 6.3a5 5 0 0 0-6.4 6.4L3 18l3 3 5.3-5.3a5 5 0 0 0 6.4-6.4L14 13l-3-3 3.7-3.7Z" />,
  gauge: <><path d="M4.5 19a9 9 0 1 1 15 0" /><path d="m12 13 4-4M12 18v.1" /></>,
  loader: <><path d="M12 2v4m0 12v4m10-10h-4M6 12H2m17.1-7.1-2.8 2.8M7.7 16.3l-2.8 2.8m14.2 0-2.8-2.8M7.7 7.7 4.9 4.9" /></>,
  send: <><path d="m22 2-7 20-4-9-9-4Z" /><path d="M22 2 11 13" /></>,
  "book-open": <><path d="M12 7v14M3 18V5a2 2 0 0 1 2-2h3a4 4 0 0 1 4 4 4 4 0 0 1 4-4h3a2 2 0 0 1 2 2v13h-5a4 4 0 0 0-4 3 4 4 0 0 0-4-3H3Z" /></>,
  "map-pin": <><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.5" /></>,
  plus: <><path d="M12 5v14M5 12h14" /></>,
  minus: <path d="M5 12h14" />,
  settings: <><circle cx="12" cy="12" r="3" /><path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.7a8 8 0 0 1-1.7 1l-.3 1.8h-2.8l-.3-1.8a8 8 0 0 1-1.7-1l-1.7.7-1.4-2.4 1.4-1.1a7 7 0 0 1 0-2l-1.4-1.1 1.4-2.4 1.7.7a8 8 0 0 1 1.7-1l.3-1.8h2.8l.3 1.8a8 8 0 0 1 1.7 1l1.7-.7 1.4 2.4-1.4 1.1a7 7 0 0 1 0 2Z" /></>,
  download: <><path d="M12 3v12m-5-5 5 5 5-5" /><path d="M5 17v4h14v-4" /></>,
  factory: <><path d="M3 21V9l6 3V9l6 3V5l6 3v13H3Z" /><path d="M7 17h2m3 0h2m3 0h2" /></>,
  layers: <><path d="m12 3 9 5-9 5-9-5 9-5Z" /><path d="m3 12 9 5 9-5M3 16l9 5 9-5" /></>,
  "arrow-up": <path d="M12 19V5m-7 7 7-7 7 7" />,
  activity: <><path d="M3 12h4l3-8 4 16 3-8h4" /></>,
  zap: <path d="m13 2-3 9h7l-6 11 2-9H6l7-11Z" />,
  bolt: <path d="m13 2-3 9h7l-6 11 2-9H6l7-11Z" />,
  workflow: <><rect x="3" y="4" width="6" height="6" rx="1"/><rect x="15" y="14" width="6" height="6" rx="1"/><path d="M9 7h3a3 3 0 0 1 3 3v4M12 17h3"/></>,
  "scan-search": <><path d="M4 8V5a1 1 0 0 1 1-1h3m8 0h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3"/><circle cx="10.5" cy="10.5" r="3.5"/><path d="m13 13 3 3"/></>,
  database: <><ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/></>,
  info: <><circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8h.01"/></>,
  radio: <><rect x="3" y="7" width="18" height="13" rx="2"/><path d="m7 7 9-4M7 12h.01M11 12h.01M15 12h.01M7 16h10"/></>,
  refresh: <><path d="M20 7v5h-5M4 17v-5h5" /><path d="M5.6 9A7 7 0 0 1 18 6l2 6M4 12l2 6a7 7 0 0 0 12.4-3" /></>,
  "circle-help": <><circle cx="12" cy="12" r="9" /><path d="M9.6 9a2.5 2.5 0 1 1 4.3 1.7c-1.2 1.1-1.9 1.5-1.9 3M12 17h.01" /></>,
  "file-check": <><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" /><path d="M14 2v6h6m-11 5 2 2 4-4" /></>,
  "list-filter": <><path d="M4 6h16M7 12h10m-7 6h4" /></>,
  shield: <path d="M12 3 19 6v5c0 5-3 8-7 10-4-2-7-5-7-10V6l7-3Z" />,
  "file-text": <><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"/><path d="M14 2v6h6M8 13h8M8 17h8"/></>,
  gear: <><circle cx="12" cy="12" r="3"/><path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.7a8 8 0 0 1-1.7 1l-.3 1.8h-2.8l-.3-1.8a8 8 0 0 1-1.7-1l-1.7.7-1.4-2.4 1.4-1.1a7 7 0 0 1 0-2l-1.4-1.1 1.4-2.4 1.7.7a8 8 0 0 1 1.7-1l.3-1.8h2.8l.3 1.8a8 8 0 0 1 1.7 1l1.7-.7 1.4 2.4-1.4 1.1a7 7 0 0 1 0 2Z"/></>,
  truck: <><path d="M3 6h11v12H3zM14 10h4l3 3v5h-7"/><circle cx="7.5" cy="18" r="2"/><circle cx="17.5" cy="18" r="2"/></>,
  turbine: <><circle cx="12" cy="12" r="2.5"/><path d="M12 9.5c-1.5-3.5-1.2-5.5 1.2-7 2.4 3 .9 5.6-1.2 7ZM14.5 12c3.7-.6 5.6.2 6.5 3-3.5 1.6-5.5-.3-6.5-3ZM12 14.5c.6 3.7-.2 5.6-3 6.5-1.6-3.5.3-5.5 3-6.5ZM9.5 12c-3.7.6-5.6-.2-6.5-3 3.5-1.6 5.5.3 6.5 3Z"/></>,
  valve: <><path d="M3 12h18M12 4v16M6 6l6 6-6 6M18 6l-6 6 6 6"/><circle cx="12" cy="12" r="2"/></>,
  quote: <><path d="M5 5h5v6H4v-3a3 3 0 0 1 3-3ZM14 5h5v6h-6v-3a3 3 0 0 1 3-3Z"/><path d="M4 11c0 4-1 6-3 8m15-8c0 4-1 6-3 8"/></>,
  anchor: <><circle cx="12" cy="5" r="2.5"/><path d="M12 7.5V21M5 12H2m3 0a7 7 0 0 0 14 0m0 0h3M12 14l-4 4m4-4 4 4"/></>,
  "badge-check": <><path d="M12 3 15 5l4-.2.8 3.8 2.2 3.4-2.2 3.4-.8 3.8-4-.2-3 2-3-2-4 .2-.8-3.8L2 12l2.2-3.4L5 4.8l4 .2 3-2Z"/><path d="m8 12 2.5 2.5L16 9"/></>,
  cpu: <><rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9 2v4m6-4v4M9 18v4m6-4v4M2 9h4m-4 6h4m12-6h4m-4 6h4M9 9h6v6H9z"/></>,
  flame: <path d="M12 22c4.4 0 7-3 7-7 0-3-1.6-5.1-4.5-8-.2 2.2-1.3 3.6-2.5 4.5C12.2 7.2 10.7 4.7 8 2 8.4 6.5 5 9.1 5 14c0 4.8 2.8 8 7 8Z"/>,
  fuel: <><rect x="4" y="4" width="12" height="17" rx="2"/><path d="M7 8h6v5H7zm9 1h2l2 3v6a2 2 0 0 1-4 0v-5"/></>,
  globe: <><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/></>,
  hash: <path d="M5 9h14M4 15h14M10 3 8 21m8-18-2 18"/>,
  pipette: <><path d="m4 20 9-9m-1-7 8 8m-5-11 8 8M5 19l-2 2m5-5 4 4m-5-7 4 4"/><path d="m12 4 3-3 8 8-3 3"/></>,
  plane: <path d="m2 16 20-5-7-3-3-7-2 1 1 7-6 3-3-2-2 1 3 5-1 2Z"/>,
  rotate: <><path d="M20 7v5h-5M4 17v-5h5"/><path d="M5.6 9A7 7 0 0 1 18 6l2 6M4 12l2 6a7 7 0 0 0 12.4-3"/></>,
  sliders: <><path d="M4 6h16M4 12h16M4 18h16"/><circle cx="8" cy="6" r="2"/><circle cx="15" cy="12" r="2"/><circle cx="10" cy="18" r="2"/></>,
  thermometer: <><path d="M14 14.8V5a2 2 0 0 0-4 0v9.8a4 4 0 1 0 4 0Z"/><path d="M12 12v5"/></>,
};

export function Icon({ name, size = 18, strokeWidth = 1.75, className, ...props }: SVGProps<SVGSVGElement> & { name: IconName; size?: number; strokeWidth?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={className}
      {...props}
    >
      {paths[name] ?? paths.package}
    </svg>
  );
}
