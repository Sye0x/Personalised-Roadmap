import React, { useState } from "react";
import {
  ArrowRight,
  Star,
  Flame,
  MountainSnow,
  Flag,
  CalendarDays,
  CheckCircle2,
  Timer,
  ChevronRight,
} from "lucide-react";
import {
  months,
  customPlan,
  projectStages,
  links,
  phaseLinks,
  resourceHref,
  startMonth,
} from "../../data/plan.js";
import { monday, shift, index, count, week } from "../../lib/state.js";
import { overdue, weekday } from "../planner/daily.js";
import { minutes, fmt } from "../../lib/format.js";
import {
  assess,
  remaining,
  finish,
  metrics,
  practice,
  reschedule,
  achieved,
  closed,
} from "./progression.js";
import { buildTree } from "../skills/tree.js";
import { skill, patchSkill, saveEntry } from "../learning/pace.js";
import { saveSession, inProgress } from "../focus/focus.js";
import { reward } from "../learning/challenges.js";
import { downloadText } from "../review/Review.jsx";
import { PROFILE_KEY } from "../onboarding/profile.js";
import Mastery from "../skills/Mastery.jsx";
import Bar from "../../components/ProgressBar.jsx";
import Activity from "../planner/Activity.jsx";
const title = () => customPlan?.title || "Backend engineering";
function reading(i) {
  const list = customPlan
    ? customPlan.months[i].resources.map((r) => [r.title, r.url])
    : phaseLinks[months[i][0]].map((n) => links[n]);
  return list.length ? (
    <div className="routeLinks">
      {list.map(([name, url], j) => (
        <a target="_blank" rel="noreferrer" key={j} href={resourceHref(url)}>
          {name} ↗
        </a>
      ))}
    </div>
  ) : null;
}
export function Tip({ data, set, id, children }) {
  if (data.flow.tips.includes(id)) return null;
  return (
    <div className="coach">
      <span>{children}</span>
      <button
        className="link"
        onClick={() =>
          set((d) => ({
            ...d,
            flow: { ...d.flow, tips: [...d.flow.tips, id] },
          }))
        }
      >
        Got it
      </button>
    </div>
  );
}
export function Today(c) {
  const {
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
  } = c;
  const f = data.flow,
    items = data.goals[current],
    list = data.weeks[now] || [],
    missed = overdue(data, today);
  const [expanded, expand] = useState(false);
  const showPace = (pace.ready && !!f.reviews[now]) || pace.resting;
  return (
    <div className="trail">
      <div className="trailHead">
        <div>
          <span className="eyebrow">
            {fmt(today, { weekday: "long", month: "long", day: "numeric" })}
          </span>
          <h1>Welcome back, {profile.name}.</h1>
        </div>
        <div className="todayRewards">
          <div className="todayRewardsTop">
            <button
              className="level"
              onClick={() => go(8)}
              title="View your progress"
            >
              <Star fill="#ffbe48" aria-hidden="true" /> Level{" "}
              {Math.floor(xp / 100) + 1}
            </button>
            <span className="todayStreak">
              <Flame size={15} aria-hidden="true" /> {streak} day streak
            </span>
          </div>
          <div
            className="bar xp todayXp"
            role="progressbar"
            aria-label="Experience towards next level"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={xp % 100}
            aria-valuetext={`${xp % 100} of 100 XP towards level ${Math.floor(xp / 100) + 2}`}
          >
            <div style={{ width: (xp % 100) + "%" }} />
          </div>
          <div className="todayRewardsBottom">
            <strong>{xp % 100} / 100 XP</strong>
            <span>{xp.toLocaleString()} XP total</span>
          </div>
        </div>
      </div>
      <section className="summit nextStep">
        <div>
          <span className="eyebrow">
            Stage {String(current + 1).padStart(2, "0")} / {months.length}　 ·　{" "}
            {months[current][1]}
          </span>
          <h2>{next.title}</h2>
          <p>{next.hint}</p>
          <button className="primary" onClick={follow}>
            {next.label}
            <ArrowRight />
          </button>
        </div>
      </section>
      {f.status === "paused" ? null : (
        <>
          <Tip {...c} id="daily">
            Start with the highlighted action. Check off work you already did,
            or open a task for its resources and timer.
          </Tip>
          {data.timer && (
            <>
              <Tip {...c} id="timer">
                The timer records practice time. Mark the task done separately
                once you’ve met its objective.
              </Tip>
              {focusPanel()}
            </>
          )}
          <div className="trailColumns">
            <div>
              {missed.length > 0 && (
                <Tip {...c} id="missed">
                  Move a missed task to today below, or use Adjust schedule to
                  spread the backlog across weeks.
                </Tip>
              )}
              {daily()}
              <button
                className="outline full"
                aria-expanded={expanded}
                onClick={() => expand(!expanded)}
              >
                {expanded ? "Hide weekly plan" : "View weekly plan"}{" "}
                <CalendarDays />
              </button>
              {expanded && weekly()}
            </div>
            <div>
              <section>
                <span className="eyebrow">This week</span>
                <h2>
                  {count(list)} of {list.length} tasks
                </h2>
                <Bar items={list} />
                <p>
                  {minutes(list.reduce((s, t) => s + t.time, 0))} planned ·{" "}
                  {f.hours}h budget
                </p>
                <button className="link" onClick={() => open("weekly")}>
                  {f.reviews[now] ? "Edit weekly review" : "Review week"}{" "}
                  <ChevronRight />
                </button>
              </section>
              <section>
                <span className="eyebrow">Current milestone</span>
                <h3>
                  {items.find((g) => !g.done)?.title ||
                    "Ready for a stage review"}
                </h3>
                <Bar items={items} />
                <p>
                  {count(items)} of {items.length} milestones reached
                </p>
                <button className="outline full" onClick={() => open("stage")}>
                  View stage
                </button>
                <div className="routeLinks">
                  <button className="link" onClick={() => open("schedule")}>
                    Adjust schedule
                  </button>
                  <button className="link" onClick={() => go(1)}>
                    Journey
                  </button>
                </div>
              </section>
            </div>
          </div>
          {showPace && learning()}
        </>
      )}
    </div>
  );
}
export function Progress(c) {
  const {
    data,
    set,
    activity,
    now,
    today,
    streak,
    setEditor,
    xp,
    review,
    go,
    open,
    profile,
  } = c;
  const f = data.flow,
    stats = metrics(data, activity),
    done = !!f.completed,
    tree = buildTree(data);
  const projects = data.projects.filter(
    (p) =>
      projectStages(p).length > 0 &&
      projectStages(p).every(
        (i) => data.goals[i].length && data.goals[i].every((t) => t.done),
      ),
  );
  stats["Projects finished"] = projects.length;
  function report() {
    downloadText(
      [
        "# " + title(),
        profile.name + " · " + f.status,
        profile.goal,
        f.started + " – " + (f.completed || today),
        f.reflection,
        ...Object.entries(stats).map(([k, v]) => k + ": " + v),
        "## Stages",
        ...months.flatMap((m, i) => {
          const a = f.assessments[i];
          return [
            "### " + m[1] + " · " + tree.get("m" + i).state,
            a?.note,
            a?.evidence,
            ...data.goals[i].map((t) => (t.done ? "[x] " : "[ ] ") + t.title),
          ];
        }),
        "## Destination",
        ...data.goals.at(-1).map((t) => (t.done ? "[x] " : "[ ] ") + t.title),
        "## Projects",
        ...data.projects.map((t) => t.title + " " + (t.repository || "")),
        "## Reviews",
        ...Object.entries(f.reviews).map(
          ([k, r]) => k + " · " + r.load + " · " + r.rating + "/5 · " + r.note,
        ),
      ].join("\n\n"),
      "Ascent-report.md",
    );
  }
  return (
    <>
      <section className="summit">
        <div>
          <span className="eyebrow">
            {f.started} — {f.completed || today}
          </span>
          <h2>
            {done
              ? "You reached the summit."
              : f.status === "archived"
                ? "Journey archived"
                : title()}
          </h2>
          <p>{f.reflection || profile.goal}</p>
          <button className="primary" onClick={report}>
            Download journey report
          </button>
        </div>
      </section>
      <section>
        <div className="trailHead">
          <h2>
            Level {Math.floor(xp / 100) + 1} · {xp} XP
          </h2>
          <button className="link" onClick={() => go(7)}>
            Review skills
          </button>
        </div>
        <div className="statGrid">
          {Object.entries(stats).map(([k, v]) => (
            <div key={k}>
              <strong>{v}</strong>
              <small>{k}</small>
            </div>
          ))}
        </div>
      </section>
      <Activity {...{ now, today, activity, streak, openDialog: setEditor }} />
      <Tip {...c} id="ai">
        AI review prepares a prompt to copy. You decide whether to include
        private notes and reflections.
      </Tip>
      <section>
        <h2>Learning history</h2>
        {Object.entries(f.assessments).map(([i, a]) => (
          <p key={i}>
            {a.date} · {months[i][1]} · {a.outcome} · {a.rating}/5
            <br />
            {a.note} {a.evidence}
          </p>
        ))}
        {Object.entries(f.reviews)
          .reverse()
          .map(([w, r]) => (
            <p key={w}>
              Week of {w} · {r.load} · {r.rating}/5
              <br />
              {r.note}
            </p>
          ))}
        {!Object.keys(f.reviews).length && (
          <p>Your weekly reflections will appear here.</p>
        )}
        <div className="routeLinks">
          <button className="outline" onClick={review}>
            AI review
          </button>
          <button className="outline" onClick={() => go(3)}>
            Saved advice
          </button>
          <button
            className="outline"
            onClick={() => {
              set((d) => ({ ...d, flow: { ...d.flow, tips: [] } }));
              c.announce("Tips restored");
            }}
          >
            Replay tips
          </button>
        </div>
      </section>
      <section>
        <h2>Manage journey</h2>
        <p>
          {f.status} · Target {f.deadline} · {f.hours} hours per week
        </p>
        <div className="routeLinks">
          {!closed(data) && (
            <>
              <button className="outline" onClick={() => open("schedule")}>
                Adjust schedule
              </button>
              <button
                className="outline"
                onClick={() =>
                  set({
                    ...saveSession(data, Date.now()),
                    timer: null,
                    flow: {
                      ...f,
                      status: f.status === "paused" ? "active" : "paused",
                    },
                  })
                }
              >
                {f.status === "paused" ? "Resume" : "Pause journey"}
              </button>
            </>
          )}
          {f.status !== "archived" ? (
            <button
              className="outline"
              onClick={() => {
                if (
                  confirm(
                    "Archive this journey? Your history will stay on this device.",
                  )
                )
                  set({
                    ...saveSession(data, Date.now()),
                    timer: null,
                    flow: { ...f, status: "archived" },
                  });
              }}
            >
              Archive journey
            </button>
          ) : (
            <button
              className="outline"
              onClick={() =>
                set({
                  ...data,
                  flow: { ...f, status: done ? "completed" : "active" },
                })
              }
            >
              Restore journey
            </button>
          )}
          <button
            className="primary"
            onClick={() => {
              if (c.cloud) {
                c.cloud.leave();
                return;
              }
              localStorage.removeItem(PROFILE_KEY);
              location.hash = "/";
              location.reload();
            }}
          >
            Start or switch journey
          </button>
        </div>
      </section>
    </>
  );
}
export function Panel(c) {
  const {
    panel,
    data,
    set,
    today,
    now,
    current,
    open,
    go,
    home,
    goals,
    update,
    pick,
    openSkill,
    announce,
    learning,
    pace,
    profile,
  } = c;
  const f = data.flow,
    k = panel.kind,
    i = panel.i ?? current,
    id = "m" + i,
    items = data.goals[i],
    s = skill(data, id),
    a = f.assessments[i],
    r = f.reviews[now],
    t = panel.task,
    when = panel.when;
  const [note, write] = useState(
    k === "task" ? t?.note || "" : ((k === "weekly" ? r?.note : a?.note) ?? ""),
  );
  const [proof, evidence] = useState(a?.evidence || "");
  const [rating, rate] = useState((k === "weekly" ? r?.rating : s.rating) || 3);
  const [load, feel] = useState(r?.load || "Comfortable");
  const [deadline, target] = useState(
    f.deadline < today ? shift(today, 28) : f.deadline,
  );
  const [hours, budget] = useState(f.hours);
  const [reflection, reflect] = useState("");
  const tree = buildTree(data),
    node = tree.get(id);
  const list = data.weeks[now] || [];
  const confidence = (
    <>
      <label>
        Confidence · {rating}/5
        <input
          type="range"
          min="1"
          max="5"
          value={rating}
          onChange={(e) => rate(+e.target.value)}
        />
      </label>
    </>
  );
  const notes = (
    <label>
      {k === "task" ? "Notes or blocker" : "Reflection (optional)"}
      <textarea
        maxLength={4000}
        value={note}
        onChange={(e) => write(e.target.value)}
        rows={3}
      />
    </label>
  );
  const back = (
    <button className="link" onClick={home}>
      ← Today
    </button>
  );
  const practiceNow = () => {
    set(
      practice(
        data,
        today,
        i,
        items.find((x) => !x.done)?.title || "Practice " + months[i][1],
      ),
    );
    home();
  };
  const start = () => {
    const seen = [...new Set([...f.seen, i])];
    const flow = { ...f, seen, active: i };
    let d = { ...data, flow };
    if (
      i !== f.active ||
      !list.some((t) => !t.done && (t.stage ?? index(shift(now, t.day))) === i)
    ) {
      const fresh = week(now, flow).filter(
        (t) =>
          shift(now, t.day) >= startMonth + "-01" &&
          t.day >= weekday(today) &&
          !Object.values(d.weeks)
            .flat()
            .some((x) => x.id === t.id),
      );
      d.weeks = { ...data.weeks, [now]: [...list, ...fresh] };
    }
    const first = d.weeks[now].find(
      (t) =>
        !t.done &&
        t.day >= weekday(today) &&
        (t.stage ?? index(shift(now, t.day))) === i,
    );
    if (first) {
      set(d);
      open("task", { task: first, when: now, i });
    } else {
      set(d);
      for (
        let cursor = shift(now, 7);
        cursor <= flow.deadline;
        cursor = shift(cursor, 7)
      ) {
        const first = (d.weeks[cursor] ?? week(cursor, flow)).find(
          (t) =>
            !t.done &&
            shift(cursor, t.day) >= startMonth + "-01" &&
            (t.stage ?? index(shift(cursor, t.day))) === i,
        );
        if (first) {
          open("task", { task: first, when: cursor, i });
          return;
        }
      }
      home();
      announce("Stage started. Add practice or adjust the schedule.");
    }
  };
  if (k === "intro" || k === "stage")
    return (
      <div className="trail">
        {back}
        <section className="summit">
          <div>
            <span className="eyebrow">
              Stage {i + 1} of {months.length} · {title()}
            </span>
            <h2>{months[i][1]}</h2>
            <p>
              {items.find((g) => !g.done)?.title ||
                "Check your understanding before moving on."}
            </p>
            {k === "intro" || i !== f.active ? (
              <button className="primary" onClick={start}>
                {node.open ? "Start stage" : "Continue despite prerequisites"}{" "}
                <ArrowRight />
              </button>
            ) : (
              <button className="primary" onClick={() => open("assess", { i })}>
                Review stage
              </button>
            )}
          </div>
        </section>
        <Tip {...c} id="intro">
          Tasks give you practice. Check a milestone when you can demonstrate
          it, then assess the skill to move on.
        </Tip>
        <section>
          {!node.open && (
            <p>
              Recommended first:{" "}
              {node.parents.map((p) => tree.get(p).name).join(", ")}
            </p>
          )}
          {goals(i, true)}
          <div className="routeLinks">
            <button className="outline" onClick={practiceNow}>
              Add 25 min practice
            </button>
          </div>
        </section>
        <section>
          <h2>Stage resources</h2>
          {reading(i) || (
            <p>Use the milestones above as your practice guide.</p>
          )}
          {data.projects.map(
            (p, j) =>
              projectStages(p).includes(i) && (
                <button className="link" key={p.id} onClick={() => go(5)}>
                  Project · {p.title} ↗
                </button>
              ),
          )}
        </section>
      </div>
    );
  if (k === "task") {
    const goal =
      items.find((g) => g.id === t.goalId) ||
      items.find((g) => g.id === "m" + i + "-" + t.milestone) ||
      items.find((g) => !g.done) ||
      items[0];
    const save = (changes) =>
      update(
        "task",
        (xs) =>
          xs.map((x) =>
            x.id === t.id
              ? { ...x, note, stage: i, goalId: goal?.id, ...changes }
              : x,
          ),
        0,
        when,
      );
    return (
      <div className="trail">
        {back}
        <section>
          <span className="eyebrow">
            {months[i][1]} · {minutes(t.time)} · {t.cat}
          </span>
          <h1>{t.title}</h1>
          {shift(when, t.day) > today && (
            <p>
              Planned for {shift(when, t.day)}. Start early and this task will
              count toward its original week.
            </p>
          )}
          <Tip {...c} id="task">
            You can work with or without a timer. Save a blocker to pick up here
            next time.
          </Tip>
          <h3>Objective</h3>
          <p>{t.objective || goal?.title || t.title}</p>
          <h3>Done when</h3>
          <p>
            {t.criteria ||
              "You can show the result of this task and explain how it supports “" +
                (goal?.title || months[i][1]) +
                "”."}
          </p>
          {reading(i)}
          {!t.done ? notes : t.note && <p>{t.note}</p>}
          {!t.done && (
            <div className="routeLinks">
              <button
                className="primary"
                onClick={() =>
                  pick(t, when, { note, stage: i, goalId: goal?.id })
                }
              >
                <Timer />
                Open focus timer
              </button>
              <button
                className="outline"
                onClick={() => {
                  save({ working: true, blocked: false });
                  open("task", {
                    ...panel,
                    task: { ...t, working: true, blocked: false, note },
                  });
                  announce("Progress saved");
                }}
              >
                {t.working ? "Save progress" : "Work without timer"}
              </button>
              <button
                className="outline"
                onClick={() => {
                  save({ working: true, blocked: true });
                  home();
                  announce("Blocker saved");
                }}
              >
                Save blocker
              </button>
              <button
                className="primary"
                onClick={() => {
                  save({ done: today, working: false, blocked: false });
                  open("done", { task: t, i });
                }}
              >
                Complete task <CheckCircle2 />
              </button>
            </div>
          )}
          <div className="routeLinks">
            <button className="link" onClick={() => openSkill(id)}>
              Review skill
            </button>
            <button className="link" onClick={() => go(7)}>
              Check prerequisites
            </button>
          </div>
        </section>
      </div>
    );
  }
  if (k === "done")
    return (
      <section className="trail">
        <span className="eyebrow">+{reward(t)} XP</span>
        <h1>Task complete</h1>
        <p>{t.title}</p>
        <Tip {...c} id="done">
          Practice earns XP. Review the milestone when you can demonstrate the
          result.
        </Tip>
        <div className="routeLinks">
          <button className="primary" onClick={c.follow}>
            {c.next.label}
          </button>
          <button className="outline" onClick={() => open("stage", { i })}>
            Check milestone
          </button>
          <button className="link" onClick={home}>
            Finish for today
          </button>
        </div>
      </section>
    );
  if (k === "weekly") {
    const suggestion =
      load === "Overwhelming"
        ? "Reduce your workload"
        : !pace.ready
          ? "Reschedule open tasks"
          : rating < 4
            ? "Deepen your practice"
            : weekday(today) < 6
              ? "Advance early"
              : "Continue next week";
    return (
      <div className="trail">
        {back}
        <section>
          <span className="eyebrow">Week of {now}</span>
          <h1>Weekly review</h1>
          <p>
            {count(list)} of {list.length} tasks finished ·{" "}
            {Math.round(
              (data.sessions || [])
                .filter((x) => new Date(x.end) >= new Date(now + "T00:00:00"))
                .reduce((n, x) => n + x.ms, 0) / 60000,
            )}{" "}
            minutes focused
          </p>
          <Tip {...c} id="weekly">
            Finish early? Choose extra practice, start next week’s work or take
            a protected break after saving your review.
          </Tip>
          <label>
            How did this week feel?
            <select value={load} onChange={(e) => feel(e.target.value)}>
              {["Too easy", "Comfortable", "Challenging", "Overwhelming"].map(
                (x) => (
                  <option key={x}>{x}</option>
                ),
              )}
            </select>
          </label>
          {confidence}
          {notes}
          <h3>Recommended · {suggestion}</h3>
          <div className="routeLinks">
            <button
              className="primary"
              onClick={() => {
                set({
                  ...data,
                  flow: {
                    ...f,
                    reviews: {
                      ...f.reviews,
                      [now]: { rating, load, note, date: today },
                    },
                  },
                });
                open(
                  load === "Overwhelming" || !pace.ready
                    ? "schedule"
                    : "choices",
                );
              }}
            >
              Save review
            </button>
            <button className="link" onClick={home}>
              Return to tasks
            </button>
          </div>
        </section>
      </div>
    );
  }
  if (k === "choices")
    return (
      <div className="trail">
        {back}
        {learning()}
        <button className="primary" onClick={() => open("stage")}>
          Check stage milestones
        </button>
      </div>
    );
  if (k === "assess") {
    function record() {
      const outcome = s.mask === 31 && node.open ? "Mastered" : "Needs review";
      const d = saveEntry(
        patchSkill(data, id, {
          rating,
          draft: [s.draft, note, proof].filter(Boolean).join("\n"),
        }),
        id,
        today,
      );
      const result = assess(d, i, today, {
        outcome,
        note,
        evidence: proof,
        rating,
      });
      set(result);
      open(remaining(result).length ? "intro" : "final", {
        i: result.flow.active,
      });
    }
    return (
      <div className="trail">
        {back}
        <section>
          <h1>Review stage {i + 1}</h1>
          <Mastery {...{ data, set, id }} />
          {confidence}
          {notes}
          <label>
            Evidence or project link (optional)
            <input
              maxLength={1000}
              value={proof}
              onChange={(e) => evidence(e.target.value)}
            />
          </label>
          {items.some((g) => !g.done) && (
            <p>Confirm your milestones below before completing the stage.</p>
          )}
          <div className="routeLinks">
            <button
              className="primary"
              disabled={items.some((g) => !g.done)}
              onClick={record}
            >
              {s.mask === 31 && node.open
                ? "Complete stage"
                : "Continue · needs review"}
            </button>
            <button className="outline" onClick={practiceNow}>
              Practice again
            </button>
          </div>
        </section>
        <section>{goals(i, true)}</section>
      </div>
    );
  }
  if (k === "schedule")
    return (
      <div className="trail">
        {back}
        <section>
          <h1>Adjust your schedule</h1>
          <p>
            {overdue(data, today).length} missed tasks. Open tasks through this
            week will be spread across your preferred days. Longer tasks stay
            intact and may exceed a week’s budget. The deadline extends if
            needed.
          </p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              set(reschedule(data, today, +hours, deadline));
              home();
              announce("Schedule updated");
            }}
          >
            <label>
              Hours per week
              <input
                required
                type="number"
                min="1"
                max="80"
                value={hours}
                onChange={(e) => budget(e.target.value)}
              />
            </label>
            <label>
              Target date
              <input
                required
                type="date"
                min={today}
                max="2199-12-31"
                value={deadline}
                onChange={(e) => target(e.target.value)}
              />
            </label>
            <div className="routeLinks">
              <button className="primary">Rebuild schedule</button>
              <button type="button" className="outline" onClick={() => go(8)}>
                Manage or archive
              </button>
            </div>
          </form>
        </section>
      </div>
    );
  if (k === "final")
    return (
      <div className="trail">
        {back}
        <section>
          <span className="eyebrow">Final review</span>
          <h1>{profile.goal}</h1>
          <p>
            {months.length - remaining(data).length} of {months.length} stages
            reviewed ·{" "}
            {
              Object.values(data.weeks)
                .flat()
                .filter((t) => !t.done).length
            }{" "}
            optional practice tasks open
          </p>
          {months.map((m, j) => (
            <p key={j}>
              <button className="link" onClick={() => open("stage", { i: j })}>
                {m[1]} · {tree.get("m" + j).state}
              </button>
            </p>
          ))}
          {data.projects.map((p, j) => (
            <p key={p.id}>
              {p.title} ·{" "}
              {projectStages(p).length > 0 &&
              projectStages(p).every((x) => data.goals[x].every((t) => t.done))
                ? "Complete"
                : "In progress"}
            </p>
          ))}
          {goals(months.length)}
          <label>
            What changed since you started?
            <textarea
              value={reflection}
              onChange={(e) => reflect(e.target.value)}
            />
          </label>
          {inProgress(data.timer) && <p>Finish your focus session first.</p>}
          <button
            className="primary"
            disabled={
              !!remaining(data).length ||
              data.goals.flat().some((g) => !g.done) ||
              inProgress(data.timer)
            }
            onClick={() => {
              set(finish(data, today, reflection));
              go(8);
            }}
          >
            Confirm completion <MountainSnow />
          </button>
        </section>
      </div>
    );
  return back;
}
