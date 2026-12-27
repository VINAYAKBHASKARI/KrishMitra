import { useEffect, useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Eye, EyeOff, Leaf, Loader2, Sprout } from "lucide-react";
import { useAuth } from "@/auth/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { LanguageSelector } from "@/components/LanguageSelector";
import { ThemeToggle } from "@/components/ThemeToggle";
import { useTranslation } from "react-i18next";

type AuthMode = "login" | "signup" | "forgot-password" | "reset-password";

const modeByPath: Record<string, AuthMode> = {
  "/login": "login",
  "/signup": "signup",
  "/forgot-password": "forgot-password",
  "/reset-password": "reset-password",
};

const errorMessage = (error: unknown) =>
  error instanceof Error ? error.message : "Something went wrong. Please try again.";

export default function AuthPage() {
  const { t } = useTranslation();
  const location = useLocation();
  const navigate = useNavigate();
  const { user, loading: sessionLoading } = useAuth();
  const mode = modeByPath[location.pathname] ?? "login";
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    setError("");
    setNotice("");
    setPassword("");
    setConfirmPassword("");
  }, [mode]);

  useEffect(() => {
    if (user && !sessionLoading && (mode === "login" || mode === "signup")) {
      navigate("/dashboard", { replace: true });
    }
  }, [mode, navigate, sessionLoading, user]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setNotice("");

    if (mode === "signup" && fullName.trim().length < 2) {
      setError("Enter your full name (at least 2 characters).");
      return;
    }
    if ((mode === "signup" || mode === "reset-password") && password.length < 8) {
      setError("Use a password with at least 8 characters.");
      return;
    }
    if ((mode === "signup" || mode === "reset-password") && password !== confirmPassword) {
      setError("The passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      if (mode === "signup") {
        const { data, error: signUpError } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: { full_name: fullName.trim() },
            emailRedirectTo: `${window.location.origin}/dashboard`,
          },
        });
        if (signUpError) throw signUpError;
        if (data.session) {
          navigate("/dashboard", { replace: true });
        } else {
          setNotice("Check your email to confirm your account, then sign in.");
        }
      } else if (mode === "login") {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (signInError) throw signInError;
        const from = (location.state as { from?: { pathname?: string } } | null)?.from?.pathname;
        navigate(from || "/dashboard", { replace: true });
      } else if (mode === "forgot-password") {
        const { error: resetError } = await supabase.auth.resetPasswordForEmail(email.trim(), {
          redirectTo: `${window.location.origin}/reset-password`,
        });
        if (resetError) throw resetError;
        setNotice("If an account exists for that email, a password reset link has been sent.");
      } else {
        const { error: updateError } = await supabase.auth.updateUser({ password });
        if (updateError) throw updateError;
        setNotice("Your password has been updated. You can continue to your dashboard.");
        navigate("/dashboard", { replace: true });
      }
    } catch (submitError) {
      setError(errorMessage(submitError));
    } finally {
      setLoading(false);
    }
  };

  const title = mode === "login"
    ? t("auth.title")
    : mode === "signup"
      ? t("auth.createAccount")
      : mode === "forgot-password"
        ? t("auth.forgotPassword")
        : t("auth.resetPassword", "Choose a new password");

  const description = mode === "login"
    ? t("auth.subtitle")
    : mode === "signup"
      ? t("auth.signupSubtitle", "Create an account to keep your farming insights private.")
      : mode === "forgot-password"
        ? t("auth.resetSubtitle", "We’ll email you a secure link to reset your password.")
        : t("auth.newPasswordSubtitle", "Choose a new password for your KrishiMitra account.");

  const passwordLabel = mode === "reset-password" ? t("auth.newPassword", "New password") : t("auth.password");

  return (
    <main className="min-h-screen bg-background">
      <header className="absolute inset-x-0 top-0 z-10 flex h-16 items-center justify-between px-4 sm:px-8">
        <Link to="/" className="flex items-center gap-2 font-bold tracking-tight">
          <span className="rounded-xl bg-primary p-2 text-primary-foreground">
            <Sprout className="h-5 w-5" />
          </span>
          <span>KrishiMitra</span>
        </Link>
        <div className="flex items-center gap-2">
          <LanguageSelector />
          <ThemeToggle />
        </div>
      </header>

      <div className="mx-auto grid min-h-screen max-w-6xl items-center gap-10 px-4 pb-12 pt-24 md:grid-cols-2 md:px-8">
        <section className="hidden rounded-3xl border bg-gradient-to-br from-primary/10 via-card to-accent/10 p-10 shadow-soft md:block">
          <div className="mb-8 inline-flex rounded-2xl bg-primary/10 p-4 text-primary">
            <Leaf className="h-9 w-9" />
          </div>
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">
            Smarter decisions, season after season
          </p>
          <h1 className="mt-4 text-4xl font-bold leading-tight">
            Your farm insights, all in one place.
          </h1>
          <p className="mt-4 max-w-md leading-relaxed text-muted-foreground">
            Keep your soil analyses, crop recommendations, weather, and farm profile together in a private workspace.
          </p>
          <div className="mt-10 grid grid-cols-2 gap-3 text-sm">
            {["Soil-aware recommendations", "Private prediction history", "Live weather tools", "22 interface languages"].map((item) => (
              <div key={item} className="rounded-xl border bg-background/70 p-3">{item}</div>
            ))}
          </div>
        </section>

        <Card className="mx-auto w-full max-w-md shadow-medium">
          <CardHeader className="space-y-2">
            <div className="mb-2 flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary md:hidden">
              <Sprout className="h-6 w-6" />
            </div>
            <CardTitle className="text-2xl">{title}</CardTitle>
            <CardDescription>{description}</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === "signup" && (
                <div className="space-y-2">
                  <Label htmlFor="full-name">{t("settings.fullName")}</Label>
                  <Input
                    id="full-name"
                    autoComplete="name"
                    value={fullName}
                    onChange={(event) => setFullName(event.target.value)}
                    required
                  />
                </div>
              )}

              {mode !== "reset-password" && (
                <div className="space-y-2">
                  <Label htmlFor="email">{t("auth.email")}</Label>
                  <Input
                    id="email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    required
                  />
                </div>
              )}

              {(mode === "login" || mode === "signup" || mode === "reset-password") && (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="password">{passwordLabel}</Label>
                    <div className="relative">
                      <Input
                        id="password"
                        type={showPassword ? "text" : "password"}
                        autoComplete={mode === "login" ? "current-password" : "new-password"}
                        minLength={mode === "login" ? undefined : 8}
                        value={password}
                        onChange={(event) => setPassword(event.target.value)}
                        required
                        className="pr-11"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((visible) => !visible)}
                        aria-label={showPassword ? "Hide password" : "Show password"}
                        aria-pressed={showPassword}
                        className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-muted-foreground hover:text-foreground"
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>
                  {(mode === "signup" || mode === "reset-password") && (
                    <div className="space-y-2">
                      <Label htmlFor="confirm-password">{t("auth.confirmPassword", "Confirm password")}</Label>
                      <Input
                        id="confirm-password"
                        type={showPassword ? "text" : "password"}
                        autoComplete="new-password"
                        minLength={8}
                        value={confirmPassword}
                        onChange={(event) => setConfirmPassword(event.target.value)}
                        required
                      />
                    </div>
                  )}
                </>
              )}

              {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
              {notice && <p role="status" className="text-sm text-primary">{notice}</p>}

              <Button type="submit" className="w-full gap-2" disabled={loading || sessionLoading}>
                {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                {mode === "login"
                  ? t("auth.signIn")
                  : mode === "signup"
                    ? t("auth.createAccount")
                    : mode === "forgot-password"
                      ? t("auth.sendResetLink", "Send reset link")
                      : t("auth.updatePassword", "Update password")}
              </Button>
            </form>

            <div className="mt-5 flex flex-col gap-3 text-center text-sm text-muted-foreground">
              {mode === "login" && (
                <>
                  <Link to="/forgot-password" className="text-primary hover:underline">{t("auth.forgotPassword")}</Link>
                  <p>{t("auth.noAccount")} <Link to="/signup" className="font-medium text-primary hover:underline">{t("auth.createAccount")}</Link></p>
                </>
              )}
              {mode === "signup" && <p>{t("auth.haveAccount")} <Link to="/login" className="font-medium text-primary hover:underline">{t("auth.signIn")}</Link></p>}
              {(mode === "forgot-password" || mode === "reset-password") && <Link to="/login" className="text-primary hover:underline">{t("common.back")}</Link>}
            </div>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
