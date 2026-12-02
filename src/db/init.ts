/**
 * Inisialisasi skema idempotent yang dijalankan otomatis saat aplikasi pertama kali
 * menyentuh database (lihat src/db/bootstrap.ts).
 */
export const INIT_SQL = `
CREATE TABLE IF NOT EXISTS "settings" (
  "key" text PRIMARY KEY NOT NULL,
  "value" text DEFAULT '' NOT NULL,
  "updated_at" timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE IF NOT EXISTS "entries" (
  "id" serial PRIMARY KEY NOT NULL,
  "type" text NOT NULL,
  "title" text NOT NULL,
  "summary" text DEFAULT '' NOT NULL,
  "page" text NOT NULL,
  "submenu" text,
  "cycle" integer,
  "product_id" integer,
  "status" text DEFAULT 'published' NOT NULL,
  "access" text DEFAULT 'public' NOT NULL,
  "sort_order" integer DEFAULT 0 NOT NULL,
  "data" jsonb DEFAULT '{}'::jsonb NOT NULL,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL,
  "updated_at" timestamp with time zone DEFAULT now() NOT NULL
);

DO $$ BEGIN
 ALTER TABLE "entries" ADD CONSTRAINT "entries_product_id_entries_id_fk" 
 FOREIGN KEY ("product_id") REFERENCES "public"."entries"("id") ON DELETE set null ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;

CREATE INDEX IF NOT EXISTS "entries_type_idx" ON "entries" USING btree ("type");
CREATE INDEX IF NOT EXISTS "entries_place_idx" ON "entries" USING btree ("page","submenu","cycle");
CREATE INDEX IF NOT EXISTS "entries_product_idx" ON "entries" USING btree ("product_id");
CREATE INDEX IF NOT EXISTS "entries_order_idx" ON "entries" USING btree ("sort_order");

CREATE TABLE IF NOT EXISTS "media" (
  "id" serial PRIMARY KEY NOT NULL,
  "name" text NOT NULL,
  "original_name" text NOT NULL,
  "mime" text NOT NULL,
  "size" integer NOT NULL,
  "access" text DEFAULT 'private' NOT NULL,
  "content" bytea NOT NULL,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL,
  CONSTRAINT "media_name_unique" UNIQUE("name")
);
CREATE INDEX IF NOT EXISTS "media_access_idx" ON "media" USING btree ("access");

CREATE TABLE IF NOT EXISTS "admin_users" (
  "id" serial PRIMARY KEY NOT NULL,
  "username" text NOT NULL,
  "password_hash" text NOT NULL,
  "must_change_password" boolean DEFAULT false NOT NULL,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL,
  "updated_at" timestamp with time zone DEFAULT now() NOT NULL,
  CONSTRAINT "admin_users_username_unique" UNIQUE("username")
);

CREATE TABLE IF NOT EXISTS "admin_sessions" (
  "id" text PRIMARY KEY NOT NULL,
  "user_id" integer NOT NULL,
  "expires_at" timestamp with time zone NOT NULL,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL
);
DO $$ BEGIN
  ALTER TABLE "entries" ADD CONSTRAINT "entries_product_id_entries_id_fk"
FOREIGN KEY ("product_id") REFERENCES "public"."entries"("id") ON DELETE set null ON UPDATE no action;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
CREATE INDEX IF NOT EXISTS "admin_sessions_user_idx" ON "admin_sessions" USING btree ("user_id");
CREATE INDEX IF NOT EXISTS "admin_sessions_exp_idx" ON "admin_sessions" USING btree ("expires_at");
`;
