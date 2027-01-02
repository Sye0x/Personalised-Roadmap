import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { PROFILE_KEY } from "../features/onboarding/profile.js";
import { points } from "../features/learning/challenges.js";
import React, { useEffect, useState } from "react";
import { Download, Upload, X, FileOutput, Trash2 } from "lucide-react";
import Icon from "./IconButton.jsx";
import Review, { downloadText } from "../features/review/Review.jsx";
import { ensureWeek } from "../features/planner/daily.js";
import { spent } from "../features/focus/focus.js";
import { sessionDay } from "../features/focus/Focus.jsx";
import { categories, shift, valid } from "../lib/state.js";
import { days, short, month } from "../lib/format.js";
const uid = () => crypto.randomUUID();
export default function AppModal({
  profile,
  editor,
  setEditor,
  update,
  announce,
  set,
  data,
  today,
  now,
  selectDate,
  setFilter,
  go,
  planView,
  cloud,
}) {
  const { kind, item = {}, i, when, x } = editor,
    close = () => setEditor(null),
    [msg, setMessage] = useState(""),
    [backup, setBackup] = useState(null),
    [reviewBackup, preview] = useState(false),
    [remove, setRemove] = useState(false);
  const schema = z.object({
    title: z.string().trim().min(1, "Enter a title.").max(220),
    ...(kind === "task"
      ? {
          objective: z.string().max(4000).optional(),
          criteria: z.string().max(4000).optional(),
          cat: z.enum(categories),
          day: z.coerce.number().int().min(0).max(6),
          time: z.coerce.number().int().min(1).max(1440),
        }
      : {}),
    ...(kind === "project"
      ? {
          repository: z
            .string()
            .max(1000)
            .refine(
              (v) => !v || (/^https?:\/\//i.test(v) && URL.canParse(v)),
              "Use an HTTP or HTTPS link.",
            ),
        }
      : {}),
    ...(["project", "note"].includes(kind)
      ? { body: z.string().trim().min(1, "Enter a description.").max(4000) }
      : {}),
  });
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      title: item.title || "",
      cat: item.cat,
      day: item.day,
      time: item.time,
      objective: item.objective || "",
      criteria: item.criteria || "",
      repository: item.repository || "",
      body: item.body || "",
    },
  });

  useEffect(() => {
    const d = document.querySelector("dialog");
    d.showModal();
    return () => d.close();
  }, []);
  useEffect(() => {
    const dialog = document.querySelector("dialog[open]");
    if (dialog) dialog.scrollTop = 0;
  }, [kind, reviewBackup]);
  function submit(f) {
    let title = f.title?.trim();
    if (!remove && !title) return setMessage("Enter a title.");
    let t = { ...item, id: item.id || uid(), title };
    if (kind === "task")
      Object.assign(t, {
        objective: f.objective,
        criteria: f.criteria,
        cat: f.cat,
        time: +f.time,
        day: +f.day,
        done: item.done || "",
      });
    if (kind === "project") t.repository = f.repository;
    if (kind === "goal") t.done = item.done || "";
    if (kind === "note" || kind === "project") t.body = f.body?.trim();
    update(
      kind,
      (a) =>
        remove
          ? a.filter((b) => b.id !== item.id)
          : item.id
            ? a.map((b) => (b.id === item.id ? t : b))
            : kind === "note"
              ? [t, ...a]
              : [...a, t],
      i,
      when,
    );
    if (kind === "task") {
      if (!remove && (!item.id || t.day !== item.day)) {
        const x = shift(when, t.day);
        selectDate(x === today ? null : x);
      }
      setFilter("All");
      if (!item.id && !planView) go(0);
    }
    announce(
      remove ? "Removed" : kind === "task" ? "Weekly plan updated" : "Saved",
    );
    close();
  }
  function download() {
    downloadText(
      JSON.stringify({ profile, progress: data }, null, 2),
      "ascent-" + today + ".json",
      "application/json",
    );
  }
  const showReview = kind === "export" || reviewBackup;
  return (
    <dialog
      className={showReview ? "reviewDialog" : ""}
      aria-label={showReview ? "Export for AI" : kind}
      onCancel={close}
      onClick={(e) => e.target === e.currentTarget && close()}
    >
      <div className="inside">
        <div className="flex">
          <h2 className="grow">
            {showReview
              ? reviewBackup
                ? "Review imported progress"
                : "Export progress"
              : kind === "settings"
                ? "Settings & backups"
                : kind === "history"
                  ? short(x)
                  : (remove ? "Delete" : item.id ? "Edit" : "Add") + " " + kind}
          </h2>
          <Icon label="Close" onClick={close}>
            <X />
          </Icon>
        </div>
        {showReview ? (
          <>
            <Review
              data={reviewBackup ? backup : data}
              imported={reviewBackup}
              today={today}
              backup={download}
            />
            {reviewBackup && (
              <button className="outline full" onClick={() => preview(false)}>
                Back to import
              </button>
            )}
          </>
        ) : kind === "settings" ? (
          <>
            <p>
              {profile.name} · {profile.roadmap?.title || "Backend engineering"}
            </p>
            <button
              className="outline full !mb-8"
              onClick={() => {
                if (cloud) {
                  close();
                  cloud.leave();
                  return;
                }
                if (
                  window.confirm(
                    "Return to the expedition selector? Your existing roadmap and progress stay on this device.",
                  )
                ) {
                  localStorage.removeItem(PROFILE_KEY);
                  location.reload();
                }
              }}
            >
              Switch or create roadmap
            </button>
            <h3 className="mt-2">Level {Math.floor(points(data) / 100) + 1}</h3>
            <p>
              Earn 10 XP per regular task, 15–40 XP per bonus challenge and 50
              XP per milestone. Every 100 XP unlocks a level. Undoing or
              deleting a completion reverses its XP. Rest days cost nothing.
            </p>
            <p>
              {cloud
                ? "Progress syncs to your account. You can also export a portable backup."
                : "Progress is stored in this browser on this device. Export before clearing site data or moving to another device."}
            </p>
            <button
              className="primary full"
              onClick={() => setEditor({ kind: "export" })}
            >
              <FileOutput />
              Export AI prompt
            </button>
            <button className="outline full" onClick={download}>
              <Download />
              Export backup (JSON)
            </button>
            <label className="outline full">
              <Upload />
              Import backup
              <input
                hidden
                type="file"
                accept=".json"
                onChange={async (e) => {
                  let file = e.target.files[0];
                  if (!file) return;
                  setBackup(null);
                  try {
                    if (file.size > 10000000) throw Error();
                    let b = JSON.parse(await file.text());
                    if (b.profile && b.profile.id !== profile.id) throw Error();
                    let d = b.progress || b;
                    if (!valid(d)) throw Error();
                    setBackup(d);
                    setMessage("");
                  } catch {
                    setMessage(
                      "Choose a valid backup for this roadmap. For a different roadmap, restore from the intro screen.",
                    );
                  }
                  e.target.value = "";
                }}
              />
            </label>
            {backup && (
              <>
                <button className="outline full" onClick={() => preview(true)}>
                  <FileOutput />
                  Preview AI prompt from backup
                </button>
                <p>
                  Replace all current progress, tasks and notes with this
                  backup?
                </p>
                <button
                  className="primary"
                  onClick={() => {
                    set(ensureWeek(backup, today));
                    selectDate(null);
                    go(0);
                    close();
                    announce("Backup restored");
                  }}
                >
                  Replace and restore
                </button>
              </>
            )}
          </>
        ) : kind === "history" ? (
          <>
            {(data.sessions || [])
              .filter((s) => sessionDay(s) === x)
              .map((s, i) => (
                <p key={i}>
                  {s.title} · {spent(s.ms)} focused
                </p>
              ))}
            {[...Object.values(data.weeks).flat(), ...data.goals.flat()]
              .filter((t) => t.done === x)
              .map((t) => (
                <p key={t.id}>✓ {t.title}</p>
              ))}
            <button
              className="outline full"
              onClick={() => {
                selectDate(x === today ? null : x);
                setFilter("All");
                close();
              }}
            >
              View this week
            </button>
          </>
        ) : (
          <form
            noValidate
            onSubmit={
              remove
                ? (e) => {
                    e.preventDefault();
                    submit(item);
                  }
                : handleSubmit(submit)
            }
          >
            {remove ? (
              <p>Remove “{item.title}” and its progress?</p>
            ) : (
              <>
                <p>
                  {kind === "task"
                    ? short(when) + " – " + short(shift(when, 6))
                    : kind === "goal"
                      ? month(i)
                      : kind === "project"
                        ? "Update the brief here and edit the linked milestones below."
                        : "Saved in Advice"}
                </p>
                <label>
                  Title
                  <input
                    required
                    autoFocus
                    {...register("title")}
                    maxLength={220}
                  />
                </label>
                {kind === "task" && (
                  <>
                    <label>
                      Category
                      <select {...register("cat")}>
                        {categories.map((c) => (
                          <option key={c}>{c}</option>
                        ))}
                      </select>
                    </label>
                    <div className="flex">
                      <label className="grow">
                        Day
                        <select {...register("day")}>
                          {days.map((d, j) => (
                            <option key={d} value={j}>
                              {d} · {short(shift(when, j))}
                            </option>
                          ))}
                        </select>
                      </label>
                      <label className="grow">
                        Minutes
                        <input
                          type="number"
                          {...register("time")}
                          min="1"
                          max="1440"
                          required
                        />
                      </label>
                    </div>
                  </>
                )}
                {kind === "task" && (
                  <>
                    <label>
                      Objective
                      <input {...register("objective")} />
                    </label>
                    <label>
                      Done when
                      <input {...register("criteria")} />
                    </label>
                  </>
                )}
                {kind === "project" && (
                  <label>
                    Repository or demo URL
                    <input type="url" {...register("repository")} />
                  </label>
                )}
                {(kind === "note" || kind === "project") && (
                  <label>
                    {kind === "project" ? "Project brief" : "Advice"}
                    <textarea rows="6" {...register("body")} required />
                  </label>
                )}
              </>
            )}
            {Object.values(errors).map((e, i) => (
              <p key={i} role="alert">
                {e.message}
              </p>
            ))}
            <div className="flex actions">
              {item.id && kind !== "project" && !remove && (
                <Icon
                  label="Delete"
                  onClick={(e) => {
                    e.preventDefault();
                    setRemove(true);
                  }}
                >
                  <Trash2 />
                </Icon>
              )}
              <div className="grow" />
              <button type="button" className="outline" onClick={close}>
                Cancel
              </button>
              <button className="primary" type="submit">
                {remove ? "Delete" : item.id ? "Save changes" : "Add " + kind}
              </button>
            </div>
          </form>
        )}
        {msg && <p role="alert">{msg}</p>}
      </div>
    </dialog>
  );
}
