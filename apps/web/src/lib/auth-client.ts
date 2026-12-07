import { inferAdditionalFields } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";
import { API_URL } from "@/lib/env";

/**
 * Better Auth client. With a same-origin API (`/api`) the base URL is the current
 * origin; with an absolute VITE_API_URL it targets that host.
 */
const authBase = API_URL.startsWith("http")
  ? API_URL
  : `${window.location.origin}${API_URL}`;

export const authClient = createAuthClient({
  baseURL: `${authBase}/auth`,
  plugins: [
    inferAdditionalFields({ user: { role: { type: "string", required: false } } }),
  ],
});

export const { useSession, signIn, signUp, signOut } = authClient;
