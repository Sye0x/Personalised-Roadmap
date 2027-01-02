import React from "react";
import Icon from "../components/IconButton.jsx";
import { Plus, Pencil } from "lucide-react";
export default function Advice({ data, edit, now }) {
  return (
    <>
      <button className="primary" onClick={() => edit("note", { body: "" })}>
        <Plus />
        Add note
      </button>
      <div className="notes">
        {data.notes.map((t) => (
          <section key={t.id}>
            <div className="flex">
              <h3 className="grow">{t.title}</h3>
              <Icon label="Edit note" onClick={() => edit("note", t)}>
                <Pencil />
              </Icon>
            </div>
            <p>{t.body}</p>
            <button
              className="link"
              onClick={() => edit("task", { title: t.title }, 0, now)}
            >
              + Add to this week
            </button>
          </section>
        ))}
      </div>
    </>
  );
}
