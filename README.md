# Form — Personal Training

A local-first adaptive training assistant. Workout logs and morning tendon checks are stored in the browser's IndexedDB (with a localStorage fallback); no account or backend is required.

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Install as a PWA from a supported browser's install menu; service-worker registration requires localhost or HTTPS.

## Verify

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

## Model scope

The TypeScript engine seeds 28 muscle, tendon, aerobic, and neural nodes; applies multi-timescale Banister responses; updates 500-particle node posteriors from set observations; and propagates readiness through the four seeded goal gates. The 14-day forecast and arrival dates are directional estimates, not medical advice or validated training prescriptions.
