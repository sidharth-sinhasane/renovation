import { type SubmitEvent, useState } from "react";
import { logIn, signUp, type User } from "./api";

export function Login({ onLogin }: { onLogin: (user: User) => void }) {
  const [isNew, setIsNew] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();

  async function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true);
    setError(undefined);
    try {
      const enter = isNew ? signUp : logIn;
      onLogin(await enter(form.get("email") as string, form.get("password") as string));
    } catch (error) {
      setError((error as Error).message);
      setBusy(false);
    }
  }

  function switchForm() {
    setIsNew(!isNew);
    setError(undefined);
  }

  return (
    <main className="login">
      <h1>House exterior planner</h1>
      <p>See your house with new paint, tiles or stone, and what it would cost.</p>
      <form onSubmit={submit}>
        {error && <p role="alert">{error}</p>}
        <label>
          Email
          <input name="email" type="email" autoComplete="email" required />
        </label>
        <label>
          {isNew ? "Password, at least 8 characters" : "Password"}
          <input
            name="password"
            type="password"
            minLength={8}
            maxLength={100}
            autoComplete={isNew ? "new-password" : "current-password"}
            required
          />
        </label>
        <button className="primary" disabled={busy}>{isNew ? "Sign up" : "Log in"}</button>
      </form>
      <button className="link" onClick={switchForm}>
        {isNew ? "I already have an account" : "Create an account"}
      </button>
    </main>
  );
}
