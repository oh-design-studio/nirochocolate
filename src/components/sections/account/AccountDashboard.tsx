"use client";

import React, { useState, useTransition } from "react";
import Link from "next/link";
import { Loader2, Pencil, Star, Trash2, X } from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/env";
import { useToast } from "@/components/providers/toast-provider";
import { PhoneInput } from "@/components/ui/phone-input";
import { AccountOrderHistory } from "@/components/sections/account/AccountOrderHistory";
import type { AddressRow, OrderWithItems, ProfileRow } from "@/types/database";
import {
  deleteAddressAction,
  saveAddressAction,
  setDefaultAddressAction,
  updateProfileAction,
} from "@/app/(auth)/account/actions";

interface AccountDashboardProps {
  email: string;
  createdAt?: string | null;
  profile: ProfileRow | null;
  addresses: AddressRow[];
  orders: OrderWithItems[];
  loadError?: string | null;
  returnTo?: string | null;
}

type AccountTab = "orders" | "profile" | "addresses";

interface FeedbackBannerProps {
  message: string | null;
}

function FeedbackBanner({ message }: FeedbackBannerProps) {
  if (!message) return null;
  return (
    <p
      role="alert"
      className="font-mulish text-xs px-3.5 py-2.5 border text-red-800 bg-red-50 border-red-200"
    >
      {message}
    </p>
  );
}

