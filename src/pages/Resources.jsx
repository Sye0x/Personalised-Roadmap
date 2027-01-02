import React from "react";
import Icon from "../components/IconButton.jsx";
import { links, prompts, customPlan, resourceHref } from "../data/plan.js";
import { Plus } from "lucide-react";
export default function Resources({ edit, now }) {
  if (customPlan)
    return (
      <section>
        <h2>Roadmap resources</h2>
        {!links.length && <p>No resources were included in your roadmap.</p>}
        {links.map(([title, url], k) => (
          <div className="row" key={k}>
            <div className="grow">
              <a href={resourceHref(url)} target="_blank" rel="noreferrer">
                {title}
              </a>
              <p>{prompts[k]}</p>
            </div>
            <Icon
              label={"Add " + title}
              onClick={() =>
                edit(
                  "task",
                  { title: title + " · " + prompts[k], cat: "Personal" },
                  0,
                  now,
                )
              }
            >
              <Plus />
            </Icon>
          </div>
        ))}
      </section>
    );
  return [
    "Algorithms & interviews",
    "Backend engineering",
    "Computer science",
    "Build your own systems",
    "Cloud, tools & Go",
  ].map((name, j) => (
    <section key={name}>
      <h2>{name}</h2>
      {links.map(
        ([title, url], k) =>
          k >= [0, 4, 8, 14, 17][j] &&
          k < [4, 8, 14, 17, 24][j] && (
            <div className="row" key={url}>
              <div className="grow">
                <a href={resourceHref(url)} target="_blank" rel="noreferrer">
                  {title}
                </a>
                <p style={{ margin: 0, fontSize: 14 }}>{prompts[k]}</p>
              </div>
              <Icon
                label={"Add " + title + " to this week"}
                onClick={() =>
                  edit(
                    "task",
                    {
                      title: title + " · " + prompts[k],
                      cat: ["DSA", "Backend", "Systems", "Project", "Backend"][
                        j
                      ],
                    },
                    0,
                    now,
                  )
                }
              >
                <Plus />
              </Icon>
            </div>
          ),
      )}
    </section>
  ));
}
