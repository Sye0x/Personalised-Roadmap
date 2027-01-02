import React, { useState, useRef, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  MountainSnow,
  ArrowRight,
  ArrowLeft,
  Copy,
  Download,
  Upload,
  CheckCircle2,
  Compass,
} from "lucide-react";
import {
  profileSchema,
  onboardingProfileSchema,
  timelineEndMonth,
  aiPrompt,
  example,
  parseRoadmap,
} from "./schema.js";
import {
  saveProfile,
  LEGACY_KEY,
  progressKey,
  profiles,
  activateProfile,
} from "./profile.js";
import { downloadText } from "../review/Review.jsx";
import { configurePlan } from "../../data/plan.js";
import { valid } from "../../lib/state.js";

export default function Onboarding({ media, cloudLaunch, accountName }) {
  const [step, setStep] = useState(0),
    [info, setInfo] = useState(null),
    [raw, setRaw] = useState(""),
    [plan, setPlan] = useState(null),
    [error, setError] = useState(""),
    [copied, setCopied] = useState(false);
  const promptRef = useRef(null);
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(onboardingProfileSchema),
    defaultValues: {
      name: accountName || "",
      days: [],
      experience: "Beginner",
      goal: "",
      hours: 8,
      duration: 6,
      start:
        new Date().getFullYear() +
        "-" +
        String(new Date().getMonth() + 1).padStart(2, "0"),
    },
  });
  const [direct, mode] = useState(false);
  const prompt = info ? aiPrompt(info) : "";
  const startMonth = watch("start");
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [step]);
  const duration = watch("duration");
  const endMonth = timelineEndMonth(startMonth, duration);
  const formatMonth = (month) =>
    new Date(month + "-01T00:00:00Z").toLocaleDateString("en-US", {
      month: "long",
      year: "numeric",
      timeZone: "UTC",
    });
  function savedStatus(p) {
    try {
      return (
        JSON.parse(localStorage.getItem(progressKey(p)))?.flow?.status ||
        "active"
      );
    } catch {
      return "active";
    }
  }
  const savedProfiles = cloudLaunch ? [] : profiles();
  const [launching, setLaunching] = useState(false);
  async function createCloud(p, progress = null) {
    if (launching) return;
    setLaunching(true);
    try {
      await cloudLaunch(p, progress);
    } catch (e) {
      setError(e.message);
    } finally {
      setLaunching(false);
    }
  }
  function next(data) {
    setInfo(data);
    setCopied(false);
    setStep(direct ? 3 : 2);
    setError("");
  }
  function validate() {
    try {
      const parsed = parseRoadmap(raw, direct ? undefined : info.duration);
      setPlan(parsed);
      setInfo({ ...info, duration: parsed.months.length });
      setError("");
      setStep(4);
    } catch (e) {
      setError(e.message);
    }
  }
  function launch(roadmap) {
    try {
      if (cloudLaunch)
        return createCloud({
          ...info,
          duration: roadmap?.months.length || 24,
          roadmap,
          id: crypto.randomUUID(),
        });
      saveProfile(roadmap ? info : { ...info, duration: 24 }, roadmap);
      location.hash = "/";
      location.reload();
    } catch {
      setError("Browser storage is unavailable. Enable storage and try again.");
    }
  }
  async function read(e) {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (!f) return;
    try {
      if (f.size > 500000) throw Error("File must be under 500 KB.");
      setRaw(await f.text());
      setError("");
    } catch (e) {
      setError(e.message);
    }
  }
  async function restore(e) {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (!f) return;
    try {
      if (f.size > 10000000) throw Error("Backup exceeds 10 MB.");
      const b = JSON.parse(await f.text());
      if (
        !b.profile ||
        !b.progress ||
        typeof b.profile.id !== "string" ||
        !/^[a-z0-9-]{1,80}$/.test(b.profile.id)
      )
        throw Error("Choose a complete Ascent v2 backup.");
      const saved = {
        ...profileSchema.parse(b.profile),
        id: b.profile.id,
        roadmap:
          b.profile.roadmap === null
            ? null
            : parseRoadmap(
                JSON.stringify(b.profile.roadmap),
                b.profile.duration,
              ),
      };
      configurePlan(saved);
      if (!valid(b.progress))
        throw Error(
          "Backup progress is invalid or does not match the roadmap.",
        );
      if (cloudLaunch) return createCloud(saved, b.progress);
      if (
        localStorage.getItem(progressKey(saved)) &&
        !window.confirm(
          "Replace saved progress for this roadmap with the backup?",
        )
      )
        return;
      localStorage.setItem(progressKey(saved), JSON.stringify(b.progress));
      activateProfile(saved);
      location.hash = "/";
      location.reload();
    } catch (e) {
      setError(e.message || "Invalid backup.");
    }
  }
  const field =
    "!block !w-full !mb-0 !mt-2 !rounded-xl !border !border-slate-300 !bg-white !px-4 !py-3 !text-slate-900 placeholder:!text-slate-500 focus:!outline-2 focus:!outline-sky-400";
  const button =
    "!rounded-xl !bg-slate-900 !px-5 !py-3 !font-bold !text-white hover:!bg-slate-700 hover:!text-white";
  const secondary =
    "!rounded-xl !border !border-slate-300 !bg-white !px-4 !py-3 !text-slate-800 hover:!bg-slate-100 hover:!text-slate-900";
  return (
    <div
      className="ascent-onboarding relative isolate min-h-dvh !bg-stone-50 !text-slate-900 font-sans"
      style={{ colorScheme: "light" }}
    >
      {launching && (
        <p role="status" className="relative z-10 p-4 text-center">
          Saving your journey to your account…
        </p>
      )}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <img
          className="h-full w-full object-cover object-center"
          src={import.meta.env.BASE_URL + "peak.png"}
          alt=""
          aria-hidden="true"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-stone-50/90 via-stone-50/35 to-transparent" />
      </div>
      <div className="relative z-10 mx-auto flex min-h-dvh w-full max-w-6xl flex-col px-5 py-6 sm:px-10">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xl font-black tracking-tight">
            <MountainSnow className="text-sky-700" /> ASCENT
          </div>
          <div className="flex gap-2">
            <div className="[&>button]:!h-11 [&>button]:!w-11 [&>button]:!rounded-xl [&>button]:!border [&>button]:!border-slate-300 [&>button]:!bg-white/90 [&>button]:!text-slate-800 [&>button:hover]:!bg-slate-100">
              {media.control}
            </div>
          </div>
        </div>
        <div className="flex flex-1 items-center py-6 sm:py-8">
          <div className="w-full max-w-2xl min-w-0 rounded-3xl border border-slate-200 bg-white/95 p-6 shadow-xl backdrop-blur-md sm:p-9">
            {step > 0 && (
              <div
                className="mb-7 flex gap-2"
                aria-label={
                  "Setup step " +
                  (direct && step > 1 ? step - 1 : step) +
                  (direct ? " of 3" : " of 4")
                }
              >
                {(direct ? [1, 3, 4] : [1, 2, 3, 4]).map((n) => (
                  <div
                    key={n}
                    className={
                      "h-1.5 flex-1 rounded-full " +
                      (n <= step ? "bg-sky-700" : "bg-slate-200")
                    }
                  />
                ))}
              </div>
            )}
            {step > 0 && (
              <p className="mb-4 text-sm font-semibold text-sky-800">
                Step {step} of 4 ·{" "}
                {
                  [
                    "",
                    "Set your goal",
                    "Get your template",
                    "Import your roadmap",
                    "Review and start",
                  ][step]
                }
              </p>
            )}
            {step === 0 && (
              <>
                <Compass className="mb-5 text-sky-700" size={38} />
                <p className="!text-xs !font-bold uppercase tracking-[.25em] !text-sky-700">
                  Your next adventure
                </p>
                <h1 className="!mt-3 !mb-4 !font-sans !text-4xl !font-black !leading-tight !text-slate-900 sm:!text-5xl">
                  Every summit starts with a step.
                </h1>
                <p className="!text-lg !leading-relaxed !text-slate-600">
                  Turn any goal into a personal expedition. Build skills,
                  complete quests, and watch your progress grow.
                </p>
                <button
                  className={button + " mt-5"}
                  onClick={() => {
                    mode(false);
                    media.startIntro();
                    setStep(1);
                  }}
                >
                  Begin your ascent <ArrowRight />
                </button>
                <label
                  className={
                    secondary +
                    " sm:ml-2 mt-5 !inline-flex cursor-pointer items-center gap-2"
                  }
                >
                  <Upload size={17} /> Restore backup
                  <input
                    className="sr-only"
                    hidden
                    type="file"
                    accept=".json,application/json"
                    onChange={restore}
                  />
                </label>
                <div className="mt-4 flex flex-wrap gap-3">
                  <button
                    className={secondary}
                    onClick={() => {
                      mode(true);
                      setStep(1);
                    }}
                  >
                    Import a roadmap
                  </button>
                  <button
                    className={secondary}
                    onClick={() => {
                      if (cloudLaunch)
                        return createCloud({
                          name: accountName || "Explorer",
                          goal: "Learn backend engineering",
                          hours: 8,
                          duration: 24,
                          start: "2027-01",
                          roadmap: null,
                          id: crypto.randomUUID(),
                        });
                      try {
                        saveProfile(
                          {
                            name: "Explorer",
                            goal: "Learn backend engineering",
                            hours: 8,
                            duration: 24,
                            start: "2027-01",
                          },
                          null,
                        );
                        location.hash = "/";
                        location.reload();
                      } catch {
                        setError("Storage unavailable");
                      }
                    }}
                  >
                    Explore backend sample
                  </button>
                </div>
                {savedProfiles.length > 0 && (
                  <div className="mt-6 border-t border-slate-200 pt-4">
                    <h2 className="!font-sans !text-base !text-slate-900">
                      Continue an expedition
                    </h2>
                    {savedProfiles.map((p) => (
                      <button
                        key={p.id}
                        className={secondary + " mt-2 !w-full !justify-between"}
                        onClick={() => {
                          try {
                            activateProfile(p);
                            location.hash = "/";
                            location.reload();
                          } catch {
                            setError("Could not open this roadmap.");
                          }
                        }}
                      >
                        {p.roadmap?.title || "Backend engineering"} · {p.name} ·{" "}
                        {savedStatus(p)}
                        <ArrowRight />
                      </button>
                    ))}
                  </div>
                )}
              </>
            )}
            {step === 1 && (
              <>
                <h1 className="!font-sans !text-3xl !font-bold !text-slate-900">
                  Plan your journey
                </h1>
                <p className="!text-slate-600">
                  Tell us who you are and where you're heading.
                </p>
                <form
                  className="mt-5 space-y-4"
                  onSubmit={handleSubmit(next)}
                  noValidate
                >
                  <label className="!text-slate-700">
                    Your name
                    <input
                      className={field}
                      autoComplete="given-name"
                      placeholder="e.g. Mohamid"
                      {...register("name")}
                    />
                    {errors.name && (
                      <span className="text-rose-700" role="alert">
                        {errors.name.message}
                      </span>
                    )}
                  </label>
                  <label className="!text-slate-700">
                    What do you want to achieve?
                    <textarea
                      className={field}
                      rows={3}
                      placeholder="e.g. Become confident in robotics and embedded systems"
                      {...register("goal")}
                    />
                    {errors.goal && (
                      <span className="text-rose-700" role="alert">
                        {errors.goal.message}
                      </span>
                    )}
                  </label>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <label className="!text-slate-700">
                      Hours per week
                      <input
                        className={field}
                        type="number"
                        min={1}
                        max={80}
                        {...register("hours")}
                      />
                      {errors.hours && (
                        <span className="text-rose-700">
                          {errors.hours.message}
                        </span>
                      )}
                    </label>
                    <label className="!text-slate-700">
                      Start month
                      <input
                        className={field}
                        type="month"
                        {...register("start")}
                      />
                      {errors.start && (
                        <span className="text-rose-700">
                          {errors.start.message}
                        </span>
                      )}
                    </label>
                  </div>
                  <label
                    hidden={direct}
                    style={direct ? { display: "none" } : undefined}
                    className="!text-slate-700"
                  >
                    Roadmap duration (months)
                    <input
                      className={field}
                      type="number"
                      inputMode="numeric"
                      min={1}
                      max={24}
                      step={1}
                      {...register("duration")}
                    />
                    {errors.duration && (
                      <span className="text-rose-700" role="alert">
                        {errors.duration.message}
                      </span>
                    )}
                    <span className="mt-1 block text-xs text-slate-500">
                      Choose between 1 and 24 months.
                    </span>
                  </label>
                  <label className="!text-slate-700">
                    Experience
                    <select className={field} {...register("experience")}>
                      <option>Beginner</option>
                      <option>Some experience</option>
                      <option>Advanced</option>
                    </select>
                  </label>
                  <div className="!text-slate-700">
                    Preferred days <small>Leave empty for any day</small>
                    <div className="flex flex-wrap gap-3">
                      {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map(
                        (label, i) => (
                          <label key={label}>
                            <input
                              type="checkbox"
                              style={{ width: "auto" }}
                              value={String(i)}
                              {...register("days")}
                            />{" "}
                            {label}
                          </label>
                        ),
                      )}
                    </div>
                  </div>
                  {!direct && endMonth && (
                    <div
                      className="rounded-xl border border-slate-200 bg-sky-50 p-3 text-sm text-slate-700"
                      aria-live="polite"
                    >
                      <strong className="text-sky-800">Your timeline</strong>
                      <div className="mt-1">
                        {formatMonth(startMonth)} – {formatMonth(endMonth)} ·{" "}
                        {duration} {Number(duration) === 1 ? "month" : "months"}
                      </div>
                    </div>
                  )}
                  <button className={button} type="submit">
                    {direct ? "Import JSON" : "Get my AI template"}{" "}
                    <ArrowRight />
                  </button>
                </form>
              </>
            )}
            {step === 2 && (
              <>
                <h1 className="!font-sans !text-3xl !font-bold !text-slate-900">
                  Your expedition blueprint
                </h1>
                <p className="!text-slate-600">
                  Copy this prompt to any AI assistant. It includes your goal,
                  time budget, selected timeline and the JSON format Ascent
                  understands. Your name stays on this device.
                </p>
                <textarea
                  ref={promptRef}
                  className={field + " !font-mono !text-xs"}
                  rows={9}
                  readOnly
                  value={prompt}
                />
                <div className="mt-4 flex flex-wrap gap-2">
                  <button
                    className={button}
                    onClick={async () => {
                      try {
                        await navigator.clipboard.writeText(prompt);
                        setCopied(true);
                      } catch {
                        promptRef.current?.select();
                      }
                    }}
                  >
                    {copied ? "Copied!" : "Copy AI prompt"} <Copy />
                  </button>
                  <button
                    className={secondary}
                    onClick={() => downloadText(prompt, "ascent-ai-prompt.txt")}
                  >
                    Prompt <Download />
                  </button>
                  <button
                    className={secondary}
                    onClick={() =>
                      downloadText(
                        JSON.stringify(example, null, 2),
                        "ascent-roadmap-template.json",
                        "application/json",
                      )
                    }
                  >
                    JSON example <Download />
                  </button>
                </div>
                <button className={button + " mt-5"} onClick={() => setStep(3)}>
                  I have my roadmap <ArrowRight />
                </button>
                <button
                  className={secondary + " ml-2 mt-5"}
                  onClick={() => {
                    if (
                      window.confirm(
                        "Use the original 24-month backend engineering demo instead of your selected personalized timeline?",
                      )
                    )
                      launch(null);
                  }}
                >
                  {localStorage.getItem(LEGACY_KEY)
                    ? "Continue existing plan"
                    : "Use sample plan"}
                </button>
              </>
            )}
            {step === 3 && (
              <>
                <h1 className="!font-sans !text-3xl !font-bold !text-slate-900">
                  Load your roadmap
                </h1>
                <p className="!text-slate-600">
                  Paste the JSON returned by your AI, or upload its .json file.
                  We validate structure, prerequisites and links before
                  importing.{" "}
                  {direct
                    ? "Duration follows the imported stages."
                    : "Expected monthly stages: " + info.duration}
                </p>
                <textarea
                  className={field + " !font-mono !text-sm"}
                  rows={10}
                  value={raw}
                  onChange={(e) => {
                    setRaw(e.target.value);
                    setError("");
                  }}
                  placeholder={'{"version":1,"title":"My roadmap",...}'}
                />
                <div className="mt-4 flex flex-wrap gap-2">
                  <label
                    className={
                      secondary +
                      " !inline-flex cursor-pointer items-center gap-2"
                    }
                  >
                    <Upload /> Upload JSON
                    <input
                      className="sr-only"
                      hidden
                      type="file"
                      accept=".json,application/json"
                      onChange={read}
                    />
                  </label>
                  <button className={button} onClick={validate}>
                    Validate & preview <ArrowRight />
                  </button>
                </div>
              </>
            )}
            {step === 4 && plan && (
              <>
                <CheckCircle2 className="text-emerald-700" size={40} />
                <h1 className="!font-sans !text-3xl !font-bold !text-slate-900">
                  {plan.title}
                </h1>
                <p className="!text-slate-600">
                  Ready, {info.name}. Review your route before beginning.
                  {info.duration && (
                    <>
                      {" "}
                      Your timeline: {formatMonth(info.start)} –{" "}
                      {formatMonth(timelineEndMonth(info.start, info.duration))}
                      .
                    </>
                  )}
                </p>
                <div className="mt-5 grid grid-cols-3 gap-2">
                  {[
                    [plan.months.length, "Months"],
                    [
                      plan.months.reduce((n, m) => n + m.milestones.length, 0),
                      "Milestones",
                    ],
                    [plan.projects.length, "Projects"],
                  ].map(([n, label]) => (
                    <div
                      key={label}
                      className="rounded-xl border border-slate-200 p-3"
                    >
                      <div className="text-2xl font-bold text-sky-700">{n}</div>
                      <div className="text-xs text-slate-600">{label}</div>
                    </div>
                  ))}
                </div>
                <div className="mt-4 max-h-48 overflow-auto rounded-xl border border-slate-200">
                  {plan.months.map((m, i) => (
                    <div key={i} className="border-b border-slate-200 p-3">
                      <strong>
                        {i + 1}. {m.title}
                      </strong>
                      <div className="text-xs text-slate-600">
                        {m.phase} · {m.weeklyTasks.length} recurring weekly
                        quests ·{" "}
                        {m.weeklyTasks.reduce((n, t) => n + t.minutes, 0)}{" "}
                        min/week
                      </div>
                      {m.weeklyTasks.reduce((n, t) => n + t.minutes, 0) >
                        info.hours * 60 && (
                        <div className="text-amber-800 text-xs">
                          Above budget. Practice rotates across weeks and the
                          final session may be shorter.
                        </div>
                      )}
                    </div>
                  ))}
                </div>
                <p className="text-sm text-slate-600">
                  First milestone · {plan.months[0].milestones[0]}
                </p>
                <label className="!text-slate-700">
                  Hours per week · {info.hours}
                  <input
                    type="range"
                    min="1"
                    max="80"
                    className="w-full"
                    value={info.hours}
                    onChange={(e) =>
                      setInfo({ ...info, hours: +e.target.value })
                    }
                  />
                </label>
                <button
                  className={button + " mt-5"}
                  onClick={() => launch(plan)}
                >
                  Start expedition <ArrowRight />
                </button>
                <p className="mt-3 text-sm text-slate-600">
                  Your first stage opens with a short guide. Tips appear as you
                  learn.
                </p>
              </>
            )}
            {error && (
              <div
                className="mt-4 whitespace-pre-wrap rounded-xl border border-rose-400/50 bg-rose-50 p-3 text-sm text-rose-800"
                role="alert"
              >
                {error}
              </div>
            )}
            {step > 0 && (
              <div className="mt-6 flex w-full items-center border-t border-slate-200 pt-4">
                <button
                  type="button"
                  className="!text-slate-600 hover:!text-slate-900"
                  onClick={() => {
                    setStep(direct && step === 3 ? 1 : step - 1);
                    setError("");
                  }}
                >
                  <ArrowLeft size={18} /> Back
                </button>
              </div>
            )}
          </div>
        </div>
        <p className="!m-0 !text-xs !text-slate-700">
          Your progress and roadmap stay in your browser. No AI API or account
          required.
        </p>
      </div>
    </div>
  );
}
