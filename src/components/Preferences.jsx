import React, { useEffect, useRef, useState } from "react";
import { Volume2, VolumeX, Sun, Moon } from "lucide-react";
const read = (key, fallback) => {
  try {
    return localStorage.getItem(key) ?? fallback;
  } catch {
    return fallback;
  }
};
const write = (key, value) => {
  try {
    localStorage.setItem(key, value);
  } catch {}
};
export function usePreferences() {
  const [theme, setTheme] = useState(() =>
    read(
      "ascent-theme",
      window.matchMedia("(prefers-color-scheme: dark)").matches
        ? "dark"
        : "light",
    ),
  );
  const [music, setMusic] = useState(
    () => read("ascent-music", "unset") === "on",
  );
  const [playing, setPlaying] = useState(false);
  const audio = useRef(null);
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    write("ascent-theme", theme);
  }, [theme]);

  function enable() {
    write("ascent-music", "on");
    setMusic(true);
    if (audio.current) {
      audio.current.volume = 0.24;
      audio.current
        .play()
        .then(() => setPlaying(true))
        .catch(() => setPlaying(false));
    }
  }
  function toggle() {
    if (playing) {
      audio.current?.pause();
      setPlaying(false);
      setMusic(false);
      write("ascent-music", "off");
    } else enable();
  }
  useEffect(() => {
    if (!music) return;
    const resume = () => {
      if (audio.current?.paused) {
        audio.current.volume = 0.24;
        audio.current
          .play()
          .then(() => setPlaying(true))
          .catch(() => {});
      }
    };
    window.addEventListener("pointerdown", resume, { once: true });
    window.addEventListener("keydown", resume, { once: true });
    return () => {
      window.removeEventListener("pointerdown", resume);
      window.removeEventListener("keydown", resume);
    };
  }, [music]);
  return {
    enable,
    startIntro: () => {
      if (read("ascent-music", "unset") !== "off") enable();
    },
    theme,
    toggleTheme: () => setTheme((t) => (t === "dark" ? "light" : "dark")),
    control: (
      <button
        type="button"
        className="icon"
        title={playing ? "Mute music" : "Play background music"}
        aria-label={playing ? "Mute music" : "Play background music"}
        onClick={toggle}
      >
        {playing ? <Volume2 /> : <VolumeX />}
      </button>
    ),
    audio: (
      <audio
        ref={audio}
        loop
        preload="none"
        src={import.meta.env.BASE_URL + "media/ascent-theme.mp3"}
      />
    ),
    themeControl: (
      <button
        type="button"
        className="icon"
        title={theme === "dark" ? "Light mode" : "Dark mode"}
        aria-label={
          theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
        }
        onClick={() => setTheme((t) => (t === "dark" ? "light" : "dark"))}
      >
        {theme === "dark" ? <Sun /> : <Moon />}
      </button>
    ),
  };
}
