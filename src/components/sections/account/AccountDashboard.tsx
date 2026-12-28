"use client";

import React, { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/env";
import { formatPaiseToInr } from "@/components/providers/cart-provider";
import { PhoneInput } from "@/components/ui/phone-input";
import type {
  AddressRow,
  OrderStatus,
  OrderWithItems,
  ProfileRow,
} from "@/types/database";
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

const STATUS_STYLES: Record<OrderStatus, string> = {
  pending: "bg-amber-50 text-amber-800 border-amber-200",
  paid: "bg-emerald-50 text-emerald-800 border-emerald-200",
  failed: "bg-red-50 text-red-800 border-red-200",
  cancelled: "bg-neutral-100 text-neutral-700 border-neutral-300",
  refunded: "bg-sky-50 text-sky-800 border-sky-200",
};

interface FeedbackBannerProps {
  feedback: { type: "success" | "error"; text: string } | null;
}

function FeedbackBanner({ feedback }: FeedbackBannerProps) {
  if (!feedback) return null;
  return (
    <p
      className={`font-mulish text-xs px-3.5 py-2.5 border ${feedback.type === "error"
          ? "text-red-800 bg-red-50 border-red-200"
          : "text-emerald-800 bg-emerald-50 border-emerald-200"
        }`}
    >
      {feedback.text}
    </p>
  );
}

/** Authenticated customer account dashboard wired to profiles, addresses, and orders tables. */
export function AccountDashboard({
  email,
  createdAt,
  profile,
  addresses,
  orders,
  loadError,
  returnTo,
}: AccountDashboardProps) {
  const router = useRouter();
  const [isSigningOut, setIsSigningOut] = useState(false);

  // Profile form state
  const [fullName, setFullName] = useState(profile?.full_name ?? "");
  const [phone, setPhone] = useState(profile?.phone ?? "");
  const [dateOfBirth, setDateOfBirth] = useState(profile?.date_of_birth ?? "");
  const [profileFeedback, setProfileFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [isSavingProfile, startProfileTransition] = useTransition();

  // Address form state
  const [isAddressFormOpen, setIsAddressFormOpen] = useState(false);
  const [editingAddress, setEditingAddress] = useState<AddressRow | null>(null);
  const [addressFeedback, setAddressFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [busyAddressId, setBusyAddressId] = useState<string | null>(null);
  const [isSavingAddress, startAddressTransition] = useTransition();

  const handleSignOut = async () => {
    setIsSigningOut(true);
    try {
      if (isSupabaseConfigured()) {
        const supabase = createSupabaseBrowserClient();
        await supabase.auth.signOut();
      }
      router.push("/");
      router.refresh();
    } finally {
      setIsSigningOut(false);
    }
  };

  const handleProfileSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setProfileFeedback(null);
    const formData = new FormData(event.currentTarget);

    startProfileTransition(async () => {
      const result = await updateProfileAction(formData);
      if (result.ok) {
        setProfileFeedback({ type: "success", text: result.message });
      } else {
        setProfileFeedback({ type: "error", text: result.error });
      }
    });
  };

  const openNewAddressForm = () => {
    setEditingAddress(null);
    setAddressFeedback(null);
    setIsAddressFormOpen(true);
  };

  const openEditAddressForm = (address: AddressRow) => {
    setEditingAddress(address);
    setAddressFeedback(null);
    setIsAddressFormOpen(true);
  };

  const closeAddressForm = () => {
    setIsAddressFormOpen(false);
    setEditingAddress(null);
  };

  const handleAddressSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setAddressFeedback(null);
    const formData = new FormData(event.currentTarget);

    startAddressTransition(async () => {
      const result = await saveAddressAction(formData);
      if (result.ok) {
        setAddressFeedback({ type: "success", text: result.message });
        closeAddressForm();
      } else {
        setAddressFeedback({ type: "error", text: result.error });
      }
    });
  };

  const handleSetDefault = (addressId: string) => {
    setAddressFeedback(null);
    setBusyAddressId(addressId);
    startAddressTransition(async () => {
      const result = await setDefaultAddressAction(addressId);
      setBusyAddressId(null);
      if (result.ok) {
        setAddressFeedback({ type: "success", text: result.message });
      } else {
        setAddressFeedback({ type: "error", text: result.error });
      }
    });
  };

  const handleDeleteAddress = (addressId: string) => {
    setAddressFeedback(null);
    setBusyAddressId(addressId);
    startAddressTransition(async () => {
      const result = await deleteAddressAction(addressId);
      setBusyAddressId(null);
      if (result.ok) {
        if (editingAddress?.id === addressId) {
          closeAddressForm();
        }
        setAddressFeedback({ type: "success", text: result.message });
      } else {
        setAddressFeedback({ type: "error", text: result.error });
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

  return (
    <section className="relative z-20 w-full flex-1 bg-[#F6F4EF] text-neutral-900 pt-10 sm:pt-14 pb-24 sm:pb-32 px-4 sm:px-6 lg:px-12 xl:px-16">
      <div className="w-full max-w-[1160px] mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-neutral-300 mb-10">
          <div>
            <p className="font-mulish text-[11px] uppercase tracking-[0.16em] text-neutral-500 mb-2">
              Member Account
            </p>
            <h1 className="font-serif text-3xl sm:text-4xl font-normal text-neutral-900">
              My Account
            </h1>
          </div>

          <button
            type="button"
            onClick={handleSignOut}
            disabled={isSigningOut}
            className="self-start sm:self-auto px-6 h-10 border border-neutral-900 text-neutral-900 hover:bg-neutral-900 hover:text-white font-mulish text-xs uppercase tracking-[0.14em] transition-colors cursor-pointer disabled:opacity-60"
          >
            {isSigningOut ? "Signing out..." : "Sign Out"}
          </button>
        </div>

        {loadError && (
          <div className="mb-8">
            <FeedbackBanner feedback={{ type: "error", text: loadError }} />
          </div>
        )}

        {returnTo && (
          <div className="mb-8 bg-white border border-neutral-900 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <p className="font-mulish text-xs sm:text-sm text-neutral-800">
              Complete your <strong>name, phone number,</strong> and{" "}
              <strong>delivery address</strong> below, then return to your cart
              to finish payment.
            </p>
            <Link
              href={returnTo}
              className="shrink-0 px-5 h-9 bg-[#181818] hover:bg-black text-white font-mulish text-xs uppercase tracking-[0.14em] inline-flex items-center justify-center transition-colors"
            >
              Return to Checkout &rarr;
            </Link>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Account Overview + Editable Profile */}
          <div className="lg:col-span-5 space-y-6">
            {/* Session / Account Summary */}
            <div className="bg-white border border-neutral-200 p-6 sm:p-7 space-y-4">
              <h2 className="font-serif text-xl text-neutral-900">
                Account Details
              </h2>
              <div className="font-mulish text-sm space-y-3 text-neutral-700">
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

            {/* Editable Profile Form */}
            <div className="bg-white border border-neutral-200 p-6 sm:p-7">
              <h2 className="font-serif text-xl text-neutral-900 mb-5">
                Personal Information
              </h2>

              <form onSubmit={handleProfileSubmit} className="space-y-4">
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

                <FeedbackBanner feedback={profileFeedback} />

                <button
                  type="submit"
                  disabled={isSavingProfile}
                  className="w-full h-10 bg-[#181818] hover:bg-black disabled:opacity-60 text-white font-mulish text-xs uppercase tracking-[0.14em] transition-colors cursor-pointer"
                >
                  {isSavingProfile ? "Saving..." : "Save Profile"}
                </button>
              </form>
            </div>
          </div>

          {/* Right Column: Saved Addresses + Order History */}
          <div className="lg:col-span-7 space-y-6">
            {/* Saved Addresses Card */}
            <div className="bg-white border border-neutral-200 p-6 sm:p-7 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-serif text-xl text-neutral-900">
                  Saved Addresses
                </h2>
                {!isAddressFormOpen && (
                  <button
                    type="button"
                    onClick={openNewAddressForm}
                    className="px-4 h-9 border border-neutral-900 text-neutral-900 hover:bg-neutral-900 hover:text-white font-mulish text-[11px] uppercase tracking-[0.12em] transition-colors cursor-pointer"
                  >
                    + Add Address
                  </button>
                )}
              </div>

              <FeedbackBanner feedback={addressFeedback} />

              {isAddressFormOpen && (
                <form
                  key={editingAddress?.id ?? "new-address"}
                  onSubmit={handleAddressSubmit}
                  className="border border-neutral-200 bg-[#FAF9F6] p-5 space-y-4"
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
                      className="font-mulish text-xs text-neutral-500 hover:text-neutral-900 cursor-pointer"
                    >
                      Cancel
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
                        autoComplete="postal-code"
                        required
                        minLength={4}
                        maxLength={6}
                        pattern="[0-9]{4,10}"
                        title="Enter digits only (6 digits for Indian PIN code)."
                        defaultValue={(editingAddress?.postal_code ?? "").replace(
                          /\D/g,
                          ""
                        )}
                        onInput={(e) => {
                          e.currentTarget.value = e.currentTarget.value
                            .replace(/\D/g, "")
                            .slice(0, 10);
                        }}
                        placeholder="400054"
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

              {addresses.length === 0 && !isAddressFormOpen ? (
                <p className="font-mulish text-sm text-neutral-600 leading-relaxed">
                  No saved addresses yet. Add a delivery address to speed up
                  checkout.
                </p>
              ) : (
                <div className="grid grid-cols-1 gap-4">
                  {addresses.map((address) => {
                    const isBusy = busyAddressId === address.id;
                    return (
                      <div
                        key={address.id}
                        className="border border-neutral-200 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
                      >
                        <div className="font-mulish text-sm text-neutral-700 space-y-1">
                          <div className="flex flex-wrap items-center gap-2 mb-1">
                            <span className="text-[11px] uppercase tracking-[0.1em] font-semibold text-neutral-900">
                              {address.label}
                            </span>
                            {address.is_default && (
                              <span className="text-[10px] uppercase tracking-[0.1em] px-2 py-0.5 bg-neutral-900 text-white">
                                Default
                              </span>
                            )}
                          </div>
                          <p className="font-medium text-neutral-900">
                            {address.recipient_name}
                          </p>
                          <p>
                            {address.line1}
                            {address.line2 ? `, ${address.line2}` : ""}
                          </p>
                          <p>
                            {address.city}, {address.state}{" "}
                            {address.postal_code}
                          </p>
                          <p>{address.country}</p>
                          <p className="text-xs text-neutral-500 pt-0.5">
                            Phone: {address.phone}
                          </p>
                        </div>

                        <div className="flex sm:flex-col items-start sm:items-end gap-2 shrink-0 font-mulish text-xs">
                          <button
                            type="button"
                            onClick={() => openEditAddressForm(address)}
                            disabled={isBusy}
                            className="text-neutral-800 hover:text-black underline underline-offset-2 cursor-pointer disabled:opacity-50"
                          >
                            Edit
                          </button>
                          {!address.is_default && (
                            <button
                              type="button"
                              onClick={() => handleSetDefault(address.id)}
                              disabled={isBusy}
                              className="text-neutral-600 hover:text-neutral-900 underline underline-offset-2 cursor-pointer disabled:opacity-50"
                            >
                              {isBusy ? "Updating..." : "Set Default"}
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => handleDeleteAddress(address.id)}
                            disabled={isBusy}
                            className="text-red-700 hover:text-red-900 underline underline-offset-2 cursor-pointer disabled:opacity-50"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Order History Card */}
            <div className="bg-white border border-neutral-200 p-6 sm:p-7 space-y-5">
              <h2 className="font-serif text-xl text-neutral-900">
                Order History
              </h2>

              {orders.length === 0 ? (
                <div>
                  <p className="font-mulish text-sm text-neutral-600 leading-relaxed mb-5">
                    You haven&rsquo;t placed any orders yet. Explore our
                    handcrafted collection to begin.
                  </p>
                  <div className="flex flex-wrap gap-3">
                    <Link
                      href="/shop"
                      className="px-5 h-10 bg-[#181818] hover:bg-black text-white font-mulish text-xs uppercase tracking-[0.14em] inline-flex items-center justify-center transition-colors"
                    >
                      Shop Collection
                    </Link>
                    <Link
                      href="/tea-of-the-month"
                      className="px-5 h-10 border border-neutral-300 hover:border-neutral-900 text-neutral-900 font-mulish text-xs uppercase tracking-[0.14em] inline-flex items-center justify-center transition-colors"
                    >
                      Tea of the Month
                    </Link>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  {orders.map((order) => (
                    <div
                      key={order.id}
                      className="border border-neutral-200 p-4 sm:p-5 space-y-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-neutral-100">
                        <div>
                          <p className="font-mulish text-sm font-semibold text-neutral-900">
                            Order #{order.order_number}
                          </p>
                          <p className="font-mulish text-xs text-neutral-500">
                            {new Date(order.created_at).toLocaleDateString(
                              "en-IN",
                              {
                                year: "numeric",
                                month: "short",
                                day: "numeric",
                              }
                            )}
                          </p>
                        </div>

                        <div className="flex items-center gap-3">
                          <span
                            className={`font-mulish text-[10px] uppercase tracking-[0.12em] px-2.5 py-1 border ${STATUS_STYLES[order.status]}`}
                          >
                            {order.status}
                          </span>
                          <span className="font-mulish text-sm font-semibold text-neutral-900">
                            {formatPaiseToInr(order.total_paise)}
                          </span>
                        </div>
                      </div>

                      {order.order_items.length > 0 && (
                        <ul className="space-y-1.5 font-mulish text-xs sm:text-sm text-neutral-700">
                          {order.order_items.map((item) => (
                            <li
                              key={item.id}
                              className="flex items-start justify-between gap-3"
                            >
                              <span>
                                {item.quantity} &times; {item.title}
                                {item.subtitle ? (
                                  <span className="text-neutral-500">
                                    {" "}
                                    ({item.subtitle})
                                  </span>
                                ) : null}
                              </span>
                              <span className="text-neutral-900 whitespace-nowrap">
                                {formatPaiseToInr(item.line_total_paise)}
                              </span>
                            </li>
                          ))}
                        </ul>
                      )}

                      <p className="font-mulish text-xs text-neutral-500 pt-1">
                        Deliver to: {order.shipping_address.recipient_name},{" "}
                        {order.shipping_address.line1},{" "}
                        {order.shipping_address.city},{" "}
                        {order.shipping_address.state}{" "}
                        {order.shipping_address.postal_code}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
