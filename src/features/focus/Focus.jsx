import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import React, { useEffect, useState, useRef } from "react";
import {
  Timer,
  Play,
  Pause,
  RotateCcw,
  Maximize2,
  History,
  X,
  Check,
  Save,
} from "lucide-react";
import {
  control,
  prepare,
  saveSession,
  clock,
  left,
  spent,
  inProgress,
} from "./focus.js";
import { key, monday, week } from "../../lib/state.js";
export const sessionDay = (s) => key(new Date(s.end));
export const total = (a) => a.reduce((sum, r) => sum + r.ms, 0);
export function useFocus(data, set, announce) {
  const until = data.timer?.until;
  useEffect(() => {
    if (!until) return;
    const tick = () => {
      const now = Date.now();
      if (now >= until) {
        set((d) => (d.timer?.until === until ? saveSession(d, now) : d));
        announce("Time’s up! Focus session saved.");
      } else document.title = clock(until - now) + " · " + data.timer.title;
    };
    tick();
    const id = setInterval(tick, 500);
    document.addEventListener("visibilitychange", tick);
    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", tick);
      document.title = "Ascent · Your personal expedition";
    };
  }, [until, data.timer?.title]);
  function choose(t, w, minutes = t.time) {
    const old = data.timer;
    if (old?.id === t.id && inProgress(old)) return true;
    if (
      inProgress(old) &&
      !window.confirm("Save your time on “" + old.title + "” and switch tasks?")
    )
      return false;
    set({ ...saveSession(data, Date.now()), timer: prepare(t, w, minutes) });
    return true;
  }
  return choose;
}
function Popup({ title, close, children }) {
  const ref = useRef();
  useEffect(() => {
    const el = ref.current;
    el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-label={title}
      className="focusDialog"
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div className="inside">
        <div className="flex">
          <h2 className="grow">{title}</h2>
          <button className="icon" aria-label="Close" onClick={close}>
            <X />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
export function Focus({
  completeFocus,
  data,
  set,
  choose,
  w,
  tasks,
  today,
  announce,
}) {
  const [panel, show] = useState(""),
    [time, refresh] = useState(Date.now());
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(
      z.object({
        minutes: z.coerce
          .number()
          .int()
          .min(1, "Enter 1–1440 minutes.")
          .max(1440, "Enter 1–1440 minutes."),
      }),
    ),
    defaultValues: { minutes: "" },
  });
  const t = data.timer,
    logs = data.sessions || [],
    busy = inProgress(t),
    running = !!t?.until;
  const options = [...tasks].sort((a, b) => a.day - b.day);
  const original =
    t &&
    (data.weeks[t.week] || week(t.week, data.flow)).find((x) => x.id === t.id);
  useEffect(() => {
    if (!running) return;
    refresh(Date.now());
    const id = setInterval(() => refresh(Date.now()), 250);
    return () => clearInterval(id);
  }, [t?.until]);
  function act(action) {
    if (
      action === "reset" &&
      busy &&
      !window.confirm("Discard this unsaved session and reset the timer?")
    )
      return;
    const now = Date.now();
    refresh(now);
    set((d) => control(d, action, now));
    if (action === "save") announce("Session saved");
  }
  function duration(min) {
    if (!busy && original && Number.isInteger(min) && min >= 1 && min <= 1440) {
      choose(original, t.week, min);
      reset();
    }
  }
  const remaining = t ? left(t, Math.max(time, Date.now())) : 0;
  const summary = (
    <div className="focusStats">
      <span>
        Today <b>{spent(total(logs.filter((s) => sessionDay(s) === today)))}</b>
      </span>
      <span>
        This week{" "}
        <b>
          {spent(
            total(logs.filter((s) => monday(sessionDay(s)) === monday(today))),
          )}
        </b>
      </span>
    </div>
  );
  const display = (
    <>
      <div className="digital" role="timer">
        {t ? clock(t.finished ? 0 : remaining) : "00:00"}
      </div>
      <div className="timeLine">
        <div
          style={{
            width:
              (t
                ? (1 - (t.finished ? t.left : remaining) / t.duration) * 100
                : 0) + "%",
          }}
        />
      </div>
      {t?.finished && (
        <p role="status">
          {t.left === 0 ? "Time’s up! " : ""}
          {spent(t.duration - t.left)} saved. Check off the task when you’re
          done.
        </p>
      )}
      {t?.finished && original && !original.done && (
        <button
          className="primary full"
          onClick={() => {
            show("");
            completeFocus();
          }}
        >
          Mark task done
        </button>
      )}
      <div className="controls">
        {t?.finished ? (
          <button className="primary" onClick={() => act("reset")}>
            <RotateCcw />
            New session
          </button>
        ) : (
          <>
            <button
              className="primary"
              disabled={!t}
              onClick={() => act(running ? "pause" : "start")}
            >
              {running ? <Pause /> : <Play />}
              {running ? "Pause" : busy ? "Resume" : "Start focus"}
            </button>
            {busy && (
              <button className="outline" onClick={() => act("save")}>
                <Save />
                Finish
              </button>
            )}
            {busy && (
              <button
                className="outline"
                aria-label="Reset timer"
                title="Reset timer"
                onClick={() => act("reset")}
              >
                <RotateCcw />
              </button>
            )}
          </>
        )}
      </div>
    </>
  );
  return (
    <section className="focusCard" id="focus">
      <div className="flex">
        <h2 className="grow">
          <Timer /> Focus timer
        </h2>
        <button
          className="icon"
          aria-label="Session history"
          title="Session history"
          onClick={() => show("history")}
        >
          <History />
        </button>
        <button
          className="icon"
          disabled={!t}
          aria-label="Open focus mode"
          title="Open focus mode"
          onClick={() => show("mode")}
        >
          <Maximize2 />
        </button>
      </div>
      <select
        aria-label="Select activity"
        value={t?.id || ""}
        onChange={(e) => {
          const task = options.find((x) => x.id === e.target.value);
          if (task && choose(task, task.sourceWeek || w)) reset();
        }}
      >
        <option value="" disabled>
          Select a weekly task
        </option>
        {t && !options.some((x) => x.id === t.id) && (
          <option value={t.id}>
            {t.title} · {t.week}
          </option>
        )}
        {options.map((x) => (
          <option key={x.id} value={x.id}>
            {x.done ? "✓ " : ""}
            {x.title}
          </option>
        ))}
      </select>
      {t && !busy && !t.finished && original && (
        <div className="presets">
          {[...new Set([original.time, 25, 50])].map((n) => (
            <button
              key={n}
              className={t.duration === n * 60000 ? "chosen" : ""}
              onClick={() => duration(n)}
            >
              {n}m
            </button>
          ))}
          <form
            noValidate
            onSubmit={handleSubmit(({ minutes }) => duration(minutes))}
          >
            <input
              aria-label="Custom minutes"
              type="number"
              min="1"
              max="1440"
              required
              placeholder="Min"
              {...register("minutes")}
            />
            <button aria-label="Set duration" title="Set duration">
              <Check />
            </button>
          </form>
        </div>
      )}
      {errors.minutes && <small role="alert">{errors.minutes.message}</small>}
      {display}
      {summary}
      {panel === "mode" && t && (
        <Popup title="Focus mode" close={() => show("")}>
          <div className="quiet">
            <h3>{t.title}</h3>
            {display}
          </div>
        </Popup>
      )}
      {panel === "history" && (
        <Popup title="Session history" close={() => show("")}>
          {summary}
          {logs.length === 0 ? (
            <p>Finish a session to see it here.</p>
          ) : (
            logs.map((s, i) => (
              <div className="row" key={i}>
                <div className="grow">
                  <strong>{s.title}</strong>
                  <small>
                    {new Date(s.end).toLocaleString(undefined, {
                      dateStyle: "medium",
                      timeStyle: "short",
                    })}{" "}
                    · {s.full ? "Full session" : "Finished early"}
                  </small>
                </div>
                <b>{spent(s.ms)}</b>
              </div>
            ))
          )}
        </Popup>
      )}
    </section>
  );
}
