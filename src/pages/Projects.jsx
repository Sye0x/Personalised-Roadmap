import React from "react";
import { month } from "../lib/format.js";
import Bar from "../components/ProgressBar.jsx";
import { buildTree } from "../features/skills/tree.js";
import { months, projectStages } from "../data/plan.js";
import { count } from "../lib/state.js";
import { Pencil } from "lucide-react";
export default function Projects({ data, edit, now, goals }) {
  if (!data.projects.length)
    return (
      <section>
        <p>No projects were included in this roadmap.</p>
      </section>
    );
  return data.projects.map((t, j) => {
    let ids = projectStages(t),
      items = ids.flatMap((i) => data.goals[i]);
    return (
      <section key={t.id}>
        <div className="flex">
          <h2 className="grow">{t.title}</h2>
          <button className="outline" onClick={() => edit("project", t)}>
            <Pencil />
            Edit project
          </button>
        </div>
        <p>{t.body}</p>
        {t.repository && /^https?:\/\//i.test(t.repository) && (
          <a href={t.repository} target="_blank" rel="noreferrer">
            Open repository or demo ↗
          </a>
        )}
        <p>
          Skills ·{" "}
          {ids
            .map(
              (i) =>
                months[i][1] + " (" + buildTree(data).get("m" + i).state + ")",
            )
            .join(" · ")}
        </p>
        <small>
          {count(items)} of {items.length} linked milestones complete
        </small>
        <Bar items={items} />
        {ids.map((i) => (
          <details key={i}>
            <summary>
              {month(i)} · {months[i][1]}
            </summary>
            {goals(i)}
          </details>
        ))}
        <button
          className="outline full"
          onClick={() =>
            edit(
              "task",
              {
                title:
                  t.title +
                  " · " +
                  (items.find((x) => !x.done)?.title || "Review project"),
                stage:
                  ids.find((i) => data.goals[i].some((g) => !g.done)) ?? ids[0],
                objective: t.body,
                criteria:
                  items.find((x) => !x.done)?.title ||
                  "Verify the project deliverables",
                goalId: items.find((x) => !x.done)?.id,
                cat: "Project",
                time: 90,
              },
              0,
              now,
            )
          }
        >
          + Add to this week
        </button>
      </section>
    );
  });
}
