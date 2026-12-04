# Rodic RFI Progress Monitor

A web application for the Assignment 4 road-construction RFI workflow. It provides role-based RFI actions, lower-layer coverage and overlap checks, inspection approvals, chainage progress, monthly targets, alerts, and an immutable audit log.

## Start from scratch

### 1. Install the tools

Choose one way to run the app:

- **Docker (recommended):** Install Git and Docker Desktop. Start Docker Desktop and wait until its engine is running. On Windows, Docker Desktop uses WSL 2. You do **not** need to install Node.js separately for this option.
- **Node.js:** Install Git and Node.js 22.13 or newer. npm is included with Node.js.

### 2. Clone the project

Open a terminal in the folder where you want to save the project, then run:

```sh
git clone https://github.com/RiddhiArora24/StretchProof.git
cd StretchProof
```

If `StretchProof` is already on your computer, skip `git clone` and open a terminal inside that folder.

### 3A. Start with Docker

Make sure Docker Engine is running, then from inside `StretchProof` run:

```sh
docker compose up --build
```

Open <http://localhost:4173>. Keep the terminal open while the app runs. Stop with `Ctrl+C`; later, `docker compose down` stops the container. The SQLite database persists in the Docker volume `rodic-data`.

### 3B. Or start with Node.js

From inside `StretchProof`, run:

```sh
npm install
npm start
```

Open <http://localhost:4173>. The project already includes `package.json`, so `npm init` is not needed. There are currently no third-party npm dependencies; `npm install` is included as the standard setup step and does not need Node modules to be preinstalled.

## Project roles

Select a project role at the entry screen. The browser sends requests to the Node.js API, which checks the selected server-side session role and workflow rules before updating SQLite.

| User | Role | Main actions |
| --- | --- | --- |
| Aarav Sharma | Contractor | Raise, submit, and resubmit RFIs |
| Meera Iyer | Engineer | Schedule, inspect, approve, partially approve, or reject |
| Kabir Sen | Engineer | Second engineer session for concurrent update checks |
| Rohan Das | Project Manager | Review progress and set monthly targets |
| Nisha Rao | Admin | Review progress and set monthly targets |

## Panel walkthrough

1. Sign in as **Aarav Sharma** and open **RFI register**.
2. Raise WMM from `10+000` to `11+000`. The server blocks it and names the missing GSB span `10+500–10+700`.
3. Raise WMM from `10+000` to `10+500`, then submit it.
4. Sign in as **Meera Iyer**, schedule the RFI, mark it inspected, and review it.
5. Set the approved range to `10+000–10+300`. The app records 0.3 km as WMM actual and creates a rejected revision for the remaining range.
6. The same RFI's version number protects approval against stale updates from a second engineer session. A request with an older version receives a clear conflict response.

## Rules and assumptions

- Layers follow the assignment order: Embankment, Subgrade, GSB, WMM, DBM, BC.
- An upper-layer RFI requires full approval coverage of the layer immediately below. Missing intervals are returned with chainage labels.
- Active RFIs and previously approved intervals cannot overlap on the same layer.
- RFI length uses **Variant D**: at least 100 m, except a shorter RFI that exactly fills the gap between two approved stretches. The case study references alternative variants but does not prescribe one; Variant D is the selected project rule.
- Partial approval stores only the approved interval. The unapproved remainder becomes a rejected revision; progress is computed from the union of approval intervals, so overlap never double-counts.
- Submitted RFIs older than 48 hours and approved stretches with no next-layer start after 30 days appear in the attention queue.
- Monthly plan entries are stored by month and layer. Actual is approved chainage length.
- The initial package state is seeded for a 20 km NH-48 package, including the GSB gap used in the panel scenario. Delete `data/rodic.db` while the app is stopped to reset the package state.

## Project files

- `server.js` — HTTP API, SQLite schema, server-side roles, interval validation, and seed data.
- `rfi-core.js` — chainage, interval, minimum-length, and transition rules.
- `app.js`, `index.html`, `styles.css` — responsive dashboard and workflow UI.
- `rfi-core.test.js` — automated checks for the core assignment rules.
