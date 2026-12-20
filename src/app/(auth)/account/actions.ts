"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { validatePhoneNumber } from "@/lib/phone";

export type ActionResult =
  | { ok: true; message: string }
  | { ok: false; error: string };

const profileSchema = z.object({
  full_name: z
    .string()
    .trim()
    .max(120, "Full name must be 120 characters or fewer."),
  phone: z
    .string()
    .trim()
    .superRefine((val, ctx) => {
      const check = validatePhoneNumber(val, { required: false });
      if (!check.valid) {
        ctx.addIssue({ code: "custom", message: check.error });
      }
    })
    .transform((val) => {
      const check = validatePhoneNumber(val, { required: false });
      return check.valid ? check.normalized : val;
    }),
  date_of_birth: z
    .string()
    .trim()
    .refine(
      (val) => val === "" || /^\d{4}-\d{2}-\d{2}$/.test(val),
      "Enter a valid date of birth."
    ),
});

const addressSchema = z.object({
  id: z.string().uuid().optional().or(z.literal("")),
  label: z.string().trim().min(1, "Label is required.").max(40),
  recipient_name: z
    .string()
    .trim()
    .min(1, "Recipient name is required.")
    .max(120),
  phone: z
    .string()
    .trim()
    .superRefine((val, ctx) => {
      const check = validatePhoneNumber(val, { required: true });
      if (!check.valid) {
        ctx.addIssue({ code: "custom", message: check.error });
      }
    })
    .transform((val) => {
      const check = validatePhoneNumber(val, { required: true });
      return check.valid ? check.normalized : val;
    }),
  line1: z.string().trim().min(1, "Address line 1 is required.").max(200),
  line2: z.string().trim().max(200),
  city: z.string().trim().min(1, "City is required.").max(100),
  state: z.string().trim().min(1, "State is required.").max(100),
  postal_code: z
    .string()
    .trim()
    .regex(/^\d{4,10}$/, "PIN code must contain only digits (4–10 digits)."),
  country: z.string().trim().min(1, "Country is required.").max(80),
  is_default: z.boolean(),
}).superRefine((data, ctx) => {
  if (
    data.country.toLowerCase() === "india" &&
    !/^[1-9]\d{5}$/.test(data.postal_code)
  ) {
    ctx.addIssue({
      code: "custom",
      path: ["postal_code"],
      message: "Enter a valid 6-digit Indian PIN code.",
    });
  }
});

async function requireAuthUser() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return { error: "Database is not configured." as const };
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Please log in to manage your account." as const };
  }

  return { supabase, user };
}

export async function updateProfileAction(
  formData: FormData
): Promise<ActionResult> {
  const auth = await requireAuthUser();
  if ("error" in auth) {
    return { ok: false, error: auth.error ?? "Unauthorized" };
  }

  const parsed = profileSchema.safeParse({
    full_name: String(formData.get("full_name") ?? ""),
    phone: String(formData.get("phone") ?? ""),
    date_of_birth: String(formData.get("date_of_birth") ?? ""),
  });

  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Invalid profile details.",
    };
  }

  const { error } = await auth.supabase.from("profiles").upsert(
    {
      id: auth.user.id,
      email: auth.user.email ?? "",
      full_name: parsed.data.full_name,
      phone: parsed.data.phone,
      date_of_birth: parsed.data.date_of_birth || null,
    },
    { onConflict: "id" }
  );

  if (error) {
    return { ok: false, error: error.message };
  }

  revalidatePath("/account");
  return { ok: true, message: "Profile updated successfully." };
}

