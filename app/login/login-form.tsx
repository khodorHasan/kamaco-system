"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { login, type LoginState } from "@/app/actions/auth";

const INITIAL_STATE: LoginState = {};

export function LoginForm() {
  const [state, formAction] = useActionState(login, INITIAL_STATE);

  return (
    <div className="login-wrap">
      <div className="login-box">
        <div className="login-logo">
          <h1>KAMACO S.A.R.L</h1>
          <p>Management System</p>
        </div>

        <form action={formAction}>
          <div className="form-group form-spaced">
            <label htmlFor="name">Your name</label>
            <input
              id="name"
              name="name"
              type="text"
              autoComplete="name"
              placeholder="Your full name"
              defaultValue={state.name}
              minLength={2}
              maxLength={40}
              required
              autoFocus
            />
          </div>
          <div className="form-group form-spaced">
            <label htmlFor="username">Username</label>
            <input
              id="username"
              name="username"
              type="text"
              autoComplete="username"
              placeholder="Enter username"
              required
            />
          </div>
          <div className="form-group form-spaced-lg">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              placeholder="Enter password"
              required
            />
          </div>
          <SubmitButton />
        </form>

        {state.error && (
          <p className="login-error" role="alert">
            {state.error}
          </p>
        )}
      </div>
    </div>
  );
}

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      className="btn btn-primary btn-block"
      disabled={pending}
    >
      {pending ? "Signing in…" : "Sign In"}
    </button>
  );
}
