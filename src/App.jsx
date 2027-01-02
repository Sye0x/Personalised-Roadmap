import WeeklyPlan from "./features/planner/WeeklyPlan.jsx";
import DailyChecklist from "./features/planner/DailyChecklist.jsx";
import React, { useState, useEffect } from "react";
import { NotebookPen, Timer, Plus, Clock, Check, Ellipsis } from "lucide-react";
import Header, { tabs } from "./components/Header.jsx";
import Icon from "./components/IconButton.jsx";
import Bar from "./components/ProgressBar.jsx";
import Modal from "./components/AppModal.jsx";

import {
  startPlan,
  ensureWeek,
  moveToday,
  weekday,
} from "./features/planner/daily.js";
import { Focus, useFocus, sessionDay } from "./features/focus/Focus.jsx";
import {
  inProgress,
  prepare,
  saveSession,
  spent,
} from "./features/focus/focus.js";
import { Learning, Criteria } from "./features/learning/Learning.jsx";
import { points, reward } from "./features/learning/challenges.js";
import { getPace, streakDays } from "./features/learning/pace.js";
import Skills from "./features/skills/SkillJournal.jsx";
import { SkillTree } from "./features/skills/SkillTree.jsx";
import { months, customPlan, startMonth, endDate } from "./data/plan.js";
import {
  key,
  shift,
  monday,
  index,
  week,
  valid,
  categories,
  count,
} from "./lib/state.js";
import { fmt, short, days, minutes } from "./lib/format.js";
import Roadmap from "./pages/Roadmap.jsx";
import Goals from "./pages/Goals.jsx";
import Advice from "./pages/Advice.jsx";
import Resources from "./pages/Resources.jsx";
import Projects from "./pages/Projects.jsx";

