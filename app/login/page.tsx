"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowRight, Eye, EyeOff, Lock, Mail, ShieldCheck } from "lucide-react";
import { useAuth } from "@/components/providers/AuthProvider";
import { resolveSafeRedirect } from "@/lib/auth";

function LoginFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const safeNext = resolveSafeRedirect(searchParams.get("next"));
  const { status, isAuthenticated, login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isAuthenticated) {
      router.replace(safeNext);
    }
  }, [isAuthenticated, router, safeNext]);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    const result = login(email, password);
    if (!result.ok) {
      setError(result.error || "Sign in failed.");
      return;
    }
    router.replace(safeNext);
  };

  if (status === "authenticated") {
    return (
      <div className="min-h-screen bg-black text-[#f4f1ea] flex items-center justify-center p-6">
        <p className="font-tech text-[12px] uppercase tracking-[0.16em] text-white/70">
          Opening workspace...
        </p>
      </div>
    );
  }

  return (
    <div
      className="min-h-screen bg-black text-[#f4f1ea] flex flex-col justify-between px-5 py-8 sm:py-10"
      style={{
        backgroundImage:
          "radial-gradient(circle at 1px 1px, rgba(255,255,255,0.06) 1px, transparent 0)",
        backgroundSize: "24px 24px",
      }}
    >
      <div className="max-w-[1200px] w-full mx-auto">
        <Link
          href="/"
          className="inline-flex items-center gap-2 font-tech text-[11px] uppercase tracking-[0.16em] text-white/65 hover:text-white transition-colors"
        >
          ← Back to ARC Innovation
        </Link>
      </div>

      <main className="w-full max-w-[440px] mx-auto my-8">
        <div className="flex flex-col items-center text-center mb-7">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-white/15 bg-white/[0.04] font-tech text-[10.5px] uppercase tracking-[0.16em] text-white/75 mb-4">
            <span className="w-1.5 h-1.5 rounded-full bg-[#f2a352]" />
            Private Workspace
          </div>

          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-[#f2a352] text-[#0c0d0f] font-sign font-extrabold text-[15px] tracking-wider">
              ARC
            </span>
            <h1 className="font-sign text-[34px] font-extrabold tracking-tight text-white leading-none">
              ARC LEAD DESK
            </h1>
          </div>

          <p className="mt-2.5 text-[13.5px] text-white/65">
            Sign in with your authorized ARC Innovation account.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="rounded-xl border border-white/15 bg-[#090a0d] p-6 sm:p-7 space-y-5 shadow-[0_24px_60px_rgba(0,0,0,0.65)]"
        >
          <div>
            <label
              htmlFor="workspace-email"
              className="block font-tech text-[11px] uppercase tracking-[0.14em] text-white/70 mb-2"
            >
              Email
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-white/40 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="workspace-email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                className="w-full pl-10 pr-3.5 py-2.5 rounded-lg bg-[#111318] border border-white/15 text-[#f4f1ea] text-[14px] placeholder:text-white/30 focus:outline-none focus:border-[#f2a352]"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="workspace-password"
              className="block font-tech text-[11px] uppercase tracking-[0.14em] text-white/70 mb-2"
            >
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-white/40 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="workspace-password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full pl-10 pr-10 py-2.5 rounded-lg bg-[#111318] border border-white/15 text-[#f4f1ea] text-[14px] placeholder:text-white/30 focus:outline-none focus:border-[#f2a352]"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-white/45 hover:text-white cursor-pointer"
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-lg border border-[#ff6a5e]/45 bg-[#ff6a5e]/10 px-3.5 py-2.5 text-[13px] text-[#ffb4ad]"
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#f2a352] hover:bg-[#f6b46b] text-[#0c0d0f] font-semibold text-[14.5px] transition-colors cursor-pointer"
          >
            <span>Sign In to Lead Desk</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <div className="pt-4 border-t border-white/10 space-y-3 text-[12px] text-white/55">
            <div className="flex items-start gap-2.5">
              <ShieldCheck className="w-4 h-4 text-[#f2a352] shrink-0 mt-0.5" />
              <span>
                Private workspace restricted to authorized ARC Innovation administrators. Session state remains strictly on your device and credentials are never shared with third parties.
              </span>
            </div>

            <details className="group rounded-lg border border-white/10 bg-white/[0.02] px-3.5 py-2.5">
              <summary className="list-none flex items-center justify-between gap-2 font-tech text-[10.5px] uppercase tracking-[0.14em] text-white/70 hover:text-white cursor-pointer select-none">
                <span>Privacy &amp; Access Terms</span>
                <span className="text-[#f2a352] group-open:hidden">Read</span>
                <span className="text-[#f2a352] hidden group-open:inline">Hide</span>
              </summary>
              <ul className="mt-2.5 pt-2.5 border-t border-white/10 space-y-2 text-[11.5px] leading-relaxed text-white/55">
                <li>
                  <strong className="text-white/80 font-medium">Authorized Use:</strong>{" "}
                  Intended solely for ARC Innovation operators. Unauthorized sign-in attempts or automated scraping are prohibited.
                </li>
                <li>
                  <strong className="text-white/80 font-medium">Local Session Storage:</strong>{" "}
                  Authentication state is stored locally in your browser until you sign out, and passwords are never saved in storage.
                </li>
                <li>
                  <strong className="text-white/80 font-medium">Data &amp; Outreach Confidentiality:</strong>{" "}
                  Workspace business records stay private, require explicit human review before contact, and permanently honor all opt-out requests.
                </li>
              </ul>
            </details>
          </div>
        </form>
      </main>

      <div className="max-w-[1200px] w-full mx-auto text-center font-tech text-[10.5px] uppercase tracking-[0.14em] text-white/40">
        ARC Innovation · Privacy-First Workspace · Malappuram &amp; Kerala
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-black text-[#f4f1ea] flex items-center justify-center">
          <p className="font-tech text-[12px] uppercase tracking-[0.16em] text-white/70">
            Loading login...
          </p>
        </div>
      }
    >
      <LoginFormContent />
    </Suspense>
  );
}
