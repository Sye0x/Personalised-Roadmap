import { useCallback, useEffect, useRef, useState } from "react";
import { useSaveJourney } from "./journeys.js";
import { errorText } from "../api/client.js";
export const draftKey = (user, id) => "ascent-cloud-draft-" + user + "-" + id;
export function readDraft(user, id) {
  try {
    return JSON.parse(localStorage.getItem(draftKey(user, id)));
  } catch {
    return null;
  }
}
// One write at a time. New edits replace queued snapshots, never an in-flight write.
export function useJourneySync(user, journey) {
  const mutation = useSaveJourney(user);
  const key = draftKey(user, journey._id);
  const initial = useRef(readDraft(user, journey._id));
  const revision = useRef(journey.revision);
  const pending = useRef(null),
    running = useRef(null),
    timer = useRef(null);
  const [state, setState] = useState({ status: "saved", error: "" });
  const last = useRef(JSON.stringify(journey.progress));
  const stash = useCallback(() => {
    try {
      if (pending.current)
        localStorage.setItem(
          key,
          JSON.stringify({
            revision: revision.current,
            progress: pending.current,
          }),
        );
      else localStorage.removeItem(key);
    } catch {}
  }, [key]);
  const flush = useCallback(async () => {
    clearTimeout(timer.current);
    if (running.current) return running.current;
    if (!pending.current) return true;
    running.current = (async () => {
      setState({ status: "saving", error: "" });
      try {
        while (pending.current) {
          const next = pending.current;
          const result = await mutation.mutateAsync({
            id: journey._id,
            revision: revision.current,
            progress: next,
          });
          revision.current = result.revision;
          last.current = JSON.stringify(next);
          if (pending.current === next) pending.current = null;
          stash();
        }
        setState({ status: "saved", error: "" });
        return true;
      } catch (e) {
        stash();
        setState({ status: "error", error: errorText(e) });
        return false;
      } finally {
        running.current = null;
      }
    })();
    return running.current;
  }, [journey._id, mutation.mutateAsync, stash]);
  const queue = useCallback(
    (progress) => {
      if (JSON.stringify(progress) === last.current && !pending.current) return;
      pending.current = progress;
      stash();
      setState({ status: "pending", error: "" });
      clearTimeout(timer.current);
      timer.current = setTimeout(flush, 600);
    },
    [flush, stash],
  );
  useEffect(() => {
    const warn = (e) => {
      if (pending.current || running.current) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", warn);
    return () => {
      clearTimeout(timer.current);
      window.removeEventListener("beforeunload", warn);
    };
  }, []);
  return {
    ...state,
    queue,
    flush,
    draft: initial.current,
    unsynced: () => pending.current,
  };
}
