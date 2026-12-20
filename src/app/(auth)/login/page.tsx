import { Suspense } from "react";
import type { Metadata } from "next";
import { LoginForm } from "@/components/sections/auth/LoginForm";

export const metadata: Metadata = {
  title: "Log In | Jenwey Tea Co.",
  description: "Sign in or create an account to manage your orders.",
};

function LoginFallback() {
  return (
    <div className="min-h-screen w-full bg-white flex items-center justify-center">
      <div className="w-full max-w-[330px] animate-pulse space-y-5">
        <div className="h-10 w-32 bg-neutral-200 mx-auto" />
        <div className="h-4 w-44 bg-neutral-100 mx-auto" />
        <div className="h-10 w-full bg-neutral-100" />
        <div className="h-10 w-full bg-neutral-100" />
        <div className="h-11 w-full bg-neutral-200" />
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<LoginFallback />}>
      <LoginForm />
    </Suspense>
  );
}
