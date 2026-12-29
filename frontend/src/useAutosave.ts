import { useEffect, useRef, useState } from "react";
import { type Draft, type Project, saveProject } from "./api";

/** Saves every change after a short pause. The backend answers with the new sizes and costs. */
export function useAutosave(project: Project, draft: Draft) {
  const [saved, setSaved] = useState(draft);
  const [estimate, setEstimate] = useState(project.estimate);
  const [error, setError] = useState<string>();
  const [failures, setFailures] = useState(0);
  const unsaved = useRef<Draft>(undefined);
  const isSaved = draft === saved;

  useEffect(() => {
    unsaved.current = isSaved ? undefined : draft;
    if (isSaved) return;

    let latest = true; // ignores a reply that arrives after a newer change
    const save = () =>
      saveProject(project.id, draft).then(
        (estimate) => {
          if (!latest) return;
          setSaved(draft);
          setEstimate(estimate);
          setError(undefined);
          setFailures(0);
        },
        (error) => {
          if (!latest) return;
          setError(error.message);
          setFailures(failures + 1);
        },
      );
    const timer = setTimeout(save, failures ? 5000 : 300);
    return () => {
      latest = false;
      clearTimeout(timer);
    };
  }, [draft, isSaved, failures]);

  // Leaving the editor saves right away. Closing the tab asks first.
  useEffect(() => {
    const warn = (event: BeforeUnloadEvent) => unsaved.current && event.preventDefault();
    addEventListener("beforeunload", warn);
    return () => {
      removeEventListener("beforeunload", warn);
      if (unsaved.current) saveProject(project.id, unsaved.current).catch(() => {});
    };
  }, []);

  return { estimate, error, isSaved };
}
