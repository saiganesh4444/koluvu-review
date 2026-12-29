CREATE TABLE studio_posts (
 id TEXT PRIMARY KEY NOT NULL, owner TEXT NOT NULL, kind TEXT NOT NULL CHECK(kind IN ('listing','brief')),
 category TEXT NOT NULL, title TEXT NOT NULL, author TEXT NOT NULL, details TEXT NOT NULL, tags TEXT NOT NULL,
 price INTEGER NOT NULL, days INTEGER NOT NULL, sample TEXT NOT NULL, opened INTEGER NOT NULL DEFAULT 1, created INTEGER NOT NULL
);
--> statement-breakpoint
CREATE INDEX studio_by_category ON studio_posts(opened, category, created);
--> statement-breakpoint
CREATE INDEX studio_by_owner ON studio_posts(owner, created);
--> statement-breakpoint
CREATE TABLE studio_quotes (
 id TEXT PRIMARY KEY NOT NULL, post TEXT NOT NULL REFERENCES studio_posts(id), seller TEXT NOT NULL,
 author TEXT NOT NULL, terms TEXT NOT NULL, sample TEXT NOT NULL, price INTEGER NOT NULL, days INTEGER NOT NULL,
 active INTEGER NOT NULL DEFAULT 1, created INTEGER NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX studio_quote_per_seller ON studio_quotes(post,seller) WHERE active=1;
--> statement-breakpoint
CREATE TABLE studio_orders (
 id TEXT PRIMARY KEY NOT NULL, post TEXT NOT NULL REFERENCES studio_posts(id), quote TEXT,
 buyer TEXT NOT NULL, seller TEXT NOT NULL, price INTEGER NOT NULL, summary TEXT NOT NULL,
 state TEXT NOT NULL, version INTEGER NOT NULL, changed INTEGER NOT NULL,
 CHECK(buyer<>seller)
);
--> statement-breakpoint
CREATE UNIQUE INDEX studio_one_accepted_quote ON studio_orders(post) WHERE quote IS NOT NULL;
--> statement-breakpoint
CREATE INDEX studio_orders_for_buyers ON studio_orders(buyer,changed);
--> statement-breakpoint
CREATE INDEX studio_orders_for_sellers ON studio_orders(seller,changed);
--> statement-breakpoint
CREATE TABLE studio_checkout (
 gateway_id TEXT PRIMARY KEY NOT NULL, trade TEXT NOT NULL REFERENCES studio_orders(id), step INTEGER NOT NULL,
 payment_id TEXT UNIQUE, UNIQUE(trade,step)
);
--> statement-breakpoint
CREATE TABLE studio_limits (bucket TEXT PRIMARY KEY NOT NULL, until_at INTEGER NOT NULL, hits INTEGER NOT NULL);
--> statement-breakpoint
CREATE TABLE studio_sellers (owner TEXT PRIMARY KEY NOT NULL, display TEXT NOT NULL, sample TEXT NOT NULL, requested INTEGER NOT NULL);
--> statement-breakpoint
CREATE TABLE studio_files (
 id TEXT PRIMARY KEY NOT NULL, trade TEXT NOT NULL REFERENCES studio_orders(id), author TEXT NOT NULL,
 filename TEXT NOT NULL, type TEXT NOT NULL, payload BLOB NOT NULL, created INTEGER NOT NULL
);
--> statement-breakpoint
CREATE INDEX studio_files_for_trade ON studio_files(trade);
