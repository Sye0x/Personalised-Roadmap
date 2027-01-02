import React from "react";
import Icon from "../../components/IconButton.jsx";
import {
  Plus,
  ChevronLeft,
  ChevronRight,
  Check,
  CalendarCheck,
  History,
} from "lucide-react";
import Bar from "../../components/ProgressBar.jsx";
import { fmt, days, minutes } from "../../lib/format.js";
import { shift, date, count } from "../../lib/state.js";
import { overdue, weekday } from "./daily.js";
export default function DailyChecklist({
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
}) {
  const list = tasks.filter((t) => t.day === weekday(day));
  const pending = overdue(data, today);
  const title =
    day === today
      ? "Today's checklist"
      : day === shift(today, -1)
        ? "Yesterday’s checklist"
        : day === shift(today, 1)
          ? "Tomorrow’s checklist"
          : "Daily checklist";
  return (
    <>
      <section className="weekly journal" aria-label="Daily checklist">
        <div className="flex">
          <h2 className="grow">{title}</h2>
          <button
            className="primary"
            onClick={() => edit("task", { day: weekday(day) }, 0, w)}
          >
            <Plus />
            Add task
          </button>
        </div>
        <div className="flex dates">
          <Icon label="Previous day" onClick={() => selectDate(shift(day, -1))}>
            <ChevronLeft />
          </Icon>
          {fmt(day, {
            weekday: "short",
            month: "short",
            day: "numeric",
            year: "numeric",
          })}
          <Icon label="Next day" onClick={() => selectDate(shift(day, 1))}>
            <ChevronRight />
          </Icon>
          {chosen && (
            <button className="link" onClick={() => selectDate(null)}>
              Today
            </button>
          )}
        </div>
        <div className="dayStrip">
          {days.map((name, j) => {
            const x = shift(w, j),
              a = tasks.filter((t) => t.day === j),
              complete = a.length > 0 && count(a) === a.length;
            return (
              <button
                key={x}
                aria-label={
                  name + " " + x + ", " + count(a) + " of " + a.length + " done"
                }
                aria-pressed={x === day}
                aria-current={x === today ? "date" : undefined}
                onClick={() => selectDate(x === today ? null : x)}
              >
                <span>{name}</span>
                <b>{date(x).getDate()}</b>
                {complete ? (
                  <Check size={13} />
                ) : (
                  <i
                    className={a.length ? (x < today ? "over" : "pending") : ""}
                  />
                )}
              </button>
            );
          })}
        </div>
        <div className="dailyTotal">
          <strong>
            {count(list)} of {list.length} done
          </strong>
          <small>
            {list.length
              ? minutes(list.reduce((s, t) => s + t.time, 0)) + " planned"
              : "No tasks planned"}
          </small>
        </div>
        <Bar items={list} />
        {list.map((t) => row(t, 0, true))}
        {day === today && pinned.length > 0 && (
          <div className="earlyList">
            <h3>Early starts</h3>
            <small>Counted in their original week</small>
            {pinned.map((t) => row(t, 0, true, t.sourceWeek))}
          </div>
        )}
        {list.length === 0 && <p>Use Add task to plan this day.</p>}
        {list.length > 0 && list.every((t) => t.done) && (
          <div className="allDone">
            <CalendarCheck size={17} />
            Daily checklist complete
          </div>
        )}
      </section>

      {!!pending.length && (
        <section aria-label="Missed tasks" className="weekly missed">
          <div className="flex">
            <h2 className="grow">Missed from earlier</h2>
            <span className="overCount">
              <History size={15} />
              {pending.length} open
            </span>
          </div>
          {pending.length ? (
            (showAll ? pending : pending.slice(0, 3)).map(
              ({ task, week, due }) => row(task, 0, true, week, due),
            )
          ) : (
            <p>You’re caught up on earlier days.</p>
          )}
          {pending.length > 3 && (
            <button className="outline full" onClick={() => expand(!showAll)}>
              {showAll
                ? "Show fewer"
                : "Show all " + pending.length + " missed tasks"}
            </button>
          )}
        </section>
      )}
    </>
  );
}
