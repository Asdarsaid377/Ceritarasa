import { toNextJsHandler } from "better-auth/next-js";

import { auth } from "@/lib/auth";

// Semua endpoint Better Auth: /api/auth/sign-in/email, /api/auth/sign-in/anonymous, /api/auth/get-session, …
export const { GET, POST } = toNextJsHandler(auth);
