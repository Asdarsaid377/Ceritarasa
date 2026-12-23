-- Custom SQL migration file, put your code below! --
-- Riwayat koin dan akses bab tidak boleh diubah atau dihapus (database-standards.md → Imutabilitas).
-- Koreksi saldo selalu berupa baris baru bertipe 'adjustment'.

CREATE OR REPLACE FUNCTION "public"."reject_append_only_change"() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
  RAISE EXCEPTION 'Tabel % hanya boleh ditambah (append-only): % ditolak', TG_TABLE_NAME, TG_OP
    USING ERRCODE = 'restrict_violation';
END;
$$;
--> statement-breakpoint
CREATE TRIGGER "coin_ledger_append_only"
  BEFORE UPDATE OR DELETE ON "public"."coin_ledger"
  FOR EACH ROW EXECUTE FUNCTION "public"."reject_append_only_change"();
--> statement-breakpoint
CREATE TRIGGER "coin_ledger_no_truncate"
  BEFORE TRUNCATE ON "public"."coin_ledger"
  FOR EACH STATEMENT EXECUTE FUNCTION "public"."reject_append_only_change"();
--> statement-breakpoint
CREATE TRIGGER "unlocks_append_only"
  BEFORE UPDATE OR DELETE ON "public"."unlocks"
  FOR EACH ROW EXECUTE FUNCTION "public"."reject_append_only_change"();
--> statement-breakpoint
CREATE TRIGGER "unlocks_no_truncate"
  BEFORE TRUNCATE ON "public"."unlocks"
  FOR EACH STATEMENT EXECUTE FUNCTION "public"."reject_append_only_change"();
