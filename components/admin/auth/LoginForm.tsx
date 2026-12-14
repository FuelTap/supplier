"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { adminLogin } from "@/lib/server/admin/auth";
import {
  type LoginAccountType,
  LoginInput,
  loginSchema,
} from "@/lib/validators/authSchema";
import AccountTypeSelector from "./AccountTypeSelector";
import { adminToast } from "@/components/admin/ui/AdminToaster";
import {
  FormField,
  PasswordInput,
  PillInput,
  primaryPillClass,
} from "@/components/admin/ui/PillInput";

export default function LoginForm({ initialType = "supplier" }: { initialType?: LoginAccountType }) {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [accountType, setAccountType] = useState<LoginAccountType>(initialType);
  const accountLabel =
    accountType === "supplier" ? "Supplier" : "Station manager";
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  async function onSubmit(data: LoginInput) {
    setIsSubmitting(true);
    try {
      const response = await adminLogin(data, accountType);
      if (!response.success) {
        adminToast.add({
          title: "Login failed",
          description: response.message,
          type: "error",
        });
        return;
      }
      router.replace(response.redirectTo);
    } catch {
      adminToast.add({
        title: "Login failed",
        description: "Please check your connection and try again.",
        type: "error",
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <>
      <h1 className="text-3xl font-medium text-black md:text-4xl">
        {accountLabel} login
      </h1>
      <p className="text-grey-800 mt-2 text-base">
        {accountType === "supplier"
          ? "Sign in to manage your stations and supplier account."
          : "Sign in with your assigned station manager account."}
      </p>

      <form
        method="post"
        onSubmit={handleSubmit(onSubmit)}
        className="mt-[clamp(1.25rem,6vh,3.5rem)] flex flex-col gap-4"
        noValidate
      >
        <AccountTypeSelector value={accountType} onChange={setAccountType} disabled={isSubmitting} legend="Sign in as" />
        <FormField label="Email" htmlFor="email" error={errors.email?.message}>
          <PillInput
            id="email"
            type="email"
            autoComplete="email"
            placeholder="Enter your email"
            aria-invalid={!!errors.email}
            {...register("email")}
          />
        </FormField>

        <FormField
          label="Password"
          htmlFor="password"
          error={errors.password?.message}
        >
          <PasswordInput
            id="password"
            autoComplete="current-password"
            placeholder="Enter your password"
            aria-invalid={!!errors.password}
            {...register("password")}
          />
        </FormField>

        <Link
          href="/forgot-password"
          className="text-primary-500 self-end text-sm hover:underline"
        >
          Forgot Password?
        </Link>

        <button
          type="submit"
          disabled={isSubmitting}
          className={`${primaryPillClass} mt-[clamp(1.25rem,5vh,3rem)]`}
        >
          {isSubmitting
            ? "Logging in…"
            : `Log in as ${accountLabel.toLowerCase()}`}
        </button>
      </form>

      <p className="mt-6 text-center text-base text-black">
        Don&apos;t have an account?{" "}
        <Link
          href={`/register?accountType=${accountType}`}
          className="text-primary-500 ml-2 text-lg font-medium hover:underline"
        >
          Create Account
        </Link>
      </p>
    </>
  );
}
