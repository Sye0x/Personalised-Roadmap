import React from "react";
export default function IconButton({ label, onClick, children }) {
  return (
    <button
      type="button"
      className="icon"
      aria-label={label}
      title={label}
      onClick={onClick}
    >
      {children}
    </button>
  );
}
