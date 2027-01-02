import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import React, { useEffect, useRef, useState } from "react";
import {
  ChevronRight,
  LockKeyhole,
  NotebookPen,
  Plus,
  Network,
  Milestone,
  CheckCircle2,
  PenLine,
  Waypoints,
  Database,
  Server,
  Braces,
  Globe,
  Terminal,
  Boxes,
  Route,
  GraduationCap,
  BriefcaseBusiness,
  FileText,
  Search,
  Compass,
  MessagesSquare,
  Award,
  Trophy,
  X,
  Circle,
  CircleDot,
} from "lucide-react";
import { buildTree, connected, defaultParents, treeRows } from "./tree.js";
import { score, patchSkill } from "../learning/pace.js";
import { feelings } from "../learning/challenges.js";
import { months } from "../../data/plan.js";

const icons = [
  Braces,
  Server,
  Database,
  Boxes,
  Globe,
  Terminal,
  Server,
  Waypoints,
  Database,
  Boxes,
  MessagesSquare,
  GraduationCap,
  BriefcaseBusiness,
  Search,
  Database,
  Network,
  Route,
  Compass,
  FileText,
  BriefcaseBusiness,
  Globe,
  MessagesSquare,
  Award,
  Trophy,
];
const states = {
  Ready: Circle,
  "Needs review": Circle,
  "In progress": CircleDot,
  Mastered: CheckCircle2,
  Locked: LockKeyhole,
};
const iconFor = (node) => icons[Number(node.id.slice(1))] || Milestone;
const NO_SELECTION = "__no_skill_selected__";

function SkillEditor({ nodes, node, save, close }) {
  const ref = useRef(null);
  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  const [needs, setNeeds] = useState(node?.parents || []);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(
      z.object({
        name: z.string().trim().min(1, "Enter a skill name.").max(80),
      }),
    ),
    defaultValues: { name: node?.name || "" },
  });
  const [query, search] = useState("");
  const [error, report] = useState("");
  const banned = node ? connected(nodes, node.id, "children") : new Set();
  const editable = !node || node.id.startsWith("custom-");
  const all = Array.from(nodes.values());
  const choices = all.filter(
    (n) =>
      !banned.has(n.id) &&
      n.name.toLowerCase().includes(query.trim().toLowerCase()),
  );
  function submit({ name: title }) {
    if (!title) return report("Enter a skill name.");
    if (
      editable &&
      all.some(
        (n) =>
          n.id !== node?.id && n.name.toLowerCase() === title.toLowerCase(),
      )
    )
      return report("That skill is already in the tree.");
    save(node?.id || "custom-" + crypto.randomUUID(), title, needs);
  }
  return (
    <dialog
      ref={ref}
      className="branchEditor"
      aria-label={node ? "Edit skill" : "Add skill"}
      onCancel={close}
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <form
        className="inside"
        noValidate
        onSubmit={
          editable
            ? handleSubmit(submit)
            : (e) => {
                e.preventDefault();
                submit({ name: node.name });
              }
        }
      >
        <div className="flex">
          <h2 className="grow">{node ? "Edit skill" : "Add skill"}</h2>
          <button
            type="button"
            className="icon"
            aria-label="Close"
            onClick={close}
          >
            <X />
          </button>
        </div>
        {editable ? (
          <label>
            Skill name
            <input
              autoFocus
              required
              maxLength={80}
              {...register("name")}
              placeholder="e.g. Redis caching"
            />
          </label>
        ) : (
          <h3>{node.name}</h3>
        )}
        <div className="flex">
          <b className="grow">Prerequisites ({needs.length})</b>
          <button
            type="button"
            className="link"
            disabled={!needs.length}
            onClick={() => setNeeds([])}
          >
            Clear all
          </button>
          {node && (
            <button
              type="button"
              className="link"
              onClick={() => {
                setNeeds(defaultParents(node.id));
                search("");
              }}
            >
              Reset to default
            </button>
          )}
        </div>
        <p>
          Choose every skill needed first. Leave this empty for an independent
          skill.
        </p>
        <input
          type="search"
          aria-label="Filter prerequisites"
          placeholder="Find a prerequisite"
          value={query}
          onChange={(e) => search(e.target.value)}
        />
        <div className="branchChoices">
          {choices.map((n) => (
            <label key={n.id}>
              <input
                type="checkbox"
                checked={needs.includes(n.id)}
                onChange={(e) =>
                  setNeeds(
                    e.target.checked
                      ? [...needs, n.id]
                      : needs.filter((id) => id !== n.id),
                  )
                }
              />
              {n.name}
            </label>
          ))}
          {!choices.length && <p>No matching prerequisites.</p>}
        </div>
        {node && (
          <small>
            Skills that depend on this one are hidden to prevent loops.
          </small>
        )}
        {(errors.name || error) && (
          <p role="alert">{errors.name?.message || error}</p>
        )}
        <div className="flex actions">
          <button type="button" className="outline" onClick={close}>
            Cancel
          </button>
          <button className="primary">
            {node ? "Save changes" : "Add skill"}
          </button>
        </div>
      </form>
    </dialog>
  );
}
const step = 164,
  height = 111,
  margin = 28;
