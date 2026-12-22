# Celeste et Maison shop phase 1

The storefront is now at /celeste-et-maison. The legacy route redirects permanently. Existing `ap_products` and `ap_market_sales` data, owner sessions, and inventory API implementation remain unchanged.

Separate catalog, inventory and market-sale tables in the existing PostgreSQL database. Existing Maison Lucia owner sessions authorize private operations. The owner initializes the additive schema from /celeste-et-maison/manage. Public catalog exposes only published products; drafts and images require owner access. No Stripe operations or invoice changes in this phase. The shopping bag is a non-reserving local UI only. No checkout endpoint or real payments are enabled.

Before launch: confirm merchant account and descriptor, shipping/local pickup options, tax registrations and policies; implement server-priced checkout with transactional stock reservations, idempotent session creation, verified payment webhooks, expiry/release and fulfillment records. Use separate Celeste et Maison order records and test credentials; avoid modifying existing invoice webhook behavior. Verify authorization, concurrency, retries, payment success/failure/expiry and inventory reconciliation before any live activation.
