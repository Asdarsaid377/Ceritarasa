import { createAuthClient } from "better-auth/react";
import { anonymousClient } from "better-auth/client/plugins";

// Client Better Auth untuk browser. Memanggil /api/auth di origin yang sama, jadi rate limit
// dan cek CSRF Better Auth tetap berlaku (berbeda dengan memanggil auth.api langsung dari server).
export const authClient = createAuthClient({
  plugins: [anonymousClient()],
});