function Board({ nodes, active, select, path, clear }) {
  const activeId = active?.id;
  const rows = treeRows(nodes, path && activeId ? activeId : null);
  const cols = Math.max(...rows.map((r) => r.length));
  const camera = useRef(null),
    chosen = useRef(null);
  const coords = new Map();
  rows.forEach((row, y) =>
    row.forEach((n, i) => {
      const column =
        row.length === 1
          ? (cols - 1) / 2
          : Math.round((i * (cols - 1)) / (row.length - 1));
      coords.set(n.id, { x: (column + 0.5) * 200, y: y * step + margin });
    }),
  );
  const h = step * rows.length + margin * 2 - (step - height),
    w = cols * 200;
  const lines = [];
  for (const [id, pos] of coords) {
    const node = nodes.get(id);
    node.parents.forEach((p, j) => {
      const parent = nodes.get(p),
        from = coords.get(p);
      const x = from.x,
        y = from.y + height,
        tx =
          pos.x +
          Math.min(13, 90 / node.parents.length) *
            (j - (node.parents.length - 1) / 2),
        ty = pos.y;
      const hot = activeId === id || activeId === p;
      const color = hot ? "#bd5524" : parent.mastered ? "#368569" : "#9d998e";
      const gap =
        tx >= x ? Math.ceil(x / 200) * 200 : Math.floor(x / 200) * 200;
      const via =
        (gap === 0 ? 10 : gap === w ? w - 10 : gap) + ((j % 3) - 1) * 3;
      const a = via > x ? 1 : -1,
        b = tx > via ? 1 : -1;
      const d =
        ty - y < step
          ? `M${x},${y} C${x},${y + 35} ${tx},${ty - 35} ${tx},${ty - 5}`
          : `M${x},${y} v10 Q${x},${y + 23} ${x + a * 13},${y + 23}
        H${via - a * 10} Q${via},${y + 23} ${via},${y + 33}
        V${ty - 35} Q${via},${ty - 25} ${via + b * 10},${ty - 25}
        H${tx - b * 10} Q${tx},${ty - 25} ${tx},${ty - 15} V${ty - 5}`;
      lines.push({
        hot,
        edge: (
          <g key={p + "." + id}>
            <path
              d={d}
              stroke={color}
              strokeWidth={hot ? 2.6 : 1.6}
              fill="none"
              strokeDasharray={hot || parent.mastered ? "" : "5 4"}
            />
            <path
              fill={color}
              d={"M" + (tx - 4) + "," + (ty - 7) + "h8l-4,7z"}
            />
          </g>
        ),
      });
    });
  }
  useEffect(() => {
    const box = camera.current,
      card = chosen.current;
    if (!box || !card) return;
    // CSS translates the card by half its width. offsetLeft is its center.
    const left = card.offsetLeft - box.clientWidth / 2;
    const top = card.offsetTop + card.offsetHeight / 2 - box.clientHeight / 2;
    if (
      card.offsetLeft - card.offsetWidth / 2 < box.scrollLeft ||
      card.offsetLeft + card.offsetWidth / 2 > box.scrollLeft + box.clientWidth
    )
      box.scrollLeft = left;
    if (
      card.offsetTop < box.scrollTop ||
      card.offsetTop + card.offsetHeight > box.scrollTop + box.clientHeight
    )
      box.scrollTop = top;
  }, [activeId, path, coords.get(activeId)?.y, coords.get(activeId)?.x]);
  return (
    <div
      className="branchWindow"
      ref={camera}
      aria-label="Skill tree diagram"
      onClick={(e) => {
        if (e.target === e.currentTarget) clear();
      }}
    >
      <div
        className="branchPaper"
        onClick={(e) => {
          if (e.target === e.currentTarget) clear();
        }}
        style={{
          height: h,
          minWidth: cols * 179,
          width: cols === 4 ? "100%" : cols * 202,
        }}
      >
        <svg
          aria-hidden="true"
          viewBox={"0 0 " + w + " " + h}
          preserveAspectRatio="none"
        >
          {lines
            .sort((a, b) => Number(a.hot) - Number(b.hot))
            .map((e) => e.edge)}
        </svg>
        {Array.from(coords, ([id, pos]) => {
          const node = nodes.get(id),
            Icon = iconFor(node),
            Mark = states[node.state],
            current = activeId === id;
          return (
            <button
              key={id}
              ref={current ? chosen : null}
              className="branchNode"
              style={{
                left: (pos.x / w) * 100 + "%",
                width: "calc(" + 100 / cols + "% - 25px)",
                top: pos.y,
                height,
              }}
              aria-pressed={current}
              data-status={node.state}
              title={node.name}
              onClick={() => (current ? clear() : select(id))}
            >
              <span className="nodeLine">
                <Icon />
                <span>
                  <Mark />
                  {node.state}
                </span>
              </span>
              <strong>{node.name}</strong>
              <span
                className="nodeMarks"
                aria-label={score(node.checks) + " of 5 checks"}
              >
                {[0, 1, 2, 3, 4].map((i) => (
                  <i
                    key={i}
                    className={node.checks & (1 << i) ? "marked" : ""}
                  />
                ))}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function SkillTree({ data, set, id, select, openSkill, announce }) {
  const [editor, edit] = useState(null),
    [path, setPath] = useState(false);
  const nodes = buildTree(data),
    list = Array.from(nodes.values()),
    active = id === NO_SELECTION ? null : nodes.get(id) || null;
  const Icon = active ? iconFor(active) : null,
    Status = active ? states[active.state] : null;
  const details = useRef(null);
  function clear() {
    setPath(false);
    select(NO_SELECTION);
  }
  function visit(key) {
    if (!key) {
      clear();
      return;
    }
    select(key);
    if (window.matchMedia("(max-width: 920px)").matches)
      requestAnimationFrame(() =>
        details.current?.scrollIntoView({ block: "nearest" }),
      );
  }
  function save(key, name, requires) {
    const next = patchSkill(data, key, { name, requires });
    if (!buildTree(next)) {
      announce("Those prerequisites would create a loop.");
      return;
    }
    set((previous) => patchSkill(previous, key, { name, requires }));
    edit(null);
    visit(key);
    announce(editor === "add" ? "Skill added" : "Skill updated");
  }
  function relatives(keys, label, empty) {
    return (
      <div className="branchFamily">
        <h3>{label}</h3>
        {keys.length ? (
          keys.map((k) => {
            const n = nodes.get(k),
              Mark = states[n.state];
            return (
              <button key={k} onClick={() => visit(k)} data-status={n.state}>
                <Mark aria-label={n.state} />
                <span className="grow">{n.name}</span>
                <small>{score(n.checks)}/5</small>
                <ChevronRight />
              </button>
            );
          })
        ) : (
          <p>{empty}</p>
        )}
      </div>
    );
  }
  const topic = active ? months[Number(active.id.slice(1))] : null;
  return (
    <div className="branchPage">
      <div className="branchTools flex">
        <div className="branchCounts grow">
          {Object.entries(states).map(([s, I]) => (
            <span key={s} data-status={s}>
              <I />
              {list.filter((n) => n.state === s).length} {s.toLowerCase()}
            </span>
          ))}
        </div>
        <select
          aria-label="Jump to skill"
          value={active?.id || ""}
          onChange={(e) => visit(e.target.value)}
        >
          <option value="">No skill selected</option>
          {[...list]
            .sort((a, b) => a.name.localeCompare(b.name))
            .map((n) => (
              <option value={n.id} key={n.id}>
                {n.name}
              </option>
            ))}
        </select>
        <button
          type="button"
          className="outline"
          disabled={!active}
          onClick={clear}
        >
          <X size={16} />
          Clear selection
        </button>
        <button className="primary" onClick={() => edit("add")}>
          <Plus />
          Add skill
        </button>
      </div>
      <div className="branchLayout">
        <section className="branchMap">
          <div className="flex branchHead">
            <div className="grow">
              <Network /> {list.length} skills
            </div>
            <button
              aria-pressed={!path || !active}
              onClick={() => setPath(false)}
            >
              Full tree
            </button>
            <button
              disabled={!active}
              aria-pressed={path && !!active}
              onClick={() => setPath(true)}
            >
              Selected path
            </button>
          </div>
          <Board {...{ nodes, active, path, select: visit, clear }} />
        </section>
        <section
          className="branchDetail"
          ref={details}
          aria-label="Selected skill"
        >
          {!active ? (
            <div className="text-center py-7">
              <Network className="mx-auto mb-3 opacity-60" size={28} />
              <h2>No skill selected</h2>
              <p>
                Choose any skill in the tree to view its progress and
                prerequisites.
              </p>
            </div>
          ) : (
            <>
              <div className="flex" data-status={active.state}>
                <Icon />
                <span className="grow">
                  <Status />
                  {active.state}
                </span>
                <button className="link" onClick={() => edit("edit")}>
                  <PenLine />
                  Edit skill
                </button>
              </div>
              <h2>{active.name}</h2>
              {topic && <p>{topic.slice(2).join(". ")}.</p>}
              <div className="checkMeter">
                {[0, 1, 2, 3, 4].map((i) => (
                  <i
                    key={i}
                    className={active.checks & (1 << i) ? "filled" : ""}
                  />
                ))}
              </div>
              <small>
                {score(active.checks)}/5 checks ·{" "}
                {feelings[active.rating - 1] || "Confidence unrated"}
              </small>
              <button
                className="primary full"
                onClick={() => openSkill(active.id)}
              >
                <NotebookPen />
                Open skills journal
              </button>
              {relatives(
                active.parents,
                "Prerequisites",
                "You can start this skill independently.",
              )}
              {!active.open && (
                <p className="lockedHint">
                  Complete all five checks for each prerequisite to unlock this
                  skill. You can still record practice in your journal.
                </p>
              )}
              {relatives(
                active.children,
                "Leads to",
                "No further skills depend on this yet.",
              )}
            </>
          )}
        </section>
      </div>
      {editor && (
        <SkillEditor
          nodes={nodes}
          node={editor === "edit" ? active : null}
          save={save}
          close={() => edit(null)}
        />
      )}
    </div>
  );
}
