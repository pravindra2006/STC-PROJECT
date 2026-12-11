import clsx from "clsx";
import { useEffect, useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { Seo } from "@/components/seo/Seo";
import { useCurrentUser } from "@/features/auth";
import { authClient, signIn, signUp } from "@/lib/auth-client";
import styles from "./LoginPage.module.css";

type AuthMode = "signin" | "signup";

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated, role, isPending } = useCurrentUser();
  const fromPath = (location.state as { from?: string } | null)?.from;

  const [mode, setMode] = useState<AuthMode>("signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    if (isPending || !isAuthenticated) return;
    const target = fromPath || (role === "ADMIN" ? "/admin" : "/");
    void navigate(target, { replace: true });
  }, [isAuthenticated, isPending, role, fromPath, navigate]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    setSubmitting(true);

    try {
      if (mode === "signin") {
        const res = await signIn.email({
          email: email.trim(),
          password,
        });
        if (res.error) {
          setErrorMsg(res.error.message || "Invalid email or password.");
          return;
        }
        const sessionRes = await authClient.getSession();
        const userRole = (sessionRes.data?.user as { role?: string } | undefined)?.role;
        const target = fromPath || (userRole === "ADMIN" ? "/admin" : "/");
        void navigate(target, { replace: true });
      } else {
        const res = await signUp.email({
          name: name.trim(),
          email: email.trim(),
          password,
        });
        if (res.error) {
          setErrorMsg(res.error.message || "Could not create account.");
          return;
        }
        setSuccessMsg(
          "Account created! Check your email (or local worker logs in dev) to verify your address before signing in.",
        );
        setMode("signin");
      }
    } catch {
      setErrorMsg("Unable to reach authentication server. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className={styles.page}>
      <Seo title="Sign In" description="Sign in to Sadhna.co Admin & Account" />

      <div className={styles.card}>
        <div className={styles.header}>
          <div className={styles.eyebrow}>शुद्धं समर्पयामि</div>
          <h1 className={styles.title}>Sadhna.co Portal</h1>
          <p className={styles.subtitle}>
            {mode === "signin"
              ? "Sign in with your storefront or administrator credentials"
              : "Create a storefront account"}
          </p>
        </div>

        <div className={styles.body}>
          <div className={styles.tabs} role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={mode === "signin"}
              className={clsx(styles.tabBtn, mode === "signin" && styles.tabActive)}
              onClick={() => {
                setMode("signin");
                setErrorMsg(null);
              }}
            >
              Sign In
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === "signup"}
              className={clsx(styles.tabBtn, mode === "signup" && styles.tabActive)}
              onClick={() => {
                setMode("signup");
                setErrorMsg(null);
                setSuccessMsg(null);
              }}
            >
              Create Account
            </button>
          </div>

          {errorMsg ? (
            <div className={clsx(styles.alert, styles.alertError)} role="alert">
              {errorMsg}
            </div>
          ) : null}

          {successMsg ? (
            <div className={clsx(styles.alert, styles.alertSuccess)} role="status">
              {successMsg}
            </div>
          ) : null}

          <form onSubmit={(e) => void handleSubmit(e)} className={styles.form}>
            {mode === "signup" ? (
              <div className={styles.field}>
                <label htmlFor="auth-name" className={styles.label}>
                  Full Name
                </label>
                <input
                  id="auth-name"
                  type="text"
                  className={styles.input}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  autoComplete="name"
                  placeholder="Enter your name"
                />
              </div>
            ) : null}

            <div className={styles.field}>
              <label htmlFor="auth-email" className={styles.label}>
                Email Address
              </label>
              <input
                id="auth-email"
                type="email"
                className={styles.input}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
                placeholder="admin@sadhna.co"
              />
            </div>

            <div className={styles.field}>
              <label htmlFor="auth-password" className={styles.label}>
                Password
              </label>
              <input
                id="auth-password"
                type="password"
                className={styles.input}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={8}
                autoComplete={mode === "signin" ? "current-password" : "new-password"}
                placeholder="••••••••"
              />
            </div>

            <button type="submit" className={styles.submitBtn} disabled={submitting}>
              {submitting
                ? "Please wait…"
                : mode === "signin"
                  ? "Sign In"
                  : "Create Account"}
            </button>
          </form>

          <div className={styles.footerLinks}>
            <Link to="/" className={styles.backLink}>
              &larr; Back to Storefront
            </Link>
            <span>Sadhna.co · Admin Access</span>
          </div>
        </div>
      </div>
    </div>
  );
}
