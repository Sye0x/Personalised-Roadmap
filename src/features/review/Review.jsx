import React, { useRef, useState } from "react";
import { Copy, Download, Check } from "lucide-react";
import { makeReview } from "./review.js";

export function downloadText(text, name, type = "text/plain;charset=utf-8") {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([text], { type }));
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}

export default function Review({ data, today, imported = false, backup }) {
  const [includeReflections, share] = useState(false);
  const [includeNotes, include] = useState(false);
  const [question, ask] = useState("");
  const [status, report] = useState("");
  const ref = useRef(null);
  const prompt = makeReview(data, today, {
    includeNotes,
    includeReflections,
    question,
    imported,
  });
  async function copy() {
    try {
      await navigator.clipboard.writeText(prompt);
      report("copied");
    } catch {
      ref.current.focus();
      ref.current.select();
      report("manual");
    }
  }
  return (
    <div className="review">
      <p>
        {imported
          ? "This preview uses the selected backup. Your local plan stays unchanged."
          : "Start a new AI chat with your goals, roadmap, completed work, missed tasks and focus history."}
      </p>
      <label>
        What would you like help with? <span>Optional</span>
        <textarea
          rows={2}
          maxLength={1800}
          value={question}
          placeholder="I have only five hours this week. What should I prioritize?"
          onChange={(e) => {
            ask(e.target.value);
            report("");
          }}
        />
      </label>
      <label className="include">
        <input
          type="checkbox"
          checked={includeNotes}
          onChange={(e) => {
            include(e.target.checked);
            report("");
          }}
        />
        Include saved advice and personal notes
      </label>
      <label className="include">
        <input
          type="checkbox"
          checked={includeReflections}
          onChange={(e) => {
            share(e.target.checked);
            report("");
          }}
        />
        Include skill reflections and rating history
      </label>
      <small className="sharingHint">
        Current ratings and checks are included. Saved comments are optional.
        Draft text stays out of the prompt.
      </small>
      <div className="flex">
        <label className="grow" htmlFor="handoff">
          AI prompt preview
        </label>
        <small>
          {prompt.trim().split(/\s+/).length.toLocaleString()} words
        </small>
      </div>
      <textarea
        ref={ref}
        readOnly
        rows={8}
        id="handoff"
        value={prompt}
        spellCheck={false}
      />
      <small>
        Review the text before sharing. Nothing is sent automatically.
      </small>
      <div className="flex reviewActions">
        <button className="primary" onClick={copy}>
          {status === "copied" ? <Check /> : <Copy />}
          {status === "copied" ? "Copied" : "Copy prompt"}
        </button>
        <button
          className="outline"
          onClick={() =>
            downloadText(prompt, "Ascent-review-" + today + ".txt")
          }
        >
          <Download />
          Download TXT
        </button>
      </div>
      <div role="status">
        {status === "manual"
          ? "Text selected. Use your device’s Copy command."
          : status === "copied"
            ? "Paste the prompt into a new chat for a roadmap review."
            : ""}
      </div>
      {!imported && (
        <div className="backupRow">
          <div className="grow">
            <strong>Full backup</strong>
            <small>Restorable JSON with all notes and history.</small>
          </div>
          <button className="outline" onClick={backup}>
            <Download />
            Save JSON
          </button>
        </div>
      )}
    </div>
  );
}
