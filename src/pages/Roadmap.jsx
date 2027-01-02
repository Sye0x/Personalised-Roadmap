import React from "react";
import Bar from "../components/ProgressBar.jsx";
import { month } from "../lib/format.js";
import {
  months,
  phases,
  phaseLinks,
  links,
  resourceHref,
} from "../data/plan.js";
import { pct, count } from "../lib/state.js";
export default function Roadmap({ data, phase, current, goals, viewWeek }) {
  return phases.map((p, j) => {
    let ids = months.map((m, i) => (m[0] === j ? i : -1)).filter((i) => i >= 0),
      items = ids.flatMap((i) => data.goals[i]);
    return (
      <section key={p}>
        <small>
          Phase {j + 1} {j === phase ? "· Current" : ""}
        </small>
        <div className="flex">
          <h2 className="grow">{p}</h2>
          <strong>{pct(items)}%</strong>
        </div>
        <Bar items={items} />
        <div className="reading">
          <strong>Study resources</strong>
          {!phaseLinks[j].length && (
            <small>No resources provided for this phase.</small>
          )}
          {phaseLinks[j].map((k) => (
            <a
              key={k}
              href={resourceHref(links[k][1])}
              target="_blank"
              rel="noreferrer"
            >
              {links[k][0]}
            </a>
          ))}
        </div>
        {ids.map((i) => (
          <details key={i} open={i === current}>
            <summary>
              {month(i)} · {months[i][1]} ({count(data.goals[i])}/
              {data.goals[i].length})
            </summary>
            {goals(i)}
            <div className="monthActions">
              <button className="outline" onClick={() => viewWeek(i)}>
                View weekly plan
              </button>
            </div>
          </details>
        ))}
      </section>
    );
  });
}
