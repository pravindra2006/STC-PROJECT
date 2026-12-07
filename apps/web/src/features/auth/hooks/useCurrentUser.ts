import { useSession } from "@/lib/auth-client";

/** Primitive-friendly view of the session. Depend on `userId`, never on the `user` object. */
export function useCurrentUser() {
  const { data, isPending, error } = useSession();
  const user = data?.user ?? null;
  return {
    user,
    userId: user?.id ?? null,
    role: user?.role ?? null,
    isAuthenticated: user !== null,
    isPending,
    error,
  };
}
