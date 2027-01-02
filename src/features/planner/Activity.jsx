import React from "react";
import { Flame } from "lucide-react";
import { shift } from "../../lib/state.js";
import { days, short } from "../../lib/format.js";
export default function Activity({ now, today, activity, streak, openDialog }) {
  let cols = Array.from({ length: 16 }, (_, i) => shift(now, 7 * (i - 15)));
  return (
    <section>
      <div className="flex">
        <h2 className="grow">Activity</h2>
        <span className="streak">
          <Flame size={16} />
          {streak} day streak
        </span>
      </div>
      <div className="heat">
        <div className="labels">
          <b />
          {["Mon", "", "Wed", "", "Fri", "", ""].map((d, i) => (
            <b key={i}>{d}</b>
          ))}
        </div>
        {cols.map((d, i) => (
          <div key={d}>
            <b>
              {i < 15 && (!i || d.slice(5, 7) !== cols[i - 1].slice(5, 7))
                ? short(d).split(" ")[0]
                : ""}
            </b>
            {days.map((_, j) => {
              let x = shift(d, j),
                n = activity[x] || 0;
              return (
                <button
                  key={j}
                  title={short(x) + " · " + n + " activities"}
                  aria-label={x + " · " + n + " activities"}
                  className={
                    "sq level" + Math.min(n, 4) + (x === today ? " today" : "")
                  }
                  disabled={x > today}
                  onClick={() => openDialog({ kind: "history", x })}
                />
              );
            })}
          </div>
        ))}
      </div>
      <div className="flex legend">
        <small>
          {cols.reduce(
            (s, d) => s + days.filter((_, j) => activity[shift(d, j)]).length,
            0,
          )}{" "}
          active days
        </small>
        <small>
          Less{" "}
          {[0, 1, 2, 3, 4].map((n) => (
            <i key={n} className={"sq level" + n} />
          ))}{" "}
          More
        </small>
      </div>
    </section>
  );
}
