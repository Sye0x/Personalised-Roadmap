import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import React, { useState } from "react";
import { Network, Plus, Trash2 } from "lucide-react";
import { months } from "../../data/plan.js";
import { checks, feelings } from "../learning/challenges.js";
import {
  score,
  skill,
  patchSkill,
  saveEntry,
  getPace,
} from "../learning/pace.js";
import Mastery from "./Mastery.jsx";
export default function SkillJournal({
  data,
  set,
  today,
  id,
  select,
  announce,
  viewTree,
}) {
  const [adding, add] = useState(false);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(
      z.object({
        skill: z.string().trim().min(1, "Enter a skill name.").max(80),
      }),
    ),
    defaultValues: { skill: "" },
  });
  const custom = Object.keys(data.skills || {}).filter((k) =>
    k.startsWith("custom-"),
  );
  const ids = [...months.map((_, i) => "m" + i), ...custom];
  const active = ids.includes(id) ? id : getPace(data, today).id;
  const s = skill(data, active);
  const patch = (changes) => set((d) => patchSkill(d, active, changes));
  function newSkill({ skill: name }) {
    if (!name) return;
    const found = ids.find(
      (k) => skill(data, k).name.toLowerCase() === name.toLowerCase(),
    );
    const key = found || "custom-" + crypto.randomUUID();
    if (!found) set((d) => patchSkill(d, key, { name }));
    select(key);
    reset();
    add(false);
  }
  return (
    <div className="skills">
      <section className="skillNav">
        <div className="flex mb-2">
          <h2 className="grow">My skills</h2>
          <button className="outline" onClick={() => add(!adding)}>
            {adding ? (
              "Cancel"
            ) : (
              <>
                <Plus />
                Add skill
              </>
            )}
          </button>
        </div>
        {adding && (
          <form
            className="newSkill flex mb-4"
            noValidate
            onSubmit={handleSubmit(newSkill)}
          >
            <input
              {...register("skill")}
              required
              maxLength={80}
              placeholder="e.g. SQL joins"
              aria-label="New skill name"
              autoFocus
            />
            <button className="primary">Add</button>
            {errors.skill && <p role="alert">{errors.skill.message}</p>}
          </form>
        )}
        <select
          className="mobileSkills"
          aria-label="Select skill"
          value={active}
          onChange={(e) => select(e.target.value)}
        >
          {[...custom, ...ids.slice(0, months.length)].map((k) => (
            <option key={k} value={k}>
              {skill(data, k).name}
            </option>
          ))}
        </select>
        <div className="skillList">
          {[...custom, ...ids.slice(0, months.length)].map((k) => {
            const item = skill(data, k);
            return (
              <button
                key={k}
                aria-pressed={active === k}
                onClick={() => select(k)}
              >
                <span>{item.name}</span>
                <small>{score(item.mask)}/5</small>
              </button>
            );
          })}
        </div>
      </section>
      <div className="journalBody">
        <section>
          <div className="flex">
            <h2 className="grow">Mastery self-check</h2>
            <button className="link" onClick={() => viewTree(active)}>
              <Network />
              View in tree
            </button>
          </div>
          <Mastery {...{ data, set, id: active }} />
          <h3>How confident do you feel?</h3>
          <div className="confidence">
            {feelings.map((label, j) => (
              <button
                key={label}
                aria-pressed={s.rating === j + 1}
                onClick={() =>
                  patch({ rating: s.rating === j + 1 ? 0 : j + 1 })
                }
              >
                <b>{j + 1}</b>
                <span>{label}</span>
              </button>
            ))}
          </div>
          <label>
            Reflection
            <textarea
              rows={4}
              maxLength={3000}
              placeholder="What could you do alone? Where did you feel stuck? What would you try next?"
              value={s.draft}
              onChange={(e) => patch({ draft: e.target.value })}
            />
          </label>
          <div className="flex">
            <small className="grow">
              Checks, confidence and drafts save locally. Save a reflection to
              add it to your history.
            </small>
            <button
              className="primary"
              disabled={!s.rating && !s.mask && !s.draft.trim()}
              onClick={() => {
                set((d) => saveEntry(d, active, today));
                announce("Reflection saved");
              }}
            >
              Save reflection
            </button>
          </div>
        </section>
        <section>
          <h2>Reflection history</h2>
          <p>
            Use Export and select “Include skill reflections” to share your
            comments.
          </p>
          {!s.history.length && (
            <small>No saved reflections for this skill yet.</small>
          )}
          {s.history.map((h, i) => (
            <article key={i}>
              <div className="flex">
                <strong className="grow">{h.date}</strong>
                <small>{score(h.mask)}/5 checks</small>
                <button
                  className="icon"
                  title="Delete reflection"
                  aria-label="Delete reflection"
                  onClick={() => {
                    if (window.confirm("Delete this saved reflection?"))
                      patch({ history: s.history.filter((_, k) => k !== i) });
                  }}
                >
                  <Trash2 />
                </button>
              </div>
              <small>
                {h.rating
                  ? feelings[h.rating - 1] + " · " + h.rating + "/5"
                  : "Confidence unrated"}
              </small>
              {h.text && (
                <p style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>
                  {h.text}
                </p>
              )}
              <details>
                <summary>View saved checks</summary>
                {checks.map((check, j) => (
                  <p key={j}>
                    {h.mask & (1 << j) ? "✓" : "○"} {check}
                  </p>
                ))}
              </details>
            </article>
          ))}
        </section>
      </div>
    </div>
  );
}
