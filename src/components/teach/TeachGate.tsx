"use client";

import { Button, Input } from "antd";
import Link from "next/link";
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { Logo } from "@/components/brand/Logo";
import { sendAuthOtp } from "@/lib/api/auth";
import { teachApi, type TeachApi } from "@/lib/api/teach";
import { useAuth } from "@/providers/AuthProvider";

const Ctx = createContext<{ api: TeachApi; name: string } | null>(null);

export function useTeach() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useTeach must be used inside TeachGate");
  return v;
}

export const messageOf = (e: unknown) => (e instanceof Error ? e.message : "Something went wrong. Please try again.");

/** Signs a teacher in and checks with the API that the account really has studio access. */
export function TeachGate({ children }: { children: ReactNode }) {
  const { token, loading, logout } = useAuth();
  const api = useMemo(() => (token ? teachApi(token) : null), [token]);
  const [check, setCheck] = useState<{ token: string; name?: string; error?: string } | null>(null);

  useEffect(() => {
    if (!api || !token) return;
    let cancelled = false;
    api.me().then(
      (me) => !cancelled && setCheck({ token, name: me.name }),
      (e: unknown) => !cancelled && setCheck({ token, error: messageOf(e) }),
    );
    return () => {
      cancelled = true;
    };
  }, [api, token]);

  if (loading) return null;
  if (!api) return <SignIn />;
  if (check?.token !== token) return <p className="p-10 text-center text-muted">Checking access…</p>;
  if (check.error) {
    return (
      <div className="mx-auto max-w-md px-4 py-20 text-center">
        <h1 className="font-display text-2xl font-bold">Teacher studio</h1>
        <p className="mt-3 text-muted">{check.error}</p>
        <Button className="mt-6" onClick={logout}>
          Use another number
        </Button>
      </div>
    );
  }
  return (
    <Ctx.Provider value={{ api, name: check.name ?? "" }}>
      <header className="flex items-center justify-between gap-4 border-b border-border-soft bg-card px-4 py-2 sm:px-6">
        <Logo />
        <div className="flex items-center gap-4 text-sm">
          <Link href="/teach" className="font-bold text-primary">
            My classes
          </Link>
          <Link href="/teach/doubts" className="font-bold text-primary">
            Doubts
          </Link>
          <span className="hidden font-semibold sm:inline">{check.name}</span>
          <Button size="small" onClick={logout}>
            Log out
          </Button>
        </div>
      </header>
      {children}
    </Ctx.Provider>
  );
}

function SignIn() {
  const { signInWithOtp } = useAuth();
  const [phone, setPhone] = useState("");
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const run = async (job: () => Promise<unknown>) => {
    setBusy(true);
    setError("");
    try {
      await job();
    } catch (e) {
      setError(messageOf(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto mt-16 w-full max-w-sm rounded-2xl border border-border-soft bg-card p-8 shadow-lg">
      <h1 className="font-display text-2xl font-bold">Teacher studio</h1>
      <p className="mb-6 mt-1 text-sm text-muted">{sent ? `Enter the code sent to +91 ${phone}` : "Sign in with your registered mobile number"}</p>
      {sent ? (
        <Input.OTP length={6} autoFocus disabled={busy} onChange={(code) => void run(() => signInWithOtp(phone, code))} />
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void run(async () => {
              await sendAuthOtp({ phone });
              setSent(true);
            });
          }}
        >
          <Input
            size="large"
            prefix="+91"
            inputMode="numeric"
            aria-label="Mobile number"
            placeholder="Mobile number"
            maxLength={10}
            value={phone}
            onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
          />
          <Button type="primary" size="large" block htmlType="submit" className="mt-4" loading={busy} disabled={phone.length !== 10}>
            Get code
          </Button>
        </form>
      )}
      {error ? (
        <p role="alert" className="mt-4 text-sm text-red-600">
          {error}
        </p>
      ) : null}
    </div>
  );
}
