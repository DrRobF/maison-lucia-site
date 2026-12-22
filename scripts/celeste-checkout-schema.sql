-- Celeste et Maison only. Inventory is reserved by decrementing available quantity.
-- Additive: no changes to Maison Lucia invoices, clients, or existing jewelry records.
CREATE TABLE IF NOT EXISTS ap_checkout_orders (
 id uuid PRIMARY KEY,
 cart_key uuid NOT NULL UNIQUE,
 cart_fingerprint text NOT NULL,
 visitor_hash text NOT NULL,
 livemode boolean NOT NULL,
 state text NOT NULL CHECK(state IN ('creating','open','processing','paid','released','review')),
 lines jsonb NOT NULL,
 subtotal_cents integer NOT NULL CHECK(subtotal_cents>0),
 shipping_cents integer NOT NULL CHECK(shipping_cents>=0),
 tax_cents integer CHECK(tax_cents>=0),
 total_cents integer CHECK(total_cents>=0),
 refunded_cents integer NOT NULL DEFAULT 0 CHECK(refunded_cents>=0),
 stripe_parameters jsonb NOT NULL,
 stripe_session_id text UNIQUE,
 stripe_payment_intent text UNIQUE,
 checkout_url text,
 customer_email text,
 shipping_details jsonb,
 created_at timestamptz NOT NULL DEFAULT now(),
 expires_at timestamptz NOT NULL,
 updated_at timestamptz NOT NULL DEFAULT now(),
 paid_at timestamptz,
 review_reason text,
 fulfilled_at timestamptz
);
CREATE TABLE IF NOT EXISTS ap_checkout_events (
 event_id text PRIMARY KEY,
 order_id uuid NOT NULL REFERENCES ap_checkout_orders(id),
 created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS ap_checkout_orders_created ON ap_checkout_orders(created_at DESC);
CREATE INDEX IF NOT EXISTS ap_checkout_orders_visitor ON ap_checkout_orders(visitor_hash,created_at DESC);
ALTER TABLE ap_checkout_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE ap_checkout_events ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE ap_checkout_orders,ap_checkout_events FROM PUBLIC;
DO $ap$ DECLARE role_name text; BEGIN FOREACH role_name IN ARRAY ARRAY['anon','authenticated'] LOOP
 IF EXISTS(SELECT 1 FROM pg_roles WHERE rolname=role_name) THEN
  EXECUTE format('REVOKE ALL ON TABLE ap_checkout_orders,ap_checkout_events FROM %I',role_name);
 END IF;
END LOOP; END $ap$;
-- The phone app takes the actual payment. An owner holds an item first in the studio,
-- then confirms or releases the hold. This keeps online and market stock consistent.
CREATE TABLE IF NOT EXISTS ap_market_holds (
 id uuid PRIMARY KEY,
 product_id uuid NOT NULL REFERENCES ap_products(id),
 product_name text NOT NULL,
 quantity integer NOT NULL CHECK(quantity>0),
 state text NOT NULL CHECK(state IN ('held','completed','released')),
 created_at timestamptz NOT NULL DEFAULT now(),
 updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE ap_market_holds ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE ap_market_holds FROM PUBLIC;
DO $ap$ DECLARE role_name text; BEGIN FOREACH role_name IN ARRAY ARRAY['anon','authenticated'] LOOP
 IF EXISTS(SELECT 1 FROM pg_roles WHERE rolname=role_name) THEN EXECUTE format('REVOKE ALL ON TABLE ap_market_holds FROM %I',role_name); END IF;
END LOOP; END $ap$;
