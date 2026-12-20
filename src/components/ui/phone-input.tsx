"use client";

import React, { useState } from "react";
import {
  COUNTRY_CODES,
  findCountryByCode,
  formatNormalizedPhone,
  parsePhoneNumber,
} from "@/lib/phone";

interface PhoneInputProps {
  id: string;
  name: string;
  defaultValue?: string;
  value?: string;
  onChange?: (normalized: string) => void;
  required?: boolean;
  placeholder?: string;
}

/** Phone number field with a native browser country code selector and digits-only input. */
export function PhoneInput({
  id,
  name,
  defaultValue = "",
  value,
  onChange,
  required = false,
  placeholder,
}: PhoneInputProps) {
  const initialSource = value !== undefined ? value : defaultValue;
  const [countryCode, setCountryCode] = useState(
    () => parsePhoneNumber(initialSource).countryCode
  );
  const [nationalNumber, setNationalNumber] = useState(
    () => parsePhoneNumber(initialSource).nationalNumber
  );

  const activeCountry = findCountryByCode(countryCode);
  const normalizedValue = formatNormalizedPhone(countryCode, nationalNumber);

  const emitChange = (nextCode: string, nextDigits: string) => {
    onChange?.(formatNormalizedPhone(nextCode, nextDigits));
  };

  const handleCountryChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    const nextCode = event.target.value;
    const nextCountry = findCountryByCode(nextCode);
    const trimmedDigits = nationalNumber.slice(0, nextCountry.maxDigits);
    setCountryCode(nextCode);
    setNationalNumber(trimmedDigits);
    emitChange(nextCode, trimmedDigits);
  };

  const handleNumberChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const digitsOnly = event.target.value
      .replace(/\D/g, "")
      .slice(0, activeCountry.maxDigits);
    setNationalNumber(digitsOnly);
    emitChange(countryCode, digitsOnly);
  };

  const resolvedPlaceholder =
    placeholder ??
    (activeCountry.code === "IN"
      ? "9876543210"
      : `Up to ${activeCountry.maxDigits} digits`);

  return (
    <div className="flex w-full border border-neutral-300 bg-white focus-within:border-neutral-900 transition-colors">
      <input type="hidden" name={name} value={normalizedValue} />

      <select
        aria-label="Country code"
        value={countryCode}
        onChange={handleCountryChange}
        className="h-10 pl-2.5 pr-1 border-r border-neutral-300 bg-neutral-50 font-mulish text-xs sm:text-sm text-neutral-900 outline-none cursor-pointer shrink-0 max-w-[115px] sm:max-w-[128px]"
      >
        {COUNTRY_CODES.map((country) => (
          <option key={country.code} value={country.code}>
            {country.code} ({country.dialCode})
          </option>
        ))}
      </select>

      <input
        id={id}
        type="tel"
        inputMode="numeric"
        autoComplete="tel-national"
        required={required}
        minLength={activeCountry.minDigits}
        maxLength={activeCountry.maxDigits}
        pattern={
          activeCountry.code === "IN"
            ? "[6-9][0-9]{9}"
            : `[0-9]{${activeCountry.minDigits},${activeCountry.maxDigits}}`
        }
        title={
          activeCountry.code === "IN"
            ? "Enter a valid 10-digit Indian mobile number starting with 6–9."
            : `Enter a valid ${activeCountry.name} phone number (${activeCountry.minDigits}–${activeCountry.maxDigits} digits).`
        }
        value={nationalNumber}
        onChange={handleNumberChange}
        placeholder={resolvedPlaceholder}
        className="flex-1 min-w-0 h-10 px-3 font-mulish text-sm text-neutral-900 bg-white outline-none"
      />
    </div>
  );
}
