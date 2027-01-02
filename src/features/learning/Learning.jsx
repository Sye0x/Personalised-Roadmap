import React, { useState } from "react";
import {
  BookOpen,
  ChevronRight,
  ChevronLeft,
  Compass,
  Mountain,
  Coffee,
  NotebookPen,
  Plus,
  LockKeyhole,
} from "lucide-react";
import { months, links, resourceHref } from "../../data/plan.js";
import { shift, date } from "../../lib/state.js";
import { feelings, challenge } from "./challenges.js";
import { score, getPace, setRecovery, pinEarly, addBonus } from "./pace.js";
import Mastery from "../skills/Mastery.jsx";
const pretty = (d) =>
  date(d).toLocaleDateString("en-US", { month: "short", day: "numeric" });
function Resource({ n }) {
  if (!links[n]) return null;
  return (
    <a
      className="readLink"
      href={resourceHref(links[n][1])}
      target="_blank"
      rel="noreferrer"
    >
      <BookOpen size={15} />
      {links[n][0]}
    </a>
  );
}
export function Criteria({ code }) {
  const c = challenge(code);
  if (!c) return null;
  return (
    <div className="criteria">
      <small>
        {c[1]} min · +{c[2]} XP · {c[6]}
      </small>
      <h3>{c[0]}</h3>
      <p>
        <strong>Before you start</strong> · {c[4]}
      </p>
      <p>
        <strong>Done when</strong> · {c[5]}
      </p>
      <Resource n={c[3]} />
    </div>
  );
}
export function Learning({ data, today, set, openSkill, announce, home }) {
  const [mode, choose] = useState("Deepen"),
    [position, seek] = useState(0);
  const p = getPace(data, today),
    n = p.choices.length,
    code = n ? p.choices[position % n] : null;
  const tab = (label, Icon) => (
    <button
      className={mode === label ? "on" : ""}
      aria-pressed={mode === label}
      onClick={() => choose(label)}
    >
      <Icon />
      {label}
    </button>
  );
  const journal = (
    <button className="link" onClick={() => openSkill(p.id)}>
      <NotebookPen />
      Skills journal
    </button>
  );
  if (!p.ready)
    return (
      <section className="pace compact">
        <div className="flex">
          <h2 className="grow">Weekly mastery</h2>
          {journal}
        </div>
        <p>
          {p.s.name} · {score(p.s.mask)}/5 checks
        </p>
        <small>
          <LockKeyhole size={15} />
          {p.left
            ? "Finish " +
              p.left +
              " more " +
              (p.left === 1 ? "task" : "tasks") +
              " to unlock Advance, Deepen and Recover."
            : "Plan a task this week to unlock more practice."}
        </small>
      </section>
    );
  if (p.resting)
    return (
      <section className="pace">
        <div className="flex">
          <h2 className="grow">Recovery week</h2>
          <Coffee />
        </div>
        <p>
          Your streak is protected through {pretty(shift(p.w, 6))}. Your next
          week starts {pretty(shift(p.w, 7))}.
        </p>
        <button
          className="outline"
          onClick={() => set((d) => setRecovery(d, today, false))}
        >
          Resume learning
        </button>
      </section>
    );
  return (
    <section className="pace weekly">
      <div className="flex">
        <h2 className="grow">
          {today < shift(p.w, 6) ? "Ahead of schedule" : "Week complete"}
        </h2>
        <Compass />
      </div>
      <p>You finished this week’s core work. Choose what feels right next.</p>
      <div className="filters flex paths">
        {tab("Advance", Mountain)}
        {tab("Deepen", BookOpen)}
        {tab("Recover", Coffee)}
      </div>
      {mode === "Deepen" && (
        <>
          {n ? (
            <>
              <div className="flex challengeNav">
                <strong className="grow">{p.s.name}</strong>
                <button
                  className="icon"
                  aria-label="Previous challenge"
                  onClick={() => seek((position + n - 1) % n)}
                >
                  <ChevronLeft />
                </button>
                <small>
                  {(position % n) + 1} of {n}
                </small>
                <button
                  className="icon"
                  aria-label="Next challenge"
                  onClick={() => seek((position + 1) % n)}
                >
                  <ChevronRight />
                </button>
              </div>
              <Criteria code={code} />
              <button
                className="primary full"
                onClick={() => {
                  set((d) => addBonus(d, today, code));
                  home();
                  seek(0);
                  announce("Bonus added to today");
                }}
              >
                <Plus />
                Add challenge to today
              </button>
            </>
          ) : (
            <p>
              All challenges for this topic are on your plan. Review your skills
              or open Advance.
            </p>
          )}
        </>
      )}
      {mode === "Advance" && (
        <>
          <Mastery {...{ data, set, id: p.id }} />
          {p.available.length ? (
            <>
              <h3>
                Week of {pretty(p.target)} · {months[p.next][1]}
              </h3>
              <p>
                {p.complete
                  ? "Pin a task to today. It stays linked to its original week."
                  : "Confirm all five checks above to pin a future task. You can preview the materials now."}
              </p>
              <div className="studyLinks">
                {p.resources.map((k) => (
                  <Resource key={k} n={k} />
                ))}
              </div>
              {p.available.map((t) => (
                <div className="future flex" key={t.id}>
                  <div className="grow">
                    {t.title}
                    <small>
                      {pretty(shift(p.target, t.day))} · {t.time} min
                    </small>
                  </div>
                  <button
                    className="outline"
                    disabled={!p.complete}
                    onClick={() => {
                      set((d) => pinEarly(d, today, t.id, !!t.earlyOn));
                      home();
                      announce(
                        t.earlyOn ? "Removed early start" : "Pinned to today",
                      );
                    }}
                  >
                    {t.earlyOn ? "Unpin" : "Start early"}
                  </button>
                </div>
              ))}
            </>
          ) : (
            <p>
              You’ve reached the end of the calendar. Review your long-term
              goals.
            </p>
          )}
        </>
      )}
      {mode === "Recover" && (
        <>
          <h3>Take the rest of the week off</h3>
          <p>
            Protect your streak through {pretty(shift(p.w, 6))}. No XP is added
            for rest days. Existing tasks and milestones stay in place.
          </p>
          <button
            className="primary full"
            onClick={() => set((d) => setRecovery(d, today, true))}
          >
            Rest until Monday
          </button>
        </>
      )}
      <div className="paceFooter flex">
        <small className="grow">
          {score(p.s.mask)}/5 checks ·{" "}
          {p.s.rating ? feelings[p.s.rating - 1] : "Confidence unrated"}
        </small>
        {journal}
      </div>
    </section>
  );
}
