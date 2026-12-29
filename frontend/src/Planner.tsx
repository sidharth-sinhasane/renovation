import { useEffect, useState } from "react";
import { openProject, type Project } from "./api";
import { Editor } from "./Editor";

/** Opens a saved project. */
export function Planner({ id }: { id: string }) {
  const [project, setProject] = useState<Project>();
  const [error, setError] = useState<string>();

  useEffect(() => {
    openProject(id).then(setProject, (error) => setError(error.message));
  }, [id]);

  if (project) return <Editor project={project} />;
  return (
    <main>
      <header>
        <a href="#">← My projects</a>
      </header>
      {error ? <p role="alert">{error}</p> : <p className="center" role="status">Opening your project…</p>}
    </main>
  );
}
