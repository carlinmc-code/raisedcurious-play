CREATE TABLE IF NOT EXISTS support_grants (
 id TEXT PRIMARY KEY, origin TEXT NOT NULL, enrollment_hash TEXT UNIQUE, enroll_expires INTEGER NOT NULL,
 token_hash TEXT UNIQUE, token_expires INTEGER NOT NULL DEFAULT 0, allow_image INTEGER NOT NULL DEFAULT 0,
 revoked INTEGER NOT NULL DEFAULT 0, day TEXT NOT NULL DEFAULT '', uses INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS support_tickets (
 id TEXT PRIMARY KEY, received_at INTEGER NOT NULL, expires_at INTEGER NOT NULL, activity TEXT NOT NULL, release TEXT NOT NULL,
 browser TEXT NOT NULL, width INTEGER NOT NULL,height INTEGER NOT NULL, zoom TEXT NOT NULL, online INTEGER NOT NULL, embedded INTEGER NOT NULL,
 runtime_errors INTEGER NOT NULL, resource_errors INTEGER NOT NULL,rejections INTEGER NOT NULL, source TEXT NOT NULL,
 image TEXT, image_state TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'new' CHECK(status IN ('new','investigating','fix-staged','verified','closed')),
 priority TEXT NOT NULL DEFAULT 'normal' CHECK(priority IN ('urgent','high','normal','low')), note TEXT NOT NULL DEFAULT '',fix_commit TEXT NOT NULL DEFAULT '',
 updated_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS support_queue ON support_tickets(status,priority,received_at DESC);
CREATE INDEX IF NOT EXISTS support_expiration ON support_tickets(expires_at);
CREATE TABLE IF NOT EXISTS support_history(ticket_id TEXT NOT NULL, happened_at INTEGER NOT NULL, actor TEXT NOT NULL, action TEXT NOT NULL, status TEXT NOT NULL, PRIMARY KEY(ticket_id,happened_at,action));
