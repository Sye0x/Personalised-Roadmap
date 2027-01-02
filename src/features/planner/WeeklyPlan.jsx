import React from "react";
import Icon from "../../components/IconButton.jsx";
import { Plus, ChevronLeft, ChevronRight } from "lucide-react";
import { short } from "../../lib/format.js";
import { shift, count } from "../../lib/state.js";
import { weekday } from "./daily.js";
export default function WeeklyPlan({
  tasks,
  filter,
  w,
  now,
  edit,
  day,
  selectWeek,
  setFilter,
  row,
}) {
  let shown = tasks
    .filter((t) => filter === "All" || (filter === "Done" ? t.done : !t.done))
    .sort((a, b) => a.day - b.day);
  return (
    <section className="weekly weekGuide">
      <div className="flex">
        <h2 className="grow">{w === now ? "This week" : "Weekly plan"}</h2>
        <button
          className="primary"
          onClick={() => edit("task", { day: weekday(day) })}
        >
          <Plus />
          Add task
        </button>
      </div>
      <div className="flex dates">
        <Icon label="Previous week" onClick={() => selectWeek(shift(w, -7))}>
          <ChevronLeft />
        </Icon>
        {short(w)} – {short(shift(w, 6))}, {shift(w, 6).slice(0, 4)}
        <Icon label="Next week" onClick={() => selectWeek(shift(w, 7))}>
          <ChevronRight />
        </Icon>
        {w !== now && (
          <button className="link" onClick={() => selectWeek(now)}>
            Today
          </button>
        )}
      </div>
      <div className="flex filters">
        {["All", "To do", "Done"].map((f) => (
          <button
            key={f}
            className={f === filter ? "on" : ""}
            onClick={() => setFilter(f)}
          >
            {f}
          </button>
        ))}
        <small>
          {count(tasks)} of {tasks.length} done
        </small>
      </div>
      {shown.map((t) => row(t, 0, true))}
      {!shown.length && (
        <p>
          {filter === "Done"
            ? "Your completed tasks will appear here."
            : filter === "To do"
              ? "All caught up."
              : "Add a task to plan your week."}
        </p>
      )}
    </section>
  );
}
