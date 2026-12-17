"use client";

import { useActionState, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { DEMO_PASSWORD, DEMO_USERNAME } from "@/modules/staff/demo-credentials";
import { loginAction, type LoginState } from "./actions";

const initialState: LoginState = {};

export function LoginForm({ redirectTo }: { redirectTo: string }) {
  const [state, formAction, pending] = useActionState(loginAction, initialState);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="redirectTo" value={redirectTo} />

      <div>
        <Label htmlFor="email">Usuario o email</Label>
        <Input
          id="email"
          name="email"
          type="text"
          required
          autoComplete="username"
          placeholder="luke"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />
      </div>

      <div>
        <Label htmlFor="password">Contraseña</Label>
        <Input
          id="password"
          name="password"
          type="password"
          required
          autoComplete="current-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />
      </div>

      {state.error ? (
        <p className="rounded-lg bg-danger/10 px-3 py-2 text-sm text-danger" role="alert">
          {state.error}
        </p>
      ) : null}

      <Button type="submit" className="w-full" disabled={pending}>
        {pending ? "Ingresando..." : "Ingresar"}
      </Button>

      <div className="space-y-2 rounded-xl border border-brand-sand bg-brand-sand/40 p-4 text-sm">
        <p className="font-display font-semibold text-brand-espresso">Datos de prueba</p>
        <p className="text-neutral-muted">
          Usuario: <span className="font-semibold text-brand-espresso">{DEMO_USERNAME}</span>
          {" · "}Contraseña: <span className="font-semibold text-brand-espresso">{DEMO_PASSWORD}</span>
        </p>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => {
            setEmail(DEMO_USERNAME);
            setPassword(DEMO_PASSWORD);
          }}
        >
          Completar datos
        </Button>
      </div>
    </form>
  );
}
