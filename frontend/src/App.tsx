import { useEffect, useState } from "react";
import { getUser, type User } from "./api";
import { Login } from "./Login";
import { Planner } from "./Planner";
import { Projects } from "./Projects";

export function App() {
  const [user, setUser] = useState<User | null>(); // undefined until the backend has answered
  const projectId = useHash();

  useEffect(() => {
    getUser().then(setUser, () => setUser(null));
  }, []);

  if (user === undefined) return <p className="center" role="status">Loading…</p>;
  if (user === null) return <Login onLogin={setUser} />;
  if (projectId) return <Planner key={projectId} id={projectId} />;
  return <Projects user={user} onLogOut={() => setUser(null)} />;
}

/** The part of the address after #. It holds the id of the open project, so refresh and back work. */
function useHash() {
  const [hash, setHash] = useState(location.hash.slice(1));

  useEffect(() => {
    const update = () => setHash(location.hash.slice(1));
    addEventListener("hashchange", update);
    return () => removeEventListener("hashchange", update);
  }, []);

  return hash;
}