import { RouteViewContext } from "./routeView.jsx";
import { useNavigate, Outlet } from "@tanstack/react-router";
import { progressKey } from "./features/onboarding/profile.js";
import { paths } from "./routePaths.js";
import { nextAction, migrate, closed } from "./features/journey/progression.js";
import { Today, Panel, Progress, Tip } from "./features/journey/Workspace.jsx";
function reveal(selector) {
  requestAnimationFrame(() =>
    requestAnimationFrame(() =>
      document.querySelector(selector)?.scrollIntoView({
        block: "start",
        behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "instant"
          : "smooth",
      }),
    ),
  );
}
export default function App({ profile, media, page, cloud }) {
  const [panel, setPanel] = useState(() => {
    try {
      return page === 0 &&
        !(cloud
          ? cloud.initialProgress
          : localStorage.getItem(progressKey(profile)))
        ? { kind: "intro" }
        : null;
    } catch {
      return null;
    }
  });
  function open(kind, details = {}) {
    setPanel({ ...details, kind });
    navigate({ to: "/" });
    window.scrollTo(0, 0);
  }
  const store = progressKey(profile);
  const navigate = useNavigate();
  const go = (i) => {
    setPanel(null);
    if (i === 0) {
      selectDate(null);
      setFilter("All");
    }
    navigate({ to: paths[i] || "/" });
    window.scrollTo(0, 0);
  };
  const [today, setToday] = useState(key(new Date())),
    now = monday(today);
  const [raw, write] = useState(() => {
    try {
      const saved = cloud
        ? cloud.initialProgress
        : JSON.parse(localStorage.getItem(store));
      if (valid(saved)) return migrate(saved, today, true);
    } catch {}
    const d = migrate(startPlan(today), today);
    d.weeks[now] = week(now, d.flow).filter(
      (t) =>
        t.day >= weekday(today) &&
        (customPlan ||
          (shift(now, t.day) >= startMonth + "-01" &&
            shift(now, t.day) <= endDate)),
    );
    return d;
  });
  const data = raw.flow ? raw : migrate(raw, today, true),
    current = data.flow.active;
  const set = React.useCallback(
    (fn) =>
      write((old) => {
        const d = typeof fn === "function" ? fn(old) : fn;
        return migrate(d, today, true);
      }),
    [today],
  );
  const [skillId, selectSkill] = useState(null),
    [chosen, selectDate] = useState(null),
    [showAll, expand] = useState(false),
    [selected, setSelected] = useState(current),
    [editor, setEditor] = useState(null),
    [error, err] = useState(""),
    [filter, setFilter] = useState("All"),
    [alert, announce] = useState("");
  const day = chosen || today,
    w = monday(day);
  const selectWeek = (weekStart) =>
    selectDate(weekStart === now ? null : shift(weekStart, weekday(day)));
  const planView = page === 2 && selected < 0;
  useEffect(() => {
    set((d) =>
      closed(d) || d.flow.status === "paused" ? d : ensureWeek(d, today),
    );
  }, [today]);
  useEffect(() => {
    if (page !== 0) setPanel(null);
  }, [page]);
  const choose = useFocus(data, set, announce);
  function jumpToFocus() {
    go(0);
    requestAnimationFrame(() =>
      requestAnimationFrame(() =>
        document.getElementById("focus")?.scrollIntoView({ block: "nearest" }),
      ),
    );
  }
  function focusPanel() {
    return (
      <Focus
        {...{
          completeFocus,
          choose,
          data,
          set,
          w,
          tasks: w === now ? [...tasks, ...pinned] : tasks,
          today,
          announce,
        }}
      />
    );
  }
  function pick(t, when = w, meta) {
    if (meta) {
      if (
        inProgress(data.timer) &&
        data.timer.id !== t.id &&
        !confirm("Save this session and switch tasks?")
      )
        return;
      const d =
        data.timer?.id === t.id && inProgress(data.timer)
          ? data
          : { ...saveSession(data, Date.now()), timer: prepare(t, when) };
      set({
        ...d,
        weeks: {
          ...d.weeks,
          [when]: (d.weeks[when] || week(when, d.flow)).map((x) =>
            x.id === t.id ? { ...x, ...meta, working: true } : x,
          ),
        },
      });
      jumpToFocus();
    } else if (choose(t, when)) jumpToFocus();
  }
  function taskDetails(task, when) {
    open("task", {
      task,
      when,
      i: task.stage ?? (customPlan ? current : index(shift(when, task.day))),
    });
  }
  useEffect(() => {
    let timer = setInterval(() => setToday(key(new Date())), 30000);
    return () => clearInterval(timer);
  }, []);
  useEffect(() => {
    if (cloud) {
      cloud.queue(data);
      return;
    }
    try {
      localStorage.setItem(store, JSON.stringify(data));
      err("");
    } catch {
      err("Browser storage unavailable. Export a backup before leaving.");
    }
  }, [data]);
  useEffect(() => {
    if (alert) {
      let t = setTimeout(() => announce(""), 3200);
      return () => clearTimeout(t);
    }
  }, [alert]);
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [page]);
  const tasks = data.weeks[w] || (w < now ? [] : week(w, data.flow)),
    activity = {};
  for (let t of [...Object.values(data.weeks).flat(), ...data.goals.flat()])
    if (t.done) activity[t.done] = (activity[t.done] || 0) + 1;
  const recorded = {};
  for (const session of data.sessions || []) {
    const d = sessionDay(session);
    activity[d] = (activity[d] || 0) + 1;
    recorded[session.id] = (recorded[session.id] || 0) + session.ms;
  }
  const xp = points(data);
  const streak = streakDays(activity, today, data.rest);
  const pace = getPace(data, today);
  const pinned = Object.entries(data.weeks)
    .filter(([k]) => k > now)
    .flatMap(([k, list]) =>
      list
        .filter((t) => t.earlyOn && (!t.done || t.done === today))
        .map((t) => ({ ...t, sourceWeek: k })),
    );
  const next = nextAction(data, today, pinned);
  function completeFocus() {
    const timer = data.timer;
    if (!timer?.finished) return;
    update(
      "task",
      (list) =>
        list.map((t) =>
          t.id === timer.id && !t.done ? { ...t, done: today } : t,
        ),
      0,
      timer.week,
    );
    announce("Task complete. Progress saved.");
    if (page === 0) reveal(".nextStep");
  }

  function review() {
    setEditor({ kind: "export" });
  }
  function follow() {
    setPanel(null);
    switch (next.action) {
      case "intro":
      case "stage":
      case "weekly":
      case "assess":
      case "final":
      case "schedule":
        return open(next.action);
      case "resume":
        return set({ ...data, flow: { ...data.flow, status: "active" } });
      case "summary":
        return go(8);

      case "focus":
        return jumpToFocus();
      case "finish":
        return completeFocus();
      case "review":
        return review();
      case "month":
        return openMonth(current);
      case "preview":
        selectDate(next.day);
        setFilter("All");
        return reveal(".journal");
      case "pick":
        selectDate(null);
        setFilter("All");
        return taskDetails(next.task, next.when);
      default:
        selectDate(null);
        reveal(next.action === "missed" ? ".missed" : ".pace");
    }
  }
  function viewWeek(i) {
    const [year, m] = startMonth.split("-").map(Number);
    const first = key(new Date(year, m - 1 + i, 1, 12));
    const dates = Array.from({ length: 7 }, (_, j) => shift(first, j));
    const target = dates.find((d) =>
      (data.weeks[monday(d)] ?? week(monday(d), data.flow)).some(
        (t) => t.day === weekday(d),
      ),
    );
    selectDate(
      i === current && today >= first && today <= endDate
        ? null
        : target || first,
    );
    setFilter("All");
    openMonth(-1);
  }
  function openSkill(id) {
    selectSkill(id);
    go(6);
  }
  function home() {
    selectDate(null);
    setFilter("All");
    go(0);
  }
  function learning() {
    return <Learning {...{ today, data, set, openSkill, announce, home }} />;
  }
  function update(kind, fn, i = selected, when = w) {
    if (kind === "task") {
      const changed = fn(
        data.weeks[when] || (when < now ? [] : week(when, data.flow)),
      );
      let result = { ...data, weeks: { ...data.weeks, [when]: changed } };
      const active = data.timer;
      if (active?.week === when) {
        const before = (data.weeks[when] || week(when, data.flow)).find(
          (t) => t.id === active.id,
        );
        const after = changed.find((t) => t.id === active.id);
        if (!after) {
          result = { ...saveSession(result, Date.now()), timer: null };
        } else if (after.done && !before?.done) {
          result = { ...saveSession(result, Date.now()), timer: null };
        } else if (!inProgress(active) && before?.time !== after.time) {
          result.timer = prepare(after, when);
        } else result.timer = { ...active, title: after.title };
      }
      set(result);
    } else if (kind === "project")
      set({ ...data, projects: fn(data.projects) });
    else if (kind === "note") set({ ...data, notes: fn(data.notes) });
    else
      set({ ...data, goals: data.goals.map((a, j) => (j === i ? fn(a) : a)) });
  }
  function edit(kind, t = {}, i = selected, when = w) {
    setEditor({
      kind,
      i,
      when,
      item: {
        title: "",
        ...(kind === "task"
          ? {
              day: when === now ? weekday(today) : 0,
              time: 30,
              cat: "Personal",
            }
          : {}),
        ...t,
      },
    });
  }
  function row(t, i, task = false, when = w, missed = null) {
    let kind = task ? "task" : "goal";
    return (
      <div
        className={
          "row " +
          (t.done ? "done " : "") +
          (task && data.timer?.id === t.id ? "picked" : "")
        }
        key={t.id}
      >
        <button
          role="checkbox"
          aria-checked={!!t.done}
          aria-label={t.title}
          className="check"
          onClick={() => {
            update(
              kind,
              (a) =>
                a.map((b) =>
                  b.id === t.id ? { ...b, done: t.done ? "" : today } : b,
                ),
              i,
              when,
            );
            if (task && !t.done && !t.bonus && when === now && pace.left === 1)
              requestAnimationFrame(() =>
                document
                  .querySelector(".pace")
                  ?.scrollIntoView({ block: "nearest" }),
              );
            if (!t.done)
              announce(
                task
                  ? "Task completed · +" + reward(t) + " XP"
                  : "Milestone reached · +50 XP",
              );
          }}
        >
          {t.done && <Check size={15} />}
        </button>
        <div className="grow">
          <button
            className="name"
            onClick={() => (task ? taskDetails(t, when) : edit(kind, t, i))}
          >
            {t.title}
          </button>
          {task && (
            <small>
              {missed ? (
                <b className="lateDate">
                  {missed === shift(today, -1)
                    ? "Yesterday"
                    : fmt(missed, {
                        day: "numeric",
                        month: "short",
                        ...(missed.slice(0, 4) !== today.slice(0, 4)
                          ? { year: "numeric" }
                          : {}),
                      })}
                </b>
              ) : (
                days[t.day]
              )}{" "}
              <span>·</span> <Clock size={13} /> {minutes(t.time)}
              {t.bonus && <b className="bonusLabel">Bonus · +{reward(t)} XP</b>}
              {t.earlyOn && <b> · {short(shift(when, t.day))}</b>}
              {t.carriedFrom && <> · From {short(t.carriedFrom)}</>}
              {recorded[t.id] > 0 && <> · {spent(recorded[t.id])} focused</>}
            </small>
          )}
          {t.bonus && (
            <details className="bonusInfo">
              <summary>Challenge details</summary>
              <Criteria code={t.bonus} />
            </details>
          )}
        </div>
        {missed ? (
          <button
            className="carry"
            onClick={() => {
              set((d) => moveToday(d, when, t.id, today));
              selectDate(null);
              setFilter("All");
              announce("Moved to today");
            }}
          >
            Move to today
          </button>
        ) : (
          task && (
            <span className={"tag c" + categories.indexOf(t.cat)}>{t.cat}</span>
          )
        )}
        {task && (
          <button
            className="icon pick"
            title={"Focus on " + t.title}
            aria-label={"Focus on " + t.title}
            aria-pressed={data.timer?.id === t.id}
            onClick={() => pick(t, when)}
          >
            <Timer />
          </button>
        )}
        <Icon label={"Edit " + t.title} onClick={() => edit(kind, t, i, when)}>
          <Ellipsis size={19} />
        </Icon>
      </div>
    );
  }
  function openMonth(i) {
    setSelected(i);
    go(2);
  }
  function daily() {
    return (
      <DailyChecklist
        {...{
          tasks,
          day,
          today,
          data,
          edit,
          w,
          selectDate,
          chosen,
          row,
          pinned,
          pace,
          learning,
          showAll,
          expand,
        }}
      />
    );
  }
  function weekly() {
    return (
      <WeeklyPlan
        {...{ tasks, filter, w, now, edit, day, selectWeek, setFilter, row }}
      />
    );
  }
  function goals(i, compact = false) {
    return (
      <>
        <div className="flex">
          <h2 className="grow">
            {i === months.length ? "Long-term goals" : months[i][1]}
          </h2>
          <button className="outline" onClick={() => edit("goal", {}, i)}>
            <Plus />
            Add goal
          </button>
        </div>
        <p>
          {count(data.goals[i])} of {data.goals[i].length} milestones completed
        </p>
        <Bar items={data.goals[i]} />
        {data.goals[i].map((t) => row(t, i))}
        {!compact && i < months.length && (
          <div className="routeLinks">
            <button className="outline" onClick={() => open("assess", { i })}>
              Review stage
            </button>
            <button className="link" onClick={() => open("stage", { i })}>
              Stage details
            </button>
            <button className="link" onClick={() => openSkill("m" + i)}>
              <NotebookPen />
              Skill journal
            </button>
          </div>
        )}
      </>
    );
  }
  const phase = months[current][0];
  const ctx = {
    data,
    set,
    profile,
    today,
    now,
    current,
    next,
    follow,
    open,
    go,
    daily,
    weekly,
    learning,
    focusPanel,
    pace,
    chosen,
    streak,
    xp,
    home,
    activity,
    setEditor,
    review,
    goals,
    update,
    pick,
    openSkill,
    announce,
    panel,
    cloud,
  };
  const showPanel = panel;
  const pageContent =
    (closed(data) && ![3, 6, 7].includes(page)) || page === 8 ? (
      <Progress {...ctx} />
    ) : page === 0 ? (
      showPanel ? (
        <Panel key={showPanel.kind + showPanel.i} {...ctx} panel={showPanel} />
      ) : (
        <Today {...ctx} />
      )
    ) : (
      <>
        <h1>{tabs[page]}</h1>
        <div className="routeLinks">
          {[1, 2, 4, 5].includes(page) && (
            <>
              <button className="outline" onClick={() => go(1)}>
                All stages
              </button>
              <button
                className="outline"
                onClick={() => openMonth(months.length)}
              >
                Destination
              </button>
              <button className="outline" onClick={() => go(5)}>
                Projects
              </button>
              <button className="outline" onClick={() => go(4)}>
                Resources
              </button>
              <button className="primary" onClick={() => open("stage")}>
                Active stage
              </button>
            </>
          )}
          {[6, 7].includes(page) && (
            <>
              <button className="outline" onClick={() => go(7)}>
                Skill tree
              </button>
              <button className="outline" onClick={() => go(6)}>
                Skill journal
              </button>
              <button className="primary" onClick={() => open("assess")}>
                Review current skill
              </button>
            </>
          )}
          {page === 3 && (
            <button className="link" onClick={() => go(8)}>
              ← Progress
            </button>
          )}
        </div>
        {page === 7 && (
          <Tip {...ctx} id="skills">
            Select a skill to see prerequisites and record mastery. You can
            continue a stage while keeping a skill marked for review.
          </Tip>
        )}
        {page === 7 && (
          <SkillTree
            {...{
              data,
              set,
              id: skillId || pace.id,
              select: selectSkill,
              openSkill,
              announce,
            }}
          />
        )}
        {page === 6 && (
          <Skills
            {...{
              data,
              set,
              today,
              id: skillId || pace.id,
              select: selectSkill,
              viewTree: (id) => {
                selectSkill(id);
                go(7);
              },
              announce,
            }}
          />
        )}
        {page === 1 && (
          <Roadmap {...{ data, phase, current, goals, viewWeek }} />
        )}
        {page === 2 && (
          <Goals
            {...{
              selected,
              setSelected,
              current,
              pace,
              daily,
              learning,
              weekly,
              focusPanel,
              goals,
            }}
          />
        )}
        {page === 3 && <Advice {...{ data, edit, now }} />}
        {page === 4 && <Resources {...{ edit, now }} />}
        {page === 5 && <Projects {...{ data, edit, now, goals }} />}
      </>
    );
  return (
    <div className="app-shell">
      <Header
        page={page}
        go={go}
        openDialog={setEditor}
        profile={profile}
        media={media}
      />
      <main>
        {error && <p role="alert">{error}</p>}
        <RouteViewContext.Provider value={pageContent}>
          <Outlet />
        </RouteViewContext.Provider>
      </main>
      {(page !== 0 || panel) &&
        !planView &&
        data.timer &&
        (inProgress(data.timer) || data.timer.finished) && (
          <button className="focusReturn" onClick={jumpToFocus}>
            <Timer />
            {data.timer.finished
              ? "Session saved"
              : data.timer.until
                ? "Focus running"
                : "Focus paused"}
          </button>
        )}
      {editor && (
        <Modal
          {...{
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
          }}
        />
      )}
      {alert && (
        <div role="status" className="toast">
          {alert}
        </div>
      )}
    </div>
  );
}
