# Video Generator — Security and Commercial Billing Work Plan

**Branch:** `commercial/phase-1-security-billing-20261227`  
**Commercial owner:** Individual  
**Brand model:** Standalone product brand  
**Status:** Preparation only — no production deployment, live payment activation, or merge authorized.

## Product-specific direction
- **Product:** Video Generator
- **Commercial model:** AI video generation prototype
- **Billing boundary:** This repository overlaps with Anime Reel Studio. Do not introduce a second billing system until the product boundary and intended standalone customer value are documented.

## First implementation sequence
1. 1) Compare features, API routes, provider integrations and deployment structure with Anime Reel Studio
2. 2) Decide whether this remains a distinct product or becomes a source of selected features
3. 3) Keep secrets server-side and enforce generation quotas
4. 4) If standalone, use a per-job credit ledger and idempotent payment confirmation
5. 5) Add provider cost ceilings and failure refunds
6. 6) Document data rights and retention

## Shared payment safety contract
- Select and onboard a payment provider only after confirming merchant eligibility in Kenya, supported KES settlement, international card acceptance, M-Pesa availability, fees, recurring-payment behavior and refund/dispute handling.
- Keep provider secrets in server-side environment variables. Never store raw card data.
- Create payment attempts on the server with a unique merchant reference and expected amount/currency.
- Treat browser redirects and client success messages as untrusted. Verify webhook signatures and independently query provider transaction status before granting access or marking an order paid.
- Make webhook processing idempotent. A repeated notification must not grant duplicate subscription time, credits, orders or certificates.
- Persist provider, provider reference, merchant reference, amount, currency, status, customer/account ID, product/plan ID and relevant billing period or order ID.
- Define cancellation, failed renewal, grace period, refund, dispute, receipt and customer-support workflows before launch.
- Keep this product's customer records, business data and entitlements logically isolated from every other product.

## Release gates
- [ ] Automated tests cover authorization, tenant isolation and payment state transitions.
- [ ] Sandbox tests cover success, decline, timeout, duplicate webhook, invalid signature, refund and cancellation.
- [ ] Secrets and production configuration are validated at startup.
- [ ] Database migrations, backup and restore have been tested.
- [ ] Terms, privacy notice, pricing, support contact and refund policy are published.
- [ ] Owner approval is recorded before merge, live credentials or deployment.

## Explicit non-goals for this branch
- No live payment credentials or real-money transactions.
- No production database migration or provider onboarding.
- No deployment or merge without owner approval.
