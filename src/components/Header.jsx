import React from "react";
import { Link } from "@tanstack/react-router";
import { paths } from "../routePaths.js";
import {
  Star,
  MountainSnow,
  LayoutDashboard,
  Map,
  Target,
  BookOpen,
  Library,
  FolderGit2,
  NotebookPen,
  Network,
  FileOutput,
  Settings2,
} from "lucide-react";
import Icon from "./IconButton.jsx";
export const tabs = [
    "Today",
    "Journey",
    "Goals",
    "Advice",
    "Resources",
    "Projects",
    "Skills",
    "Skills",
    "Progress",
  ],
  icons = [
    LayoutDashboard,
    Map,
    Target,
    BookOpen,
    Library,
    FolderGit2,
    NotebookPen,
    Network,
    Star,
  ];
export default function Header({ page, go, openDialog, profile, media }) {
  return (
    <header>
      <nav>
        <button className="brand" onClick={() => go(0)}>
          <MountainSnow size={34} strokeWidth={2.5} />
          Ascent
        </button>
        <div className="tabs">
          {[0, 1, 7, 8].map((i) => {
            const t = tabs[i];
            let I = icons[i];
            return (
              <Link
                to={paths[i]}
                key={t}
                onClick={() => {
                  if (i === 0) go(0);
                }}
                className={
                  [0, 1, 1, 8, 1, 1, 7, 7, 8][page] === i ? "active" : ""
                }
              >
                <I />
                {t}
              </Link>
            );
          })}
        </div>
        <div className="user">
          {media.control}
          {media.themeControl}
          <Icon
            label="Settings and backups"
            onClick={() => openDialog({ kind: "settings" })}
          >
            <Settings2 size={21} />
          </Icon>
          <button
            className="avatar"
            onClick={() => openDialog({ kind: "settings" })}
          >
            {profile.name
              .trim()
              .split(/\s+/)
              .slice(0, 2)
              .map((s) => s[0].toUpperCase())
              .join("")}
          </button>
        </div>
      </nav>
    </header>
  );
}
