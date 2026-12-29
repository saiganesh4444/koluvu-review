# Student Studio owner review

This repository includes a browser-based demonstration with two sample roles. It cannot charge a customer. The shared worker source is provided separately. Keep the demonstration worker isolated from real data and payment credentials.

## Portable review with no account access

Run `npm run owner-demo` after installing the locked dependencies. The resulting dist-owner/Student-Studio-Review.html is a self-contained copy of the sample flow. Open it directly in Chrome or Edge. It runs a separate SQLite database in the browser and stores a snapshot in IndexedDB, with temporary storage if unavailable. The offline demo has no payment transport and its content security policy blocks network connections. The access controls of a hosted Site do not apply to a downloaded file. Share only with intended reviewers.

Use `python marketplace/check-offline.py dist-owner/Student-Studio-Review.html ../offline-checks` with Playwright for Python to check the complete flow, files, reset and feedback export.

## Try the buyer and seller roles

1. Open the Studio review. The first sample order can be placed from the buyer role on the marketplace page. No payment provider is contacted.
2. Use **Request a quote** to publish a custom portfolio or B.Tech brief. Switch to **Seller**, find the brief and submit a price and terms. Return to **Buyer**, open **Quotes** and accept a quote.
3. Simulate the first payment. Switch to the seller and open **Orders** to share a preview. As buyer, request revisions or approve the second milestone. As seller, share delivery. As buyer, simulate the balance and confirm release.
4. Try a private message, a file attachment or a dispute. The person raising the dispute can withdraw it after resolution. Switch roles in this browser to see changes.

Review mode uses one pair of test roles in this browser. Use synthetic information only. No payment is collected and no real payout is made. An order is linked to the accepted scope and price. The public post is independent from its private quotes, order thread and files.

## Proposed economics

The proposed 8% seller commission is a product decision. There is no buyer surcharge. ₹2,500 splits into ₹750, ₹1,000 and ₹750. The gross commission is ₹200 and the seller share is ₹2,300. The last milestone absorbs rounding differences. Under the illustrative 2% gateway rate and 0.25% transfer rate with 18% GST on those fees, the site retains about ₹134.22 before other taxes and expenses. Recheck the actual contract, refund policy and costs. [Razorpay Route examples](https://razorpay.com/docs/payments/route/transfer-fees-example) and [FAQ](https://razorpay.com/docs/payments/route/faqs).

## Implementation and validation

The new React marketplace is in src/studio/Marketplace.jsx. The original Studio remains available under Students and in Classic. Browser-only demo records are never converted to real orders. The optional shared implementation requires a separately configured account service and server-side payment settings. The reviewer has its own isolated role switch.

Use Node 22.13 or later. Run npm ci, npm test and npm run build from the repository root. Tests use an in-memory SQLite adapter and scripted provider responses. Run rust/scripts/check-studio.py against a local Pages test server to check legacy flows. The marketplace tests exercise commission, privacy, stale updates, duplicate acceptance, checkout, capture, signed events, release and the merchant gate.

## After owner approval

The review and live services have different entry points. Use a separate production database with marketplace/schema.sql. Build marketplace/worker.js as the live Worker ES module. Keep marketplace/review.js out of the deployment. Set the production origin in rust/browser/worker.js and src/studio/Marketplace.jsx before rebuilding and deploying Pages. This copy uses non-routable placeholder addresses. The browser build defaults to a single local workspace. Any future shared deployment needs its own account service, shared routing, permissions and integration tests. Configure the approved site origin, trusted account endpoint and payment return URL in the worker. The existing public site intentionally has no dependency on this preview.

Server-side configuration uses STUDIO_PAYMENTS (off, test or live), RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET, RAZORPAY_WEBHOOK_SECRET and STUDIO_ROUTE_SELLERS. Store these only in hosting settings. STUDIO_ROUTE_SELLERS maps the seller reference displayed in the seller profile to a merchant-verified linked account ID. Onboard each seller through the merchant’s Razorpay Route account and check eligibility before adding the mapping. Never authorize a transfer based on a user-supplied destination. Use the correct environment for every key and seller.

Configure the signed /payment-webhook endpoint for capture, paid order, processed and failed transfer, dispute, reversal and refund events. The callback and webhook recheck order amounts and seller transfers with the provider. Payment Protect proposes a seller settlement hold until buyer release. A hold is not a guaranteed refund or a separate regulated escrow service. Refunds, statutory compliance, payment complaints, access recovery and seller verification require a merchant process. Define a support contact, timelines, refund process, transfer reversals, stalled-order policy and data retention before launch. Do not enable real money before provider sandbox testing of payment retries, release, failures, reversals and actual seller settlement behavior. Never mix review records with real sales.

Payment integration references include [Route order transfers](https://razorpay.com/docs/api/payments/route/create-transfers-orders/), [settlement holds](https://razorpay.com/docs/api/payments/route/modify-settlement-hold/), [verification](https://razorpay.com/docs/payments/payment-gateway/web-integration/standard/integration-steps/) and [webhook validation](https://razorpay.com/docs/webhooks/validate-test/).
