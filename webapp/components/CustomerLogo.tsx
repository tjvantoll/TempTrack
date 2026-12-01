import type { ReactNode } from "react";

/**
 * Logos for TempTrack's customers, matched by the name of their Notehub fleet.
 * Each is a rounded badge in the customer's color with a white mark, drawn on
 * a 40×40 grid, so it reads the same in light and dark themes. A fleet with no
 * logo here gets its initials in the same shape.
 */

type Logo = { color: string; mark: ReactNode };

const stroke = { fill: "none", stroke: "#fff", strokeWidth: 2.2, strokeLinecap: "round", strokeLinejoin: "round" } as const;

const LOGOS: Record<string, Logo> = {
  // A globe's meridians.
  "Meridian Cold Chain": {
    color: "#1f6f97",
    mark: (
      <g {...stroke}>
        <circle cx="20" cy="20" r="10.5" />
        <ellipse cx="20" cy="20" rx="4.6" ry="10.5" />
        <path d="M9.5 20h21" />
      </g>
    ),
  },
  // Waves rolling into a harbor.
  "Harborline Refrigerated": {
    color: "#1d3b5c",
    mark: (
      <g {...stroke}>
        <path d="M9 15.5q2.75-3 5.5 0t5.5 0 5.5 0 5.5 0" />
        <path d="M9 21.5q2.75-3 5.5 0t5.5 0 5.5 0 5.5 0" />
        <path d="M9 27.5q2.75-3 5.5 0t5.5 0 5.5 0 5.5 0" />
      </g>
    ),
  },
  // A snowflake.
  "Frostway Carriers": {
    color: "#2f86c9",
    mark: (
      <g {...stroke}>
        <path d="M20 9v22M10.5 14.5l19 11M10.5 25.5l19-11" />
        <path d="M17 11l3 2.5 3-2.5M17 29l3-2.5 3 2.5" />
      </g>
    ),
  },
  // The sun rising over a valley.
  "Sunvale Fresh Freight": {
    color: "#e0861b",
    mark: (
      <g {...stroke}>
        <path d="M13 25a7 7 0 0 1 14 0" />
        <path d="M9 29h22M20 11.5v3M11.5 16.5l2.1 2.1M28.5 16.5l-2.1 2.1" />
      </g>
    ),
  },
  // A star over the Gulf.
  "Gulfstar Perishable Transport": {
    color: "#b8441c",
    mark: (
      <>
        <path
          d="M20 7 L22.23 12.93 L28.56 13.22 L23.61 17.17 L25.29 23.28 L20 19.8 L14.71 23.28 L16.39 17.17 L11.44 13.22 L17.77 12.93 Z"
          fill="#fff"
        />
        <path d="M9 29q2.75-3 5.5 0t5.5 0 5.5 0 5.5 0" {...stroke} />
      </>
    ),
  },
  // Snow-capped peaks.
  "Cascade Provisions Trucking": {
    color: "#2e6a3f",
    mark: (
      <>
        <path d="M6 29 16 12l10 17Z M19 29l8-12 8 12Z" fill="#fff" />
        {/* Snow lines: the peaks' tips, set off by a jagged edge. */}
        <path
          d="M12.8 17.5 16 12l3.2 5.5-1.6-1-1.6 1.2-1.6-1.2Z M24.4 21 27 17l2.6 4-1.3-.8-1.3 1-1.3-1Z"
          fill="#2e6a3f"
          opacity="0.3"
        />
      </>
    ),
  },
  // A keystone with a medical cross.
  "Keystone Pharma Logistics": {
    color: "#6b3fa0",
    mark: (
      <>
        <path d="M11 10h18l-3.5 20h-11Z" fill="#fff" />
        <path d="M20 15v10M15 20h10" stroke="#6b3fa0" strokeWidth="3" strokeLinecap="round" />
      </>
    ),
  },
};

/** "Meridian Cold Chain" → "MC". */
function initials(label: string) {
  const words = label.split(/\s+/).filter((w) => /^[A-Za-z0-9]/.test(w));
  return (words.length > 1 ? words[0][0] + words[1][0] : label.slice(0, 2)).toUpperCase();
}

export function CustomerLogo({ name, size = 40 }: { name: string; size?: number }) {
  const logo = LOGOS[name];
  if (!logo) {
    return (
      <span
        aria-hidden
        className="flex shrink-0 items-center justify-center rounded-lg text-sm font-semibold text-primary"
        style={{ width: size, height: size, background: "color-mix(in srgb, var(--primary) 12%, transparent)" }}
      >
        {initials(name)}
      </span>
    );
  }
  return (
    <svg viewBox="0 0 40 40" width={size} height={size} aria-hidden className="shrink-0">
      <rect width="40" height="40" rx="10" fill={logo.color} />
      {logo.mark}
    </svg>
  );
}
