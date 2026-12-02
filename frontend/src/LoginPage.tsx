import { useState } from "react";
import type { FormEvent } from "react";
import { errorText, postJson } from "./api";
import { Banner, Brand, DemoButton, Field, Modal, Spinner, inputCls, panel, primaryBtn } from "./Ui";
import type { Notice } from "./Ui";

// ---------------------------------------------------------------------------
// Login page (opened from the landing page, or after a session expires)
// ---------------------------------------------------------------------------
export default function LoginPage({
  onSignIn,
  onBack,
  notice,
  onDemo,
}: {
  onSignIn: (token: string) => void;
  onBack: () => void;
  notice: Notice;
  onDemo?: () => Promise<void>;
}) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      const data = await postJson<{ token: string }>("/api/login", { username, password });
      onSignIn(data.token);
    } catch (err) {
      setError(errorText(err));
      setBusy(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-canvas px-4 py-10">
      <div className="w-full max-w-md">
        <div className="mb-6 flex justify-center">
          <Brand size="lg" />
        </div>

        <section className={panel}>
          <div className="border-b border-line-soft px-6 py-6">
            <h1 className="font-wide text-2xl font-extrabold tracking-[-0.02em] text-ink">Sign in</h1>
            <p className="mt-1 text-sm text-slate-600">Use your account to compare courier rates.</p>
          </div>

          <form onSubmit={submit} className="space-y-5 p-6">
            <Banner notice={error ? { type: "error", text: error } : notice} />

            <Field label="Username">
              <input
                required
                autoFocus
                autoComplete="username"
                autoCapitalize="none"
                spellCheck={false}
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className={inputCls}
              />
            </Field>

            <Field label="Password">
              <div className="relative">
                <input
                  type={show ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={`${inputCls} pr-20`}
                />
                <button
                  type="button"
                  onClick={() => setShow((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md px-2 py-1 text-xs font-bold text-cobalt hover:text-cobalt-dark"
                >
                  {show ? "Hide" : "Show"}
                </button>
              </div>
            </Field>

            <button type="submit" disabled={busy} className={`${primaryBtn} w-full`}>
              {busy ? (
                <>
                  <Spinner />
                  Signing in...
                </>
              ) : (
                "Sign in"
              )}
            </button>
          </form>

          {onDemo && (
            <div className="border-t border-line-soft px-6 py-5">
              <p className="mb-3 text-sm text-slate-600">Just looking around? Try it without an account.</p>
              <DemoButton onDemo={onDemo} variant="secondary" />
            </div>
          )}
        </section>

        <div className="mt-5 text-center text-sm text-slate-600">
          <p>No account yet, or forgot your password? Ask your administrator.</p>
          <button type="button" onClick={onBack} className="mt-3 font-bold text-ink underline underline-offset-4 hover:text-cobalt">
            Back to home
          </button>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Change your own password (any signed-in user)
// ---------------------------------------------------------------------------
export function ChangePasswordModal({ onClose }: { onClose: () => void }) {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [notice, setNotice] = useState<Notice>(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (next !== confirm) {
      setNotice({ type: "error", text: "The new passwords do not match." });
      return;
    }
    setBusy(true);
    setNotice(null);
    try {
      await postJson("/api/me/password", { current_password: current, new_password: next });
      setNotice({ type: "success", text: "Your password has been changed." });
      setDone(true);
    } catch (err) {
      setNotice({ type: "error", text: errorText(err) });
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal title="Change password" onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <Banner notice={notice} />
        {!done && (
          <>
            <Field label="Current password">
              <input type="password" required autoComplete="current-password" value={current} onChange={(e) => setCurrent(e.target.value)} className={inputCls} />
            </Field>
            <Field label="New password" hint="At least 8 characters">
              <input type="password" required minLength={8} autoComplete="new-password" value={next} onChange={(e) => setNext(e.target.value)} className={inputCls} />
            </Field>
            <Field label="Confirm new password">
              <input type="password" required minLength={8} autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} className={inputCls} />
            </Field>
          </>
        )}
        <div className="flex justify-end pt-2">
          {done ? (
            <button type="button" className={primaryBtn} onClick={onClose}>
              Done
            </button>
          ) : (
            <button type="submit" disabled={busy} className={primaryBtn}>
              {busy ? <Spinner /> : null}
              Update password
            </button>
          )}
        </div>
      </form>
    </Modal>
  );
}
