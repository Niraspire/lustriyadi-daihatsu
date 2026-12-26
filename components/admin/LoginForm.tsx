"use client";

import { useActionState, useState } from "react";
import { loginAction } from "@/app/admin/actions";
import { ThemeToggle } from "@/components/ThemeToggle";
import { CarIcon, EyeIcon, EyeOffIcon } from "@/components/icons";

export function LoginForm({ configured }: { configured: boolean }) {
  const [state, formAction, pending] = useActionState(loginAction, null);
  const [logoFailed, setLogoFailed] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div className="w-full max-w-sm bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-8 flex flex-col gap-6">
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          {!logoFailed ? (
            <img
              src="/logo.png"
              alt="Daihatsu Purwokerto"
              onError={() => setLogoFailed(true)}
              className="w-10 h-10 rounded object-contain border border-light-outline-variant bg-white shrink-0"
            />
          ) : (
            <span className="w-10 h-10 rounded bg-light-primary text-light-on-primary flex items-center justify-center shrink-0">
              <CarIcon />
            </span>
          )}
          <div className="flex min-w-0 flex-col">
            <h1 className="font-headline text-[20px] font-semibold text-light-on-surface leading-tight">
              Login Admin
            </h1>
            <span className="text-[12px] text-light-on-surface-variant">
              Personal Sales Daihatsu Purwokerto
            </span>
          </div>
        </div>
        <ThemeToggle />
      </div>

      {!configured ? (
        <p
          role="alert"
          className="p-3 rounded bg-light-surface-container-low border border-light-outline-variant text-[13px] text-light-on-surface-variant"
        >
          DATABASE_URL atau AUTH_SECRET belum dikonfigurasi pada server.
        </p>
      ) : null}

      <form action={formAction} className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="username"
            className="text-[12px] font-semibold text-light-on-surface"
          >
            Username
          </label>
          <input
            id="username"
            name="username"
            type="text"
            required
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            maxLength={50}
            className="w-full px-3 py-2.5 rounded border border-light-outline-variant bg-light-surface-container-low text-[15px] text-light-on-surface focus:border-light-primary focus:outline-none"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="password"
            className="text-[12px] font-semibold text-light-on-surface"
          >
            Password
          </label>
          <div className="relative">
            <input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              required
              autoComplete="current-password"
              maxLength={200}
              className="w-full px-3 py-2.5 pr-11 rounded border border-light-outline-variant bg-light-surface-container-low text-[15px] text-light-on-surface focus:border-light-primary focus:outline-none"
            />
            <button
              type="button"
              aria-label={showPassword ? "Sembunyikan password" : "Tampilkan password"}
              aria-controls="password"
              aria-pressed={showPassword}
              onClick={() => setShowPassword((visible) => !visible)}
              className="absolute inset-y-0 right-0 flex items-center px-3 text-light-on-surface-variant hover:text-light-on-surface focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-light-primary rounded-r"
            >
              {showPassword ? <EyeOffIcon /> : <EyeIcon />}
            </button>
          </div>
        </div>

        {state && !state.ok ? (
          <p
            role="alert"
            className="p-3 rounded bg-red-50 border border-light-error text-[13px] text-light-error"
          >
            {state.message}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={pending}
          className="w-full inline-flex items-center justify-center px-4 py-2.5 rounded bg-light-primary text-light-on-primary text-[14px] font-semibold hover:bg-light-primary-container disabled:opacity-60 transition-colors duration-150"
        >
          {pending ? "Memeriksa..." : "Masuk"}
        </button>
      </form>
    </div>
  );
}
