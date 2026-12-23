-- Custom SQL migration file, put your code below! --
-- Kolom role di-generate Better Auth sebagai text bebas; batasi ke nilai yang dikenal aplikasi.
ALTER TABLE "user" ADD CONSTRAINT "user_role_check" CHECK ("role" IN ('reader', 'admin'));
