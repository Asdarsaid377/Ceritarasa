-- Baris lama (bila ada) diberi nama "Pembaca"; default langsung dicabut sehingga kolom wajib diisi aplikasi.
ALTER TABLE "comments" ADD COLUMN "author_name" text NOT NULL DEFAULT 'Pembaca';--> statement-breakpoint
ALTER TABLE "comments" ALTER COLUMN "author_name" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "comments" ADD CONSTRAINT "comments_author_name_length" CHECK (char_length("comments"."author_name") between 1 and 40);
