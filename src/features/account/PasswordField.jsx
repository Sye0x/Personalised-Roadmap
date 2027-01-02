import React, { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

export default function PasswordField({
  label = "Password",
  name = "password",
  autoComplete = "current-password",
  disabled = false,
}) {
  const [visible, setVisible] = useState(false);
  const Icon = visible ? EyeOff : Eye;
  return (
    <div className="password-field">
      <label htmlFor={name}>{label}</label>
      <div className="password-input">
        <input
          id={name}
          name={name}
          type={visible ? "text" : "password"}
          autoComplete={autoComplete}
          minLength={8}
          required
          disabled={disabled}
        />
        <button
          type="button"
          className="password-eye"
          aria-label={
            visible
              ? "Hide " + label.toLowerCase()
              : "Show " + label.toLowerCase()
          }
          aria-pressed={visible}
          onClick={() => setVisible((v) => !v)}
          disabled={disabled}
        >
          <Icon size={19} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
