# TempTrack web dashboard

A dashboard for a fleet of TempTrack trackers. It shows where every device is,
and for each one where it has been, the temperatures it reported, and any
temperature alerts it sent — and lets you change the settings it runs on.

## Setup

1. **Create a Notehub API key** with access to the project. Copy it; it is
   only shown once.

2. **Find your project UID.** It is on the Notehub project's Settings page and
   looks like `app:00000000-0000-0000-0000-000000000000`.

3. **Configure the app.**

   ```bash
   cp .env.local.example .env.local
   # then fill in NOTEHUB_PAT and NOTEHUB_PROJECT_UID
   ```

4. **Run it.**

   ```bash
   pnpm install
   pnpm dev
   ```

   Open <http://localhost:3000>.

### Environment variables

| Name | Required | Purpose |
|---|---|---|
| `NOTEHUB_PAT` | yes | Notehub API key, sent as a bearer token |
| `NOTEHUB_PROJECT_UID` | yes | Project to read from, e.g. `app:…` |

The token is only ever read on the server, so it never reaches the browser.

## Pages

**Fleets** (`/`) — one card per Notehub fleet, which for TempTrack means one per
customer: its name, how many devices it has, how many reported in the last
hour, its alerts in the last 24 hours, and when it was last active. Select a
card to open the fleet.

**Fleet** (`/fleets/<uid>`) — one fleet's devices on a map and in a list, with
each device's latest temperature, current trip, most recent alert and when it
was last seen. Event queries are filtered to the fleet, so a page only loads
its own devices' data. Select a device to open its pages.

**Device dashboard** (`/devices/<uid>`) — links back to the device's fleet and
switches between that fleet's devices. Shows the latest temperature, voltage and
signal strength; a map of where the device has been, with a two-handle slider
to narrow which tracking events it draws; recent temperature alerts; and
connectivity history.

**Device settings** (`/devices/<uid>/settings`) — rename the device, set the
high and low temperature thresholds, and choose how long the device waits after
an alert before checking again.
