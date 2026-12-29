import { useEffect, useState } from "react";
import { getUser, type User } from "./api";
import { Login } from "./Login";
import { Planner } from "./Planner";

export function App() {
  const [user, setUser] = useState<User | null>(); // undefined until the backend has answered

  useEffect(() => {
    getUser().then(setUser, () => setUser(null));
  }, []);

  if (user === undefined) return null;
  if (user === null) return <Login onLogin={setUser} />;
  return <Planner user={user} onLogOut={() => setUser(null)} />;
}