/** Authenticated customer account dashboard with tabbed navigation matching the atelier theme. */
export function AccountDashboard({
  email,
  createdAt,
  profile,
  addresses,
  orders,
  loadError,
  returnTo,
}: AccountDashboardProps) {
  const toast = useToast();

  // If arriving from checkout to finish details, jump right to the missing section
  const initialTab: AccountTab = returnTo
    ? !profile?.full_name?.trim()
      ? "profile"
      : addresses.length === 0
        ? "addresses"
        : "orders"
    : "orders";

  const [activeTab, setActiveTab] = useState<AccountTab>(initialTab);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [isSendingReset, setIsSendingReset] = useState(false);

  // Profile form state
  const [fullName, setFullName] = useState(profile?.full_name ?? "");
  const [phone, setPhone] = useState(profile?.phone ?? "");
  const [dateOfBirth, setDateOfBirth] = useState(profile?.date_of_birth ?? "");
  const [profileError, setProfileError] = useState<string | null>(null);
  const [isSavingProfile, startProfileTransition] = useTransition();

  // Address form state
  const [isAddressFormOpen, setIsAddressFormOpen] = useState(false);
  const [editingAddress, setEditingAddress] = useState<AddressRow | null>(null);
  const [addressError, setAddressError] = useState<string | null>(null);
  const [busyAddressId, setBusyAddressId] = useState<string | null>(null);
  const [isSavingAddress, startAddressTransition] = useTransition();

  const handleSignOut = async () => {
    setIsSigningOut(true);
    try {
      if (isSupabaseConfigured()) {
        const supabase = createSupabaseBrowserClient();
        await supabase.auth.signOut();
      }
      // Full reload clears all client-side route state preserved by Next.js <Activity>
      window.location.href = "/";
    } catch {
      setIsSigningOut(false);
    }
  };

  const handleSendPasswordReset = async () => {
    if (!isSupabaseConfigured()) {
      toast.error("Authentication service is not configured.");
      return;
    }
    setIsSendingReset(true);
    try {
      const supabase = createSupabaseBrowserClient();
      const redirectTo = `${window.location.origin}/auth/confirm?next=${encodeURIComponent(
        "/login?mode=update-password"
      )}`;
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo,
      });
      if (error) {
        toast.error(error.message);
        return;
      }
      toast.success("Password reset link sent to your email address.", {
        duration: 6000,
      });
    } catch {
      toast.error("Unable to send reset link right now. Please try again.");
    } finally {
      setIsSendingReset(false);
    }
  };

  const handleProfileSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setProfileError(null);
    const formData = new FormData(event.currentTarget);

    startProfileTransition(async () => {
      const result = await updateProfileAction(formData);
      if (result.ok) {
        toast.success(result.message);
      } else {
        setProfileError(result.error);
      }
    });
  };

  const openNewAddressForm = () => {
    setEditingAddress(null);
    setAddressError(null);
    setIsAddressFormOpen(true);
  };

  const openEditAddressForm = (address: AddressRow) => {
    setEditingAddress(address);
    setAddressError(null);
    setIsAddressFormOpen(true);
  };

  const closeAddressForm = () => {
    setIsAddressFormOpen(false);
    setEditingAddress(null);
  };

  const handleAddressSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setAddressError(null);
    const formData = new FormData(event.currentTarget);

    startAddressTransition(async () => {
      const result = await saveAddressAction(formData);
      if (result.ok) {
        toast.success(result.message);
        closeAddressForm();
      } else {
        setAddressError(result.error);
      }
    });
  };

  const handleSetDefault = (addressId: string) => {
    setAddressError(null);
    setBusyAddressId(addressId);
    startAddressTransition(async () => {
      const result = await setDefaultAddressAction(addressId);
      setBusyAddressId(null);
      if (result.ok) {
        toast.success(result.message);
      } else {
        setAddressError(result.error);
      }
    });
  };

  const handleDeleteAddress = (addressId: string) => {
    setAddressError(null);
    setBusyAddressId(addressId);
    startAddressTransition(async () => {
      const result = await deleteAddressAction(addressId);
      setBusyAddressId(null);
      if (result.ok) {
        if (editingAddress?.id === addressId) {
          closeAddressForm();
        }
        toast.success(result.message);
      } else {
        setAddressError(result.error);
      }
    });
  };

  const memberSince = createdAt
    ? new Date(createdAt).toLocaleDateString("en-IN", {
      year: "numeric",
      month: "short",
      day: "numeric",
    })
    : null;

  const tabs: { id: AccountTab; label: string }[] = [
    { id: "orders", label: `Order History (${orders.length})` },
    { id: "addresses", label: "Saved Addresses" },
    { id: "profile", label: "Profile & Settings" },
  ];

  return (
    <section className="relative z-20 w-full flex-1 bg-[#F6F4EF] text-neutral-900 pt-10 sm:pt-14 pb-24 sm:pb-32 px-4 sm:px-6 lg:px-12 xl:px-16">
      <div className="w-full max-w-[1160px] mx-auto">
        {/* Header */}
        <div className="pb-6 border-b border-neutral-300">
          <h1 className="font-serif text-3xl sm:text-4xl font-normal text-neutral-900">
            My Account
          </h1>
        </div>

        {/* Horizontal Tab Navigation */}
        <nav
          aria-label="Account sections"
          className="flex items-center gap-6 sm:gap-8 border-b border-neutral-300/80 mb-8 sm:mb-10 overflow-x-auto no-scrollbar"
        >
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveTab(tab.id)}
                className={`relative shrink-0 py-3.5 font-mulish text-xs sm:text-[13px] transition-colors cursor-pointer whitespace-nowrap ${isActive
                  ? "text-neutral-950 font-semibold"
                  : "text-neutral-500 hover:text-neutral-900 font-medium"
                  }`}
              >
                {tab.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute bottom-0 left-0 right-0 h-[2px] bg-neutral-900"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {loadError && (
          <div className="mb-8">
            <FeedbackBanner message={loadError} />
          </div>
        )}

        {returnTo && (
          <div className="mb-8 bg-white border border-neutral-900 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <p className="font-mulish text-xs sm:text-sm text-neutral-800">
              Complete your <strong>name, phone number,</strong> and{" "}
              <strong>delivery address</strong>, then return to your cart to
              finish payment.
            </p>
            <Link
              href={returnTo}
              className="shrink-0 px-5 h-9 bg-[#181818] hover:bg-black text-white font-mulish text-xs uppercase tracking-[0.14em] inline-flex items-center justify-center transition-colors"
            >
              Return to Checkout &rarr;
            </Link>
          </div>
        )}

        {/* TAB 1: ORDER HISTORY (Master-Detail) */}
        {activeTab === "orders" && <AccountOrderHistory orders={orders} />}

        {/* TAB 2: PROFILE & SETTINGS (2-Column) */}
        {activeTab === "profile" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
            {/* Left Column: Personal Information */}
            <div className="lg:col-span-6 bg-white border border-neutral-200 rounded-lg p-6 sm:p-8 flex flex-col h-full">
              <div className="pb-4 mb-6 border-b border-neutral-200">
                <h2 className="font-serif text-xl sm:text-[22px] text-neutral-900">
                  Personal Information
                </h2>
              </div>

              <form
                onSubmit={handleProfileSubmit}
                className="flex-1 flex flex-col gap-4"
              >
                <div>
                  <label
                    htmlFor="profile-full-name"
                    className="block font-mulish text-[11px] uppercase tracking-[0.1em] text-neutral-500 mb-1.5"
                  >
                    Full Name
                  </label>
                  <input
                    id="profile-full-name"
                    name="full_name"
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Enter your full name"
                    className="w-full h-10 border border-neutral-300 px-3 font-mulish text-sm text-neutral-900 bg-white outline-none focus:border-neutral-900 transition-colors"
                  />
                </div>

                <div>
                  <label
                    htmlFor="profile-phone"
                    className="block font-mulish text-[11px] uppercase tracking-[0.1em] text-neutral-500 mb-1.5"
                  >
                    Phone Number
                  </label>
                  <PhoneInput
                    id="profile-phone"
                    name="phone"
                    value={phone}
                    onChange={setPhone}
                  />
                  <p className="mt-1 font-mulish text-[11px] text-neutral-500">
                    Your account contact &mdash; used for digital orders and to
                    prefill new addresses.
                  </p>
                </div>

                <div>
                  <label
                    htmlFor="profile-dob"
                    className="block font-mulish text-[11px] uppercase tracking-[0.1em] text-neutral-500 mb-1.5"
                  >
                    Date of Birth
                  </label>
                  <input
                    id="profile-dob"
                    name="date_of_birth"
                    type="date"
                    value={dateOfBirth}
                    onChange={(e) => setDateOfBirth(e.target.value)}
                    className="w-full h-10 border border-neutral-300 px-3 font-mulish text-sm text-neutral-900 bg-white outline-none focus:border-neutral-900 transition-colors"
                  />
                </div>

                <FeedbackBanner message={profileError} />

                <button
                  type="submit"
                  disabled={isSavingProfile}
                  className="mt-auto self-start w-full sm:w-auto px-8 h-10 bg-[#181818] hover:bg-black disabled:opacity-60 text-white font-mulish text-xs uppercase tracking-[0.14em] transition-colors cursor-pointer"
                >
                  {isSavingProfile ? "Saving..." : "Save Profile"}
                </button>
              </form>
            </div>

            {/* Right Column: Account Settings */}
            <div className="lg:col-span-6 bg-white border border-neutral-200 rounded-lg p-6 sm:p-8 flex flex-col h-full gap-6">
              <div>
                <div className="pb-4 mb-5 border-b border-neutral-200">
                  <h2 className="font-serif text-xl sm:text-[22px] text-neutral-900">
                    Account Settings
                  </h2>
                </div>
                <div className="font-mulish text-sm space-y-3.5 text-neutral-700">
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.12em] text-neutral-500">
                      Email Address
                    </p>
                    <p className="text-neutral-900 font-medium break-all mt-0.5">
                      {email}
                    </p>
                  </div>
                  {memberSince && (
                    <div>
                      <p className="text-[11px] uppercase tracking-[0.12em] text-neutral-500">
                        Member Since
                      </p>
                      <p className="text-neutral-900 mt-0.5">{memberSince}</p>
                    </div>
                  )}
                </div>
              </div>

              <div className="pt-5 border-t border-neutral-200 space-y-3">
                <h3 className="font-serif text-lg text-neutral-900">
                  Password &amp; Security
                </h3>
                <p className="font-mulish text-xs sm:text-sm text-neutral-600 leading-relaxed">
                  Send a secure password reset link to{" "}
                  <span className="font-medium text-neutral-900">{email}</span>.
                </p>
                <button
                  type="button"
                  onClick={handleSendPasswordReset}
                  disabled={isSendingReset}
                  className="w-full sm:w-auto px-5 h-10 border border-neutral-900 text-neutral-900 hover:bg-neutral-900 hover:text-white font-mulish text-xs uppercase tracking-[0.14em] transition-colors cursor-pointer disabled:opacity-60"
                >
                  {isSendingReset ? "Sending..." : "Send Password Reset Link"}
                </button>
              </div>

              <div className="pt-5 border-t border-neutral-200 space-y-3">
                <h3 className="font-serif text-lg text-neutral-900">Session</h3>
                <button
                  type="button"
                  onClick={handleSignOut}
                  disabled={isSigningOut}
                  className="w-full sm:w-auto px-5 h-10 bg-[#181818] hover:bg-black text-white font-mulish text-xs uppercase tracking-[0.14em] transition-colors cursor-pointer disabled:opacity-60"
                >
                  {isSigningOut ? "Signing out..." : "Sign Out"}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: SAVED ADDRESSES */}
        {activeTab === "addresses" && (() => {
          const defaultAddress =
            addresses.find((a) => a.is_default) ?? addresses[0] ?? null;
          const otherAddresses = defaultAddress
            ? addresses.filter((a) => a.id !== defaultAddress.id)
            : [];
          const nameParts = (defaultAddress?.recipient_name ?? "")
            .trim()
            .split(/\s+/)
            .filter(Boolean);
          const firstName = nameParts[0] ?? "";
          const lastName = nameParts.slice(1).join(" ");

          return (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
              {/* Left Column: Default Shipping Address */}
              <div className="lg:col-span-5 bg-white border border-neutral-200 rounded-lg p-6 sm:p-7 space-y-5">
                <div className="flex items-center justify-between gap-3 pb-4 border-b border-neutral-200">
                  <h2 className="font-serif text-xl sm:text-[22px] text-neutral-900">
                    Default Shipping Address
                  </h2>
                  {defaultAddress && (
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => openEditAddressForm(defaultAddress)}
                        disabled={busyAddressId === defaultAddress.id}
                        aria-label="Edit default address"
                        title="Edit address"
                        className="w-8 h-8 rounded-md border border-neutral-200 hover:border-neutral-900 hover:bg-neutral-50 text-neutral-700 hover:text-neutral-950 inline-flex items-center justify-center transition-colors cursor-pointer disabled:opacity-50"
                      >
                        <Pencil className="w-3.5 h-3.5" strokeWidth={1.75} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteAddress(defaultAddress.id)}
                        disabled={busyAddressId === defaultAddress.id}
                        aria-label="Delete default address"
                        title="Delete address"
                        className="w-8 h-8 rounded-md border border-neutral-200 hover:border-red-300 hover:bg-red-50 text-neutral-500 hover:text-red-700 inline-flex items-center justify-center transition-colors cursor-pointer disabled:opacity-50"
                      >
                        <Trash2 className="w-3.5 h-3.5" strokeWidth={1.75} />
                      </button>
                    </div>
                  )}
                </div>

                {defaultAddress ? (
                  <dl className="font-mulish space-y-4 text-sm">
                    {lastName ? (
                      <>
                        <div>
                          <dt className="text-[11px] text-neutral-500 mb-0.5">
                            First Name
                          </dt>
                          <dd className="text-neutral-900 font-medium">
                            {firstName}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-[11px] text-neutral-500 mb-0.5">
                            Last Name
                          </dt>
                          <dd className="text-neutral-900 font-medium">
                            {lastName}
                          </dd>
                        </div>
                      </>
                    ) : (
                      <div>
                        <dt className="text-[11px] text-neutral-500 mb-0.5">
                          Recipient Name
                        </dt>
                        <dd className="text-neutral-900 font-medium">
                          {defaultAddress.recipient_name}
                        </dd>
                      </div>
                    )}

                    <div>
                      <dt className="text-[11px] text-neutral-500 mb-0.5">
                        Address Line 1
                      </dt>
                      <dd className="text-neutral-900 font-medium">
                        {defaultAddress.line1}
                      </dd>
                    </div>

                    {defaultAddress.line2 && (
                      <div>
                        <dt className="text-[11px] text-neutral-500 mb-0.5">
                          Address Line 2
                        </dt>
                        <dd className="text-neutral-900 font-medium">
                          {defaultAddress.line2}
                        </dd>
                      </div>
                    )}

                    <div>
                      <dt className="text-[11px] text-neutral-500 mb-0.5">
                        City
                      </dt>
                      <dd className="text-neutral-900 font-medium">
                        {defaultAddress.city}
                      </dd>
                    </div>

                    <div>
                      <dt className="text-[11px] text-neutral-500 mb-0.5">
                        State / Region
                      </dt>
                      <dd className="text-neutral-900 font-medium">
                        {defaultAddress.state}
                      </dd>
                    </div>

                    <div>
                      <dt className="text-[11px] text-neutral-500 mb-0.5">
                        Postal Code
                      </dt>
                      <dd className="text-neutral-900 font-medium">
                        {defaultAddress.postal_code}
                      </dd>
                    </div>

                    <div>
                      <dt className="text-[11px] text-neutral-500 mb-0.5">
                        Country
                      </dt>
                      <dd className="text-neutral-900 font-medium">
                        {defaultAddress.country}
                      </dd>
                    </div>

                    <div>
                      <dt className="text-[11px] text-neutral-500 mb-0.5">
                        Phone Number
                      </dt>
                      <dd className="text-neutral-900 font-medium">
                        {defaultAddress.phone}
                      </dd>
                    </div>
                  </dl>
                ) : (
                  <div className="space-y-4">
                    <p className="font-mulish text-sm text-neutral-600 leading-relaxed">
                      No saved addresses yet. Add a delivery address to speed up
                      checkout.
                    </p>
                    {!isAddressFormOpen && (
                      <button
                        type="button"
                        onClick={openNewAddressForm}
                        className="px-4 h-9 rounded-md border border-neutral-900 text-neutral-900 hover:bg-neutral-900 hover:text-white font-mulish text-xs font-medium transition-colors cursor-pointer"
                      >
                        + Add New Address
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* Right Column: Other Addresses + Add/Edit Form */}
              <div className="lg:col-span-7 bg-white border border-neutral-200 rounded-lg p-6 sm:p-7 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-neutral-200">
                  <h2 className="font-serif text-xl sm:text-[22px] text-neutral-900">
                    Other Addresses
                  </h2>
                  {!isAddressFormOpen && (
                    <button
                      type="button"
                      onClick={openNewAddressForm}
                      className="px-3.5 h-8 rounded-md border border-neutral-300 hover:border-neutral-900 bg-white text-neutral-900 font-mulish text-xs font-medium transition-colors cursor-pointer"
                    >
                      + Add New Address
                    </button>
                  )}
                </div>

                <FeedbackBanner message={addressError} />

                {isAddressFormOpen && (
                  <form
                    key={editingAddress?.id ?? "new-address"}
                    onSubmit={handleAddressSubmit}
                    className="rounded-lg border border-neutral-200 bg-[#FAF9F6] p-5 space-y-4"
                  >
                    <input
                      type="hidden"
                      name="id"
                      value={editingAddress?.id ?? ""}
                    />

                    <div className="flex items-center justify-between">
                      <h3 className="font-serif text-lg text-neutral-900">
                        {editingAddress ? "Edit Address" : "Add New Address"}
                      </h3>
                      <button
                        type="button"
                        onClick={closeAddressForm}
                        aria-label="Close address form"
                        title="Close"
                        className="w-8 h-8 rounded-md border border-neutral-200 hover:border-neutral-900 hover:bg-neutral-100 text-neutral-600 hover:text-neutral-950 inline-flex items-center justify-center transition-colors cursor-pointer"
                      >
                        <X className="w-4 h-4" strokeWidth={1.75} />
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label
                          htmlFor="addr-label"
                          className="block font-mulish text-[11px] uppercase tracking-[0.08em] text-neutral-500 mb-1"
                        >
                          Label *
                        </label>
                        <input
                          id="addr-label"
                          name="label"
                          type="text"
                          required
                          defaultValue={editingAddress?.label ?? "Home"}
                          placeholder="Home / Office"
                          className="w-full h-10 border border-neutral-300 px-3 font-mulish text-sm text-neutral-900 bg-white outline-none focus:border-neutral-900"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="addr-recipient"
                          className="block font-mulish text-[11px] uppercase tracking-[0.08em] text-neutral-500 mb-1"
                        >
                          Recipient Name *
                        </label>
                        <input
                          id="addr-recipient"
                          name="recipient_name"
                          type="text"
                          required
                          defaultValue={
                            editingAddress?.recipient_name ?? fullName
                          }
                          className="w-full h-10 border border-neutral-300 px-3 font-mulish text-sm text-neutral-900 bg-white outline-none focus:border-neutral-900"
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label
                          htmlFor="addr-phone"
                          className="block font-mulish text-[11px] uppercase tracking-[0.08em] text-neutral-500 mb-1"
                        >
                          Phone *
                        </label>
                        <PhoneInput
                          id="addr-phone"
                          name="phone"
                          required
                          defaultValue={editingAddress?.phone ?? phone}
                        />
                        <p className="mt-1 font-mulish text-[11px] text-neutral-500">
                          Courier contact for this delivery address.
                        </p>
                      </div>

                      <div className="sm:col-span-2">
                        <label
                          htmlFor="addr-line1"
                          className="block font-mulish text-[11px] uppercase tracking-[0.08em] text-neutral-500 mb-1"
                        >
                          Address Line 1 *
                        </label>
                        <input
                          id="addr-line1"
                          name="line1"
                          type="text"
                          required
                          defaultValue={editingAddress?.line1 ?? ""}
                          placeholder="Flat / House No., Building, Street"
                          className="w-full h-10 border border-neutral-300 px-3 font-mulish text-sm text-neutral-900 bg-white outline-none focus:border-neutral-900"
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label
                          htmlFor="addr-line2"
                          className="block font-mulish text-[11px] uppercase tracking-[0.08em] text-neutral-500 mb-1"
                        >
                          Address Line 2 (Optional)
                        </label>
                        <input
                          id="addr-line2"
                          name="line2"
                          type="text"
                          defaultValue={editingAddress?.line2 ?? ""}
                          placeholder="Area, Landmark"
                          className="w-full h-10 border border-neutral-300 px-3 font-mulish text-sm text-neutral-900 bg-white outline-none focus:border-neutral-900"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="addr-city"
                          className="block font-mulish text-[11px] uppercase tracking-[0.08em] text-neutral-500 mb-1"
                        >
                          City *
                        </label>
                        <input
                          id="addr-city"
                          name="city"
                          type="text"
                          required
                          defaultValue={editingAddress?.city ?? ""}
                          className="w-full h-10 border border-neutral-300 px-3 font-mulish text-sm text-neutral-900 bg-white outline-none focus:border-neutral-900"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="addr-state"
                          className="block font-mulish text-[11px] uppercase tracking-[0.08em] text-neutral-500 mb-1"
                        >
                          State *
                        </label>
                        <input
                          id="addr-state"
                          name="state"
                          type="text"
                          required
                          defaultValue={editingAddress?.state ?? ""}
                          className="w-full h-10 border border-neutral-300 px-3 font-mulish text-sm text-neutral-900 bg-white outline-none focus:border-neutral-900"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="addr-postal"
                          className="block font-mulish text-[11px] uppercase tracking-[0.08em] text-neutral-500 mb-1"
                        >
                          PIN Code *
                        </label>
                        <input
                          id="addr-postal"
                          name="postal_code"
                          type="text"
                          inputMode="numeric"
                          pattern="\d{4,10}"
                          maxLength={10}
                          required
                          onInput={(e) => {
                            e.currentTarget.value =
                              e.currentTarget.value.replace(/\D/g, "");
                          }}
                          defaultValue={editingAddress?.postal_code ?? ""}
                          className="w-full h-10 border border-neutral-300 px-3 font-mulish text-sm text-neutral-900 bg-white outline-none focus:border-neutral-900"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="addr-country"
                          className="block font-mulish text-[11px] uppercase tracking-[0.08em] text-neutral-500 mb-1"
                        >
                          Country *
                        </label>
                        <input
                          id="addr-country"
                          name="country"
                          type="text"
                          required
                          defaultValue={editingAddress?.country ?? "India"}
                          className="w-full h-10 border border-neutral-300 px-3 font-mulish text-sm text-neutral-900 bg-white outline-none focus:border-neutral-900"
                        />
                      </div>
                    </div>

                    <label className="flex items-center gap-2 font-mulish text-xs text-neutral-700 cursor-pointer pt-1">
                      <input
                        type="checkbox"
                        name="is_default"
                        defaultChecked={
                          editingAddress?.is_default ?? addresses.length === 0
                        }
                        className="accent-neutral-900"
                      />
                      <span>Set as default delivery address</span>
                    </label>

                    <div className="flex flex-wrap gap-3 pt-1">
                      <button
                        type="submit"
                        disabled={isSavingAddress}
                        className="px-6 h-10 bg-[#181818] hover:bg-black disabled:opacity-60 text-white font-mulish text-xs uppercase tracking-[0.14em] transition-colors cursor-pointer"
                      >
                        {isSavingAddress
                          ? "Saving..."
                          : editingAddress
                            ? "Update Address"
                            : "Save Address"}
                      </button>
                      <button
                        type="button"
                        onClick={closeAddressForm}
                        className="px-5 h-10 border border-neutral-300 hover:border-neutral-900 text-neutral-800 font-mulish text-xs uppercase tracking-[0.12em] transition-colors cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                )}

                {otherAddresses.length > 0 ? (
                  <div className="divide-y divide-neutral-200">
                    {otherAddresses.map((address) => {
                      const isBusy = busyAddressId === address.id;
                      return (
                        <div
                          key={address.id}
                          className="py-5 first:pt-0 last:pb-0 space-y-3"
                        >
                          <div className="font-mulish text-sm text-neutral-700 space-y-1">
                            <h3 className="font-serif text-lg text-neutral-900 mb-1.5">
                              {address.label}
                            </h3>
                            <p className="font-medium text-neutral-900">
                              {address.recipient_name}
                            </p>
                            <p>{address.line1}</p>
                            {address.line2 && <p>{address.line2}</p>}
                            <p>
                              {address.city}, {address.state}{" "}
                              {address.postal_code}
                            </p>
                            <p>{address.country}</p>
                            <div className="pt-2">
                              <p className="text-[11px] text-neutral-500">
                                Phone Number
                              </p>
                              <p className="text-neutral-900 font-medium">
                                {address.phone}
                              </p>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-2 pt-1">
                            <button
                              type="button"
                              onClick={() => openEditAddressForm(address)}
                              disabled={isBusy}
                              aria-label="Edit address"
                              title="Edit address"
                              className="w-8 h-8 rounded-md border border-neutral-200 hover:border-neutral-900 hover:bg-neutral-50 text-neutral-700 hover:text-neutral-950 inline-flex items-center justify-center transition-colors cursor-pointer disabled:opacity-50"
                            >
                              <Pencil
                                className="w-3.5 h-3.5"
                                strokeWidth={1.75}
                              />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteAddress(address.id)}
                              disabled={isBusy}
                              aria-label="Delete address"
                              title="Delete address"
                              className="w-8 h-8 rounded-md border border-neutral-200 hover:border-red-300 hover:bg-red-50 text-neutral-500 hover:text-red-700 inline-flex items-center justify-center transition-colors cursor-pointer disabled:opacity-50"
                            >
                              <Trash2
                                className="w-3.5 h-3.5"
                                strokeWidth={1.75}
                              />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleSetDefault(address.id)}
                              disabled={isBusy}
                              className="inline-flex items-center gap-1.5 h-8 px-3 rounded-md border border-neutral-200 hover:border-neutral-900 hover:bg-neutral-50 text-neutral-700 hover:text-neutral-950 font-mulish text-[11px] font-medium transition-colors cursor-pointer disabled:opacity-50"
                            >
                              {isBusy ? (
                                <Loader2
                                  className="w-3 h-3 animate-spin"
                                  strokeWidth={2}
                                />
                              ) : (
                                <Star className="w-3 h-3" strokeWidth={1.75} />
                              )}
                              <span>
                                {isBusy ? "Updating..." : "Set Default"}
                              </span>
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  !isAddressFormOpen && (
                    <p className="font-mulish text-sm text-neutral-500">
                      No additional addresses saved yet.
                    </p>
                  )
                )}

                {!isAddressFormOpen && (
                  <button
                    type="button"
                    onClick={openNewAddressForm}
                    className="w-full h-12 rounded-lg border border-dashed border-neutral-300 hover:border-neutral-900 hover:bg-[#FAF9F6] text-neutral-800 font-mulish text-xs font-medium transition-colors cursor-pointer"
                  >
                    + Add New Address
                  </button>
                )}
              </div>
            </div>
          );
        })()}

      </div>
    </section>
  );
}
