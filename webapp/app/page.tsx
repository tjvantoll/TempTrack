import Link from "next/link";
import { redirect } from "next/navigation";
import { ErrorNotice, SetupNotice } from "@/components/ErrorNotice";
import { deviceHref, fleetHref } from "@/lib/device-url";
import {
  NotehubApiError,
  NotehubConfigError,
  fetchFleetAlerts,
  listDevices,
  listFleets,
  type DeviceSummary,
  type FleetSummary,
} from "@/lib/notehub";
import { formatRelative } from "@/lib/time-ranges";

export const dynamic = "force-dynamic";

/** A device counts as reporting if Notehub heard from it this recently. */
const REPORTING_MS = 60 * 60 * 1000;
const ALERT_WINDOW_SEC = 24 * 3600;

type FleetCard = FleetSummary & {
  devices: number;
  reporting: number;
  /** Null when the alert request failed. */
  alerts: number | null;
  lastActivityMs: number | null;
};

/**
 * Every fleet in the project, one card each — TempTrack's customers. Three
 * requests in all, whatever the fleet count: fleets, devices, and one day of
 * alerts across the project.
 */
export default async function FleetsPage({ searchParams }: PageProps<"/">) {
  const query = await searchParams;

  // Links from before the fleet view picked a device with `?device=`.
  const legacyDevice = Array.isArray(query.device) ? query.device[0] : query.device;
  if (legacyDevice) redirect(deviceHref(legacyDevice));

  let fleets: FleetSummary[];
  let devices: DeviceSummary[];
  try {
    [fleets, devices] = await Promise.all([listFleets(), listDevices()]);
  } catch (error) {
    if (error instanceof NotehubConfigError) return <SetupNotice message={error.message} />;
    if (error instanceof NotehubApiError) {
      return <ErrorNotice title="Could not reach Notehub" message={error.message} />;
    }
    throw error;
  }

  const cards = await summarize(fleets, devices);

  if (!cards.length) {
    return (
      <ErrorNotice
        title="No fleets in this project"
        message="Notehub returned no fleets for this project UID."
        hint="Check that NOTEHUB_PROJECT_UID points at the project your TempTrack devices report into."
      />
    );
  }

  const total = cards.reduce((n, c) => n + c.devices, 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-ink">Fleets</h1>
        <p className="text-sm text-muted">
          {cards.length === 1 ? "1 fleet" : `${cards.length} fleets`} ·{" "}
          {total === 1 ? "1 device" : `${total.toLocaleString()} devices`}
        </p>
      </div>

      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((card) => (
          <li key={card.uid}>
            <Link
              href={fleetHref(card.uid)}
              // Prefetching renders the fleet page, which costs Notehub
              // requests against a small, shared rate limit.
              prefetch={false}
              className="flex h-full flex-col gap-4 rounded-xl border border-line bg-surface p-5 shadow-[0_1px_2px_rgba(31,49,64,0.04)] transition-colors hover:border-primary/50 hover:bg-surface-alt"
            >
              <div className="flex items-center gap-3">
                <span
                  aria-hidden
                  className="flex size-10 shrink-0 items-center justify-center rounded-lg text-sm font-semibold text-primary"
                  style={{ background: "color-mix(in srgb, var(--primary) 12%, transparent)" }}
                >
                  {initials(card.label)}
                </span>
                <div className="min-w-0">
                  <h2 className="truncate font-semibold text-ink">{card.label}</h2>
                  <p className="text-sm text-muted">
                    {card.devices === 1 ? "1 device" : `${card.devices} devices`}
                  </p>
                </div>
              </div>

              <dl className="mt-auto grid grid-cols-2 gap-3 border-t border-line pt-4 text-sm">
                <div>
                  <dt className="text-xs text-muted">Reporting</dt>
                  <dd className="tnum text-ink">
                    {card.devices ? `${card.reporting} of ${card.devices}` : "—"}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-muted">Alerts, last 24 hr</dt>
                  <dd className="tnum" style={{ color: card.alerts ? "var(--alert-ink)" : "var(--text)" }}>
                    {card.alerts ?? "—"}
                  </dd>
                </div>
                <div className="col-span-2">
                  <dt className="text-xs text-muted">Last activity</dt>
                  <dd className="text-ink">
                    {card.lastActivityMs !== null ? formatRelative(card.lastActivityMs) : "Never"}
                  </dd>
                </div>
              </dl>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * Each fleet's card. Alerts are a nice-to-have here; if that request fails the
 * cards stand without them.
 */
async function summarize(fleets: FleetSummary[], devices: DeviceSummary[]): Promise<FleetCard[]> {
  const now = Date.now();
  const nowSec = Math.ceil(now / 1000);
  const alerts = await fetchFleetAlerts({ startSec: nowSec - ALERT_WINDOW_SEC, endSec: nowSec }).catch(() => null);
  return fleets.map((fleet) => {
    const members = devices.filter((d) => d.fleetUids.includes(fleet.uid));
    const activity = members
      .map((d) => (d.lastActivity ? Date.parse(d.lastActivity) : NaN))
      .filter((ms) => !Number.isNaN(ms));
    return {
      ...fleet,
      devices: members.length,
      reporting: activity.filter((ms) => now - ms <= REPORTING_MS).length,
      alerts: alerts ? members.reduce((n, d) => n + (alerts.get(d.uid)?.length ?? 0), 0) : null,
      lastActivityMs: activity.length ? Math.max(...activity) : null,
    };
  });
}

/** "Meridian Cold Chain" → "MC". */
function initials(label: string) {
  const words = label.split(/\s+/).filter((w) => /^[A-Za-z0-9]/.test(w));
  return (words.length > 1 ? words[0][0] + words[1][0] : label.slice(0, 2)).toUpperCase();
}
