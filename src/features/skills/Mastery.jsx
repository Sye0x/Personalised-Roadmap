import React from "react";
import { checks } from "../learning/challenges.js";
import { score, skill, patchSkill } from "../learning/pace.js";
export default function Mastery({ id, data, set }) {
  const s = skill(data, id);
  return (
    <div className="selfChecks">
      <div className="flex">
        <strong className="grow">{s.name}</strong>
        <small>{score(s.mask)}/5 checks</small>
      </div>
      <div className="checkMeter">
        {checks.map((text, j) => (
          <i key={j} className={s.mask & (1 << j) ? "filled" : ""} />
        ))}
      </div>
      {checks.map((text, j) => (
        <label key={text}>
          <input
            type="checkbox"
            checked={!!(s.mask & (1 << j))}
            onChange={() =>
              set((d) =>
                patchSkill(d, id, { mask: skill(d, id).mask ^ (1 << j) }),
              )
            }
          />
          {text}
        </label>
      ))}
    </div>
  );
}
