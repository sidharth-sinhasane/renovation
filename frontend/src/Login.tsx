import { type SubmitEvent, useState } from "react";
import { logIn, signUp, type User } from "./api";
import hero from "./hero.jpg";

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
      <img src={hero} alt="A house front, half as it is now and half with new stone, paint and panels" />
      <div>
        <h1>See your house renovated before you spend on it</h1>
        <p>Upload a photo, try paint, tiles or stone on every wall, and get the quantities and the cost.</p>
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
          {isNew ? "I already have an account" : "New here? Create an account"}
        </button>
      </div>
    </main>
  );
}
