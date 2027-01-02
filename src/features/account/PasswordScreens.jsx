import React, { useState } from "react";
import PasswordField from "./PasswordField.jsx";
import {
  useForgotPassword,
  useResetPassword,
  useChangePassword,
} from "../../queries/auth.js";
import { errorText } from "../../api/client.js";

function Card({ title, children }) {
  return (
    <div className="account-screen">
      <section className="account-card">
        <h1>Ascent</h1>
        <h2>{title}</h2>
        {children}
      </section>
    </div>
  );
}

export function ForgotPasswordScreen({ onBack }) {
  const mutation = useForgotPassword();
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  return (
    <Card title="Forgot password">
      {sent ? (
        <p role="status">
          If an account exists for that email, a password reset link will be
          sent. Check your inbox and spam folder. The link expires in 15
          minutes.
        </p>
      ) : (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            setError("");
            try {
              await mutation.mutateAsync({
                email: new FormData(e.currentTarget).get("email"),
              });
              setSent(true);
            } catch (e) {
              setError(errorText(e));
            } finally {
              mutation.reset();
            }
          }}
        >
          <p>Enter the email associated with your Ascent account.</p>
          <label>
            Email
            <input type="email" name="email" autoComplete="email" required />
          </label>
          {error && <p role="alert">{error}</p>}
          <button className="primary" disabled={mutation.isPending}>
            {mutation.isPending ? "Sending…" : "Send reset link"}
          </button>
        </form>
      )}
      <button
        type="button"
        className="link"
        onClick={onBack}
        disabled={mutation.isPending}
      >
        Back to sign in
      </button>
    </Card>
  );
}

export function NewPasswordScreen({
  token,
  change = false,
  onBack,
  onSuccess,
}) {
  const reset = useResetPassword(),
    update = useChangePassword();
  const mutation = change ? update : reset;
  const [error, setError] = useState("");
  const validToken = change || /^[a-f0-9]{64}$/.test(token || "");
  return (
    <Card title={change ? "Change password" : "Reset password"}>
      {!validToken ? (
        <p role="alert">This reset link is invalid. Request a new link.</p>
      ) : (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            const form = e.currentTarget;
            const fields = new FormData(form);
            const password = fields.get("password");
            setError("");
            if (password !== fields.get("confirmPassword"))
              return setError("Passwords do not match.");
            if (new TextEncoder().encode(password).length > 72)
              return setError("Password must be at most 72 bytes.");
            try {
              await mutation.mutateAsync(
                change
                  ? { currentPassword: fields.get("currentPassword"), password }
                  : { token, password },
              );
              form.reset();
              onSuccess();
            } catch (e) {
              setError(errorText(e));
            } finally {
              mutation.reset();
            }
          }}
        >
          {change && (
            <PasswordField name="currentPassword" label="Current password" />
          )}
          <PasswordField label="New password" autoComplete="new-password" />
          <PasswordField
            name="confirmPassword"
            label="Confirm password"
            autoComplete="new-password"
          />
          <p>Use at least 8 characters. Choose a unique, strong password.</p>
          {error && <p role="alert">{error}</p>}
          <button className="primary" disabled={mutation.isPending}>
            {mutation.isPending ? "Saving…" : "Save new password"}
          </button>
        </form>
      )}
      <button
        className="link"
        type="button"
        disabled={mutation.isPending}
        onClick={onBack}
      >
        {change ? "Back to my roadmaps" : "Back to sign in"}
      </button>
    </Card>
  );
}
