# Koluvu review

[Open the browser demo](https://saiganesh4444.github.io/koluvu-review/) · [Twinny](https://saiganesh4444.github.io/koluvu-review/dashboard/twinny/) · [Scout](https://saiganesh4444.github.io/koluvu-review/dashboard/scout/) · [Guided Student Studio order](https://saiganesh4444.github.io/koluvu-review/assets/Student-Studio-Review.html)

This public review runs in your browser. Use fictional profiles and a disposable password. To test Scout introductions, create a candidate and an employer in the same browser profile, then sign out to switch between them. The guided Studio order has a separate buyer and seller switch. All payments are simulated.

This repository contains the browser demo, the native Rust application and the marketplace service code. The manual **Publish Koluvu review** workflow builds and tests the main branch, then publishes only the browser files to GitHub Pages.

| Area | What to try |
| --- | --- |
| Twinny | Import a sample résumé, approve a project story, set privacy preferences and preview recruiter answers. |
| Scout | Describe a role, screen profiles that opted in, review evidence and request an introduction. |
| Student Studio | Browse portfolios and B.Tech projects, publish a brief, exchange quotes and try milestone payments as both buyer and seller. |
| Classic | Explore the earlier React interface, including the résumé editor, job tracker and original Studio. |

## Run the browser demo

Use Node.js 22.13 or later with npm. Run these commands from the repository root.

```sh
npm ci
npm test
npm run build
npm run preview
```

Open [the local review](http://127.0.0.1:4173/koluvu-review/) in a fresh browser profile with service workers and site storage enabled. Use fictional details and a disposable password. A packaged Rust WebAssembly build is included. Changes to the Rust source may require Rust and the `wasm32-wasip1` target to rebuild it.

1. Create a candidate account, teach Twinny an example and enable Scout discovery.
2. Sign out and create a second account in the same browser profile. Open Scout, enter requirements matching the example and start screening.
3. Return to the candidate account to approve or decline the introduction. Switch back to the employer account to see the result.
4. Choose **Studio review** to try a guided order with two sample roles. The proposed 8% seller commission applies to this simulation. The older Studio calculator uses its original illustrative 5% rate.

The browser accounts and Studio demonstration use separate local stores. Anyone using that browser profile can access its data. Clearing site data removes local progress. Public job feeds and optional portfolio imports use network requests and depend on the host allowing browser access. The demo sends no applications, invitations or payments.

## Student Studio on its own

Run `npm run owner-demo` to generate `dist-owner/Student-Studio-Review.html`. Open it in Chrome or Edge to try the SQLite simulation offline. See the [walkthrough](marketplace/Owner-Guide.txt) and [marketplace design and payment assumptions](marketplace/README.md).

## Technical notes

- [Native Rust application](rust/README.md) covers local SQLite accounts, optional model support and the Rust tests. [Design notes](rust/DESIGN.md) describe matching, screening and privacy.
- [Browser build](rust/browser/build.mjs) runs the Rust workspace in a service worker. Shared login and marketplace service addresses are placeholders in this copy.
- [Marketplace service](marketplace/worker.js) includes a database schema and Razorpay integration code. No provider credentials, seller account mappings or hosted databases are included. Live collection and payouts require separate approval, configuration and verification.

## Browser checks

With the local preview running, use a second terminal with Python, Playwright and its Chromium browser installed.

```sh
python rust/scripts/check-pages.py
python rust/scripts/check-studio.py
python rust/scripts/check-typography.py
python marketplace/check-offline.py dist/assets/Student-Studio-Review.html dist/review-checks
```
