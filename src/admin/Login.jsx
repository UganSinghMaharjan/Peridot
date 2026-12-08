import { useState } from "react";
import { supabase } from "../lib/supabase.js";
import { Button, Card, Notice, TextInput } from "./ui.jsx";
import logo from "../assets/logo.png";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const signIn = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    const { error: err } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    setBusy(false);
    if (err) setError("Wrong email or password.");
  };

  return (
    <Card className="mx-auto mt-16 max-w-sm">
      <div className="mb-6 text-center">
        <img src={logo} alt="Peridot by LWE" className="mx-auto h-20 w-20" />
        <h1 className="mt-2 font-heading text-2xl text-amber-400">Admin sign in</h1>
      </div>
      <form onSubmit={signIn} className="space-y-4">
        <TextInput
          label="Email"
          type="email"
          autoComplete="username"
          required
          value={email}
          onChange={setEmail}
        />
        <TextInput
          label="Password"
          type="password"
          autoComplete="current-password"
          required
          value={password}
          onChange={setPassword}
        />
        {error && <Notice kind="error">{error}</Notice>}
        <Button type="submit" disabled={busy} className="w-full py-3">
          {busy ? "Signing in…" : "Sign in"}
        </Button>
      </form>
    </Card>
  );
}

export default Login;
