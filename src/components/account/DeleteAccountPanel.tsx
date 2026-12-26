"use client";

import { ExclamationCircleFilled } from "@ant-design/icons";
import { Input, Modal } from "antd";
import Link from "next/link";
import { useState } from "react";
import { deleteMyAccount } from "@/lib/api/auth";
import { formatIndianMobileDisplay } from "@/lib/phoneDisplay";
import { useAuth } from "@/providers/AuthProvider";

const CONFIRM_WORD = "DELETE";

/** Website option: a signed-in parent deletes the account here, after typing a confirmation. */
export function DeleteAccountPanel() {
  const { token, user, loading, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const [typed, setTyped] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  if (done) {
    return (
      <div role="status" className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-emerald-950 dark:border-emerald-900/50 dark:bg-emerald-950/30 dark:text-emerald-100">
        <p className="font-display text-lg font-extrabold">Your account has been deleted</p>
        <p className="mt-1 text-sm">You have been signed out. Thank you for learning with us. You are always welcome back.</p>
      </div>
    );
  }
  if (loading) return <div className="h-24 animate-pulse rounded-2xl bg-surface-subtle" aria-hidden />;
  if (!token || !user) {
    return (
      <div className="rounded-2xl border border-border-soft bg-surface-subtle/60 p-5">
        <p className="text-sm text-foreground/85">Sign in with the mobile number of the account you want to delete. The delete button then appears here.</p>
        <Link
          href={`/login?returnTo=${encodeURIComponent("/delete-account")}`}
          className="mt-4 inline-flex min-h-11 items-center justify-center rounded-xl border-2 border-primary px-5 text-sm font-bold text-primary transition hover:bg-primary hover:text-primary-foreground"
        >
          Sign in to delete
        </Link>
      </div>
    );
  }

  const confirm = async () => {
    setBusy(true);
    setError("");
    try {
      await deleteMyAccount(token);
      setOpen(false);
      setDone(true);
      logout();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not delete the account. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="rounded-2xl border border-rose-200 bg-rose-50/60 p-5 dark:border-rose-900/50 dark:bg-rose-950/20">
      <p className="text-sm text-foreground/85">
        Signed in as <strong>{user.childName?.trim() || "Learner"}</strong> · {formatIndianMobileDisplay(user.phoneNational10)}
      </p>
      <button
        type="button"
        onClick={() => {
          setTyped("");
          setError("");
          setOpen(true);
        }}
        className="mt-4 inline-flex min-h-11 items-center justify-center rounded-xl bg-rose-600 px-5 text-sm font-bold text-white shadow-sm transition hover:bg-rose-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600"
      >
        Delete my account
      </button>

      <Modal
        open={open}
        onCancel={() => !busy && setOpen(false)}
        centered
        title={
          <span className="flex items-center gap-2 font-display text-lg font-extrabold">
            <ExclamationCircleFilled className="text-rose-600" aria-hidden /> Delete this account forever?
          </span>
        }
        okText="Delete account"
        cancelText="Keep my account"
        okButtonProps={{ danger: true, loading: busy, disabled: typed.trim().toUpperCase() !== CONFIRM_WORD }}
        cancelButtonProps={{ disabled: busy }}
        onOk={() => void confirm()}
        mask={{ closable: !busy }}
      >
        <div className="space-y-3 text-sm text-foreground/85">
          <p>
            This removes {user.childName?.trim() ? <strong>{user.childName.trim()}</strong> : "your child"}&apos;s profile, class activity, doubts and test
            results, and ends access to any programs on this account. It cannot be undone.
          </p>
          <p>Payment records are kept, as the law requires.</p>
          <label className="block">
            <span className="mb-1 block font-semibold">
              Type <strong>{CONFIRM_WORD}</strong> to confirm
            </span>
            <Input value={typed} onChange={(e) => setTyped(e.target.value)} autoComplete="off" disabled={busy} aria-describedby={error ? "delete-error" : undefined} />
          </label>
          {error ? (
            <p id="delete-error" role="alert" className="font-semibold text-rose-600">
              {error}
            </p>
          ) : null}
        </div>
      </Modal>
    </div>
  );
}
