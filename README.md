# Lydia Studio Resources

A gentle, curated library of tools, practices, and supports for when focus is hard, time feels invisible, or you need a softer way through the day.

Built as part of Lydia Studio.

## What this is

- A searchable, filterable directory of resources
- Curated with neurodivergent-friendly design in mind
- Static, fast, and intentionally low-complexity

## Tech stack

- Next.js (App Router)
- TypeScript
- Tailwind CSS

## Running locally

```bash
npm install
npm run dev
Open http://localhost:3000
```

---

## Data workflow (high-level)

- Resources are collected and reviewed in Google Sheets
- Approved entries are exported as CSV
- A small script converts CSV → TypeScript data
- The site renders from that static data

Detailed documentation lives in `/docs`.

---

## License

MIT
## Production releases

Vercel requires the GitHub job `Production readiness` on the same commit before assigning production domains. Keep this name stable. Push through main, watch Actions and verify the live deployment SHA. Fix failures and rerun checks. Do not force-promote or deploy from a local directory. Run `npm ci`, `npx tsc --noEmit`, `npm run build` and `CI=true npm run test:e2e` to reproduce the release checks with Chrome and Playwright WebKit installed.

The required result combines the Linux Chrome/WebKit job and macOS Safari job. To reproduce Safari on macOS, enable Safari remote automation and install selenium==4.34.2 in a Python virtual environment. After building, run `npm start -- --hostname 127.0.0.1 --port 3872` and `python scripts/safari.py` in separate terminals. A missing browser or driver must fail CI.
