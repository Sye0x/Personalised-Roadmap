import React from "react";
import { month } from "../lib/format.js";
import { months } from "../data/plan.js";
export default function Goals({
  selected,
  setSelected,
  current,
  pace,
  daily,
  learning,
  weekly,
  focusPanel,
  goals,
}) {
  return (
    <>
      <div className="filters flex">
        {["Daily", "Weekly", "Monthly", "Long-term"].map((f, j) => (
          <button
            key={f}
            className={
              (selected === -2
                ? 0
                : selected === -1
                  ? 1
                  : selected === months.length
                    ? 3
                    : 2) === j
                ? "on"
                : ""
            }
            onClick={() => setSelected([-2, -1, current, months.length][j])}
          >
            {f}
          </button>
        ))}
      </div>
      {selected < 0 ? (
        <div className="grid">
          <div className="planner">
            {selected === -2 ? (
              <>
                {daily()}
                {!pace.ready && learning()}
              </>
            ) : (
              <>
                {weekly()}
                {learning()}
              </>
            )}
          </div>
          {focusPanel()}
        </div>
      ) : (
        <section>
          {selected < months.length && (
            <select
              aria-label="Month"
              value={selected}
              onChange={(e) => setSelected(+e.target.value)}
            >
              {months.map((_, i) => (
                <option key={i} value={i}>
                  {month(i)}
                </option>
              ))}
            </select>
          )}
          {goals(selected)}
        </section>
      )}
    </>
  );
}
