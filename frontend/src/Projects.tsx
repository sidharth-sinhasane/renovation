import { type ChangeEvent, useEffect, useState } from "react";
import { copyProject, createProject, deleteProject, listProjects, logOut, type ProjectCard, type User } from "./api";
import { rupees } from "./rupees";
import { shrinkPhoto } from "./shrinkPhoto";

/** The home page: start a project from a photo, or open a saved one. */
export function Projects({ user, onLogOut }: { user: User; onLogOut: () => void }) {
  const [projects, setProjects] = useState<ProjectCard[]>();
  const [newPhoto, setNewPhoto] = useState<string>(); // shown while its house is being read
  const [error, setError] = useState<string>();

  /** Runs an action, then shows the list as it is now. */
  async function run(action?: () => Promise<unknown>) {
    setError(undefined);
    try {
      await action?.();
      setProjects(await listProjects());
    } catch (error) {
      setError((error as Error).message);
    }
  }

  useEffect(() => {
    run();
  }, []);

  async function start(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    setError(undefined);
    try {
      const photo = await shrinkPhoto(file);
      setNewPhoto(URL.createObjectURL(photo));
      location.hash = (await createProject(photo)).id;
    } catch (error) {
      setNewPhoto(undefined);
      setError((error as Error).message);
    }
  }

  const upload = user.canAddPhotos && (
    <label className="primary upload">
      Upload a photo
      <input type="file" accept="image/*,.heic,.heif" onChange={start} />
    </label>
  );

  if (newPhoto) {
    return (
      <main>
        <div className="reading">
          <img src={newPhoto} alt="Your photo" />
        </div>
        <p className="center" role="status">Finding the walls, windows and doors. This takes about 15 seconds.</p>
      </main>
    );
  }

  return (
    <main>
      <header>
        <h1>My projects</h1>
        <span className="account">
          {user.email}{" "}
          <button className="link" onClick={() => logOut().then(onLogOut, (error) => setError(error.message))}>Log out</button>
        </span>
        {projects && projects.length > 0 && upload}
      </header>

      {error && <p role="alert">{error}</p>}
      {!projects && !error && <p className="center" role="status">Loading your projects…</p>}

      {!user.canAddPhotos && (
        <section className="empty">
          <h2>New photos are by invitation</h2>
          <p>This is a demo, and reading a photo uses paid AI. To try it, log out and log in with the demo account you were given.</p>
        </section>
      )}
      {user.canAddPhotos && projects?.length === 0 && (
        <section className="empty">
          <h2>Start with a photo of your house</h2>
          <p>Stand straight in front of it, in daylight, and fit the whole building in. A door that is fully visible helps us judge the size.</p>
          {upload}
        </section>
      )}

      <ul className="projects">
        {projects?.map((project) => (
          <li key={project.id}>
            <a href={`#${project.id}`}>
              <img src={project.photo} alt="" loading="lazy" />
              <strong>{project.name || "Untitled"}</strong>
              <span>
                {project.total ? rupees(project.total) : "No materials yet"} ·{" "}
                {new Date(project.updatedAt).toLocaleDateString("en-IN", { dateStyle: "medium" })}
              </span>
            </a>
            <button className="link" onClick={() => run(() => copyProject(project.id))}>Make a copy</button>
            <button
              className="link"
              onClick={() => confirm(`Delete "${project.name}"? This cannot be undone.`) && run(() => deleteProject(project.id))}
            >
              Delete
            </button>
          </li>
        ))}
      </ul>
    </main>
  );
}
