import React from "react";
import { pct } from "../lib/state.js";
export default function ProgressBar({ items }) {
  return (
    <div className="bar">
      <div style={{ width: pct(items) + "%" }} />
    </div>
  );
}
