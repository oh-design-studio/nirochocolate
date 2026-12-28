"use client";

import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { useToast } from "@/components/providers/toast-provider";
import { isSupabaseConfigured } from "@/lib/env";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

type AuthMode = "login" | "signup" | "forgot" | "update-password";

/** Minimalist full-screen authentication form (Email & Password, no social providers). */
export function LoginForm() {
  const router = useRouter();
  const toast = useToast();
  const searchParams = useSearchParams();
  const rawMode = searchParams.get("mode");
  const rawNext = searchParams.get("next");
  const rawError = searchParams.get("error");

  const safeNext =
    rawNext && rawNext.startsWith("/") && !rawNext.startsWith("//")
      ? rawNext
      : "/account";

  const [mode, setMode] = useState<AuthMode>(
    rawMode === "update-password" ? "update-password" : "login"
  );
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isRedirecting, setIsRedirecting] = useState(false);
  const [redirectMessage, setRedirectMessage] = useState("Redirecting...");
  const shouldResetOnHideRef = useRef(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(
    rawError === "auth_link_invalid"
      ? "That verification or reset link has expired or is invalid. Please request a new one."
      : rawError === "supabase_unconfigured"
        ? "Authentication is not active yet — add your Supabase keys to .env.local."
        : null
  );

  useEffect(() => {
    if (rawMode === "update-password") {
      setMode("update-password");
    }
  }, [rawMode]);

  // Next.js cacheComponents preserves routes inside React <Activity> across navigations.
  // Reset transient redirect/submit state and passwords when /login is hidden or unmounted.
  useLayoutEffect(() => {
    return () => {
      if (shouldResetOnHideRef.current) {
        shouldResetOnHideRef.current = false;
        setIsRedirecting(false);
        setIsSubmitting(false);
        setRedirectMessage("Redirecting...");
        setPassword("");
        setConfirmPassword("");
        setShowPassword(false);
        setShowConfirmPassword(false);
        setErrorMessage(null);
      }
    };
  }, []);

  const switchMode = (nextMode: AuthMode) => {
    setMode(nextMode);
    setShowPassword(false);
    setShowConfirmPassword(false);
    setErrorMessage(null);
  };

  const handleClose = () => {
    if (typeof window !== "undefined" && window.history.length > 1) {
      router.back();
      return;
    }
    router.push("/");
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setErrorMessage(null);

    const trimmedEmail = email.trim();
    if (mode !== "update-password" && !trimmedEmail) {
      setErrorMessage("Please enter your email address.");
      return;
    }

    if (mode !== "forgot" && password.length < 6) {
      setErrorMessage("Password must be at least 6 characters.");
      return;
    }

    if (mode === "update-password" && password !== confirmPassword) {
      setErrorMessage("Passwords do not match.");
      return;
    }

    if (!isSupabaseConfigured()) {
      setErrorMessage(
        "Authentication is not active yet — add your Supabase keys to .env.local to enable live sign in."
      );
      return;
    }

    setIsSubmitting(true);
    let redirecting = false;
    try {
      const supabase = createSupabaseBrowserClient();

      if (mode === "login") {
        const { error } = await supabase.auth.signInWithPassword({
          email: trimmedEmail,
          password,
        });
        if (error) {
          setErrorMessage(error.message);
          return;
        }
        redirecting = true;
        shouldResetOnHideRef.current = true;
        setRedirectMessage("Signed in! Redirecting you back...");
        setIsRedirecting(true);
        router.push(safeNext);
        router.refresh();
        return;
      }

      if (mode === "signup") {
        const emailRedirectTo = `${window.location.origin}/auth/confirm?next=${encodeURIComponent(
          safeNext
        )}`;
        const { data, error } = await supabase.auth.signUp({
          email: trimmedEmail,
          password,
          options: {
            emailRedirectTo,
          },
        });
        if (error) {
          setErrorMessage(error.message);
          return;
        }
        if (data.session) {
          redirecting = true;
          shouldResetOnHideRef.current = true;
          setRedirectMessage("Account created! Redirecting...");
          setIsRedirecting(true);
          router.push(safeNext);
          router.refresh();
          return;
        }
        toast.success(
          "Account created. Please check your inbox and click the confirmation link to activate your account.",
          { duration: 7000 }
        );
        return;
      }

      if (mode === "forgot") {
        const redirectTo = `${window.location.origin}/auth/confirm?next=${encodeURIComponent(
          "/login?mode=update-password"
        )}`;
        const { error } = await supabase.auth.resetPasswordForEmail(
          trimmedEmail,
          { redirectTo }
        );
        if (error) {
          setErrorMessage(error.message);
          return;
        }
        toast.success(
          "Password reset instructions have been sent to your email.",
          { duration: 7000 }
        );
        return;
      }

      const { error } = await supabase.auth.updateUser({ password });
      if (error) {
        setErrorMessage(error.message);
        return;
      }
      redirecting = true;
      shouldResetOnHideRef.current = true;
      setRedirectMessage(
        "Password updated! Redirecting to your account..."
      );
      setIsRedirecting(true);
      toast.success("Password updated successfully.");
      router.push("/account");
      router.refresh();
    } catch {
      redirecting = false;
      shouldResetOnHideRef.current = false;
      setIsRedirecting(false);
      setErrorMessage("Something went wrong. Please try again.");
    } finally {
      if (!redirecting) {
        setIsSubmitting(false);
      }
    }
  };

  const heading =
    mode === "login"
      ? "Log In"
      : mode === "signup"
        ? "Sign Up"
        : mode === "forgot"
          ? "Reset Password"
          : "Set New Password";

  const buttonLabel =
    mode === "login"
      ? "Log In"
      : mode === "signup"
        ? "Sign Up"
        : mode === "forgot"
          ? "Send Reset Link"
          : "Update Password";

  return (
    <div className="relative min-h-screen w-full bg-white text-neutral-900 flex flex-col items-center justify-center px-5 py-16">
      {/* Top-Right Close Button */}
      <button
        type="button"
        onClick={handleClose}
        aria-label="Close login page"
        className="fixed top-5 right-5 sm:top-7 sm:right-8 p-2 text-neutral-700 hover:text-black transition-colors cursor-pointer"
      >
        <svg
          className="w-5 h-5"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M18 6L6 18" />
          <path d="M6 6l12 12" />
        </svg>
      </button>

      {/* Centered Auth Card */}
      <div className="w-full max-w-[330px] sm:max-w-[350px] flex flex-col items-center">
        <h1 className="font-serif text-[34px] sm:text-[42px] font-normal text-neutral-900 leading-tight text-center mb-3">
          {heading}
        </h1>

        {mode !== "update-password" && (
          <p className="font-mulish text-xs sm:text-[13px] text-neutral-700 text-center mb-9">
            {mode === "login" ? (
              <>
                New to this site?{" "}
                <button
                  type="button"
                  onClick={() => switchMode("signup")}
                  className="text-[#6b5b7b] hover:text-[#4e3f5c] transition-colors cursor-pointer"
                >
                  Sign Up
                </button>
              </>
            ) : (
              <>
                Already have an account?{" "}
                <button
                  type="button"
                  onClick={() => switchMode("login")}
                  className="text-[#6b5b7b] hover:text-[#4e3f5c] transition-colors cursor-pointer"
                >
                  Log In
                </button>
              </>
            )}
          </p>
        )}

        <form onSubmit={handleSubmit} className="w-full flex flex-col" noValidate>
          {mode !== "update-password" && (
            <div className="mb-5">
              <label
                htmlFor="auth-email"
                className="block font-mulish text-xs text-neutral-600 mb-1"
              >
                Email
              </label>
              <input
                id="auth-email"
                type="email"
                autoComplete="email"
                autoFocus
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-transparent border-b border-neutral-800 focus:border-black py-2 font-mulish text-sm text-neutral-900 outline-none rounded-none"
              />
            </div>
          )}

          {mode !== "forgot" && (
            <div className="mb-4">
              <label
                htmlFor="auth-password"
                className="block font-mulish text-xs text-neutral-600 mb-1"
              >
                {mode === "update-password" ? "New Password" : "Password"}
              </label>
              <div className="relative">
                <input
                  id="auth-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete={
                    mode === "login" ? "current-password" : "new-password"
                  }
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-transparent border-b border-neutral-800 focus:border-black py-2 pr-9 font-mulish text-sm text-neutral-900 outline-none rounded-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  aria-pressed={showPassword}
                  className="absolute right-0 top-1/2 -translate-y-1/2 p-1 text-neutral-500 hover:text-neutral-900 transition-colors cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" strokeWidth={1.75} />
                  ) : (
                    <Eye className="w-4 h-4" strokeWidth={1.75} />
                  )}
                </button>
              </div>
            </div>
          )}

          {mode === "update-password" && (
            <div className="mb-5">
              <label
                htmlFor="auth-confirm-password"
                className="block font-mulish text-xs text-neutral-600 mb-1"
              >
                Confirm New Password
              </label>
              <div className="relative">
                <input
                  id="auth-confirm-password"
                  type={showConfirmPassword ? "text" : "password"}
                  autoComplete="new-password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full bg-transparent border-b border-neutral-800 focus:border-black py-2 pr-9 font-mulish text-sm text-neutral-900 outline-none rounded-none"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((prev) => !prev)}
                  aria-label={
                    showConfirmPassword
                      ? "Hide confirm password"
                      : "Show confirm password"
                  }
                  aria-pressed={showConfirmPassword}
                  className="absolute right-0 top-1/2 -translate-y-1/2 p-1 text-neutral-500 hover:text-neutral-900 transition-colors cursor-pointer"
                >
                  {showConfirmPassword ? (
                    <EyeOff className="w-4 h-4" strokeWidth={1.75} />
                  ) : (
                    <Eye className="w-4 h-4" strokeWidth={1.75} />
                  )}
                </button>
              </div>
            </div>
          )}

          {mode === "login" && (
            <div className="mb-5">
              <button
                type="button"
                onClick={() => switchMode("forgot")}
                className="font-mulish text-xs underline underline-offset-2 text-neutral-800 hover:text-black transition-colors cursor-pointer"
              >
                Forgot password?
              </button>
            </div>
          )}

          {errorMessage && (
            <p
              role="alert"
              className="font-mulish text-xs px-3 py-2.5 mb-4 border text-red-800 bg-red-50 border-red-200"
            >
              {errorMessage}
            </p>
          )}

          <button
            type="submit"
            disabled={isSubmitting || isRedirecting}
            className="w-full h-11 bg-[#5d516b] hover:bg-[#4a4056] disabled:opacity-70 text-white font-mulish text-xs sm:text-[13px] tracking-wide transition-colors cursor-pointer mt-1 inline-flex items-center justify-center gap-2"
          >
            {(isSubmitting || isRedirecting) && (
              <Loader2 className="w-4 h-4 animate-spin" strokeWidth={2} />
            )}
            <span>
              {isRedirecting
                ? redirectMessage
                : isSubmitting
                  ? "Please wait..."
                  : buttonLabel}
            </span>
          </button>
        </form>

        <Link
          href="/"
          className="mt-8 font-mulish text-[11px] text-neutral-400 hover:text-neutral-700 transition-colors"
        >
          Back to home
        </Link>
      </div>

      {/* Redirect Loader Overlay (Test 9) */}
      {isRedirecting && (
        <div
          role="dialog"
          aria-modal="true"
          aria-live="assertive"
          aria-label={redirectMessage}
          className="fixed inset-0 z-[130] bg-white/85 backdrop-blur-[2px] flex items-center justify-center p-5"
        >
          <div className="flex flex-col items-center gap-3 text-center">
            <Loader2
              className="w-7 h-7 text-[#5d516b] animate-spin"
              strokeWidth={1.8}
            />
            <p className="font-mulish text-sm text-neutral-800 font-medium">
              {redirectMessage}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