export async function saveAddressAction(
  formData: FormData
): Promise<ActionResult> {
  const auth = await requireAuthUser();
  if ("error" in auth) {
    return { ok: false, error: auth.error ?? "Unauthorized" };
  }

  const parsed = addressSchema.safeParse({
    id: String(formData.get("id") ?? ""),
    label: String(formData.get("label") ?? "Home"),
    recipient_name: String(formData.get("recipient_name") ?? ""),
    phone: String(formData.get("phone") ?? ""),
    line1: String(formData.get("line1") ?? ""),
    line2: String(formData.get("line2") ?? ""),
    city: String(formData.get("city") ?? ""),
    state: String(formData.get("state") ?? ""),
    postal_code: String(formData.get("postal_code") ?? ""),
    country: String(formData.get("country") ?? "India"),
    is_default: formData.get("is_default") === "on",
  });

  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Invalid address details.",
    };
  }

  const { id, is_default, ...fields } = parsed.data;
  const userId = auth.user.id;

  // Determine whether this should become default automatically (first saved address).
  let shouldBeDefault = is_default;
  if (!id && !shouldBeDefault) {
    const { count } = await auth.supabase
      .from("addresses")
      .select("id", { count: "exact", head: true })
      .eq("user_id", userId);
    if ((count ?? 0) === 0) {
      shouldBeDefault = true;
    }
  }

  // Clear existing default before setting a new one to respect the partial unique index.
  if (shouldBeDefault) {
    const clearQuery = auth.supabase
      .from("addresses")
      .update({ is_default: false })
      .eq("user_id", userId)
      .eq("is_default", true);

    const { error: clearError } = id
      ? await clearQuery.neq("id", id)
      : await clearQuery;

    if (clearError) {
      return { ok: false, error: clearError.message };
    }
  }

  if (id) {
    const { error } = await auth.supabase
      .from("addresses")
      .update({
        ...fields,
        is_default: shouldBeDefault,
      })
      .eq("id", id)
      .eq("user_id", userId);

    if (error) {
      return { ok: false, error: error.message };
    }

    revalidatePath("/account");
    return { ok: true, message: "Address updated." };
  }

  const { error } = await auth.supabase.from("addresses").insert({
    user_id: userId,
    ...fields,
    is_default: shouldBeDefault,
  });

  if (error) {
    return { ok: false, error: error.message };
  }

  revalidatePath("/account");
  return { ok: true, message: "Address saved." };
}

export async function setDefaultAddressAction(
  addressId: string
): Promise<ActionResult> {
  const auth = await requireAuthUser();
  if ("error" in auth) {
    return { ok: false, error: auth.error ?? "Unauthorized" };
  }

  if (!z.string().uuid().safeParse(addressId).success) {
    return { ok: false, error: "Invalid address ID." };
  }

  const userId = auth.user.id;

  const { error: clearError } = await auth.supabase
    .from("addresses")
    .update({ is_default: false })
    .eq("user_id", userId)
    .eq("is_default", true)
    .neq("id", addressId);

  if (clearError) {
    return { ok: false, error: clearError.message };
  }

  const { error } = await auth.supabase
    .from("addresses")
    .update({ is_default: true })
    .eq("id", addressId)
    .eq("user_id", userId);

  if (error) {
    return { ok: false, error: error.message };
  }

  revalidatePath("/account");
  return { ok: true, message: "Default address updated." };
}

export async function deleteAddressAction(
  addressId: string
): Promise<ActionResult> {
  const auth = await requireAuthUser();
  if ("error" in auth) {
    return { ok: false, error: auth.error ?? "Unauthorized" };
  }

  if (!z.string().uuid().safeParse(addressId).success) {
    return { ok: false, error: "Invalid address ID." };
  }

  const userId = auth.user.id;

  const { data: deleted, error } = await auth.supabase
    .from("addresses")
    .delete()
    .eq("id", addressId)
    .eq("user_id", userId)
    .select("id, is_default")
    .maybeSingle();

  if (error) {
    return { ok: false, error: error.message };
  }

  if (deleted?.is_default) {
    const { data: nextAddress } = await auth.supabase
      .from("addresses")
      .select("id")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (nextAddress) {
      await auth.supabase
        .from("addresses")
        .update({ is_default: true })
        .eq("id", nextAddress.id)
        .eq("user_id", userId);
    }
  }

  revalidatePath("/account");
  return { ok: true, message: "Address deleted." };
}
