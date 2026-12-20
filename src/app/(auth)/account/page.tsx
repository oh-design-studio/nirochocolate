import { Suspense } from "react";
import type { Metadata } from "next";
import { io } from "next/cache";
import { redirect } from "next/navigation";
import { Navbar } from "@/components/navbar";
import { AccountDashboard } from "@/components/sections/account/AccountDashboard";
import { FooterSection } from "@/components/sections/FooterSection";
import { FloatingActionButtons } from "@/components/floating-action-buttons";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type {
  AddressRow,
  OrderWithItems,
  ProfileRow,
} from "@/types/database";

export const metadata: Metadata = {
  title: "My Account | Jenwey Tea Co.",
  description: "Manage your account details, saved addresses, and orders.",
};

async function AccountContent({
  searchParams,
}: {
  searchParams: Promise<{ returnTo?: string }>;
}) {
  await io();
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    redirect("/login?error=supabase_unconfigured");
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const resolvedSearchParams = await searchParams;
  const rawReturnTo = resolvedSearchParams.returnTo;
  const returnTo =
    rawReturnTo && rawReturnTo.startsWith("/") && !rawReturnTo.startsWith("//")
      ? rawReturnTo
      : null;

  if (!user) {
    const nextTarget = returnTo
      ? `/account?returnTo=${encodeURIComponent(returnTo)}`
      : "/account";
    redirect(`/login?next=${encodeURIComponent(nextTarget)}`);
  }

  const [profileRes, addressesRes, ordersRes] = await Promise.all([
    supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .maybeSingle(),
    supabase
      .from("addresses")
      .select("*")
      .eq("user_id", user.id)
      .order("is_default", { ascending: false })
      .order("created_at", { ascending: false }),
    supabase
      .from("orders")
      .select("*, order_items(*)")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false }),
  ]);

  const loadError =
    profileRes.error?.message ??
    addressesRes.error?.message ??
    ordersRes.error?.message ??
    null;

  return (
    <AccountDashboard
      email={user.email ?? ""}
      createdAt={user.created_at}
      profile={(profileRes.data as ProfileRow | null) ?? null}
      addresses={(addressesRes.data as AddressRow[] | null) ?? []}
      orders={(ordersRes.data as OrderWithItems[] | null) ?? []}
      loadError={loadError}
      returnTo={returnTo}
    />
  );
}

function AccountSkeleton() {
  return (
    <section className="relative z-20 w-full flex-1 bg-[#F6F4EF] text-neutral-900 pt-10 sm:pt-14 pb-24 sm:pb-32 px-4 sm:px-6 lg:px-12 xl:px-16">
      <div className="w-full max-w-[1100px] mx-auto animate-pulse space-y-8">
        <div className="h-12 w-56 bg-neutral-300/60" />
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
          <div className="md:col-span-5 h-56 bg-white border border-neutral-200" />
          <div className="md:col-span-7 space-y-6">
            <div className="h-36 bg-white border border-neutral-200" />
            <div className="h-44 bg-white border border-neutral-200" />
          </div>
        </div>
      </div>
    </section>
  );
}

export default function AccountPage({
  searchParams,
}: {
  searchParams: Promise<{ returnTo?: string }>;
}) {
  return (
    <div className="min-h-screen bg-[#131313] text-[#f5f5f5] flex flex-col selection:bg-amber-900/40 selection:text-amber-100">
      <Navbar />

      <main className="flex-1 flex flex-col">
        <Suspense fallback={<AccountSkeleton />}>
          <AccountContent searchParams={searchParams} />
        </Suspense>
        <FooterSection showTestimonials={false} showSeal={false} />
      </main>

      <FloatingActionButtons />
    </div>
  );
}
