"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Huellita } from "@/components/decoracion/huellita";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/lib/supabase/cliente";
import { useSesion } from "@/lib/supabase/sesion";
import { cn } from "@/lib/utils";

type Modo = "ingresar" | "crear";

/** Solo rutas de la propia página: nada de «//otro-sitio». */
function destinoSeguro(siguiente: string | null): string {
  return siguiente?.startsWith("/") && !siguiente.startsWith("//") && !siguiente.startsWith("/\\")
    ? siguiente
    : "/mis-adopciones";
}

function mensajeDeError(codigo: string | undefined): string {
  switch (codigo) {
    case "invalid_credentials":
      return "Correo o contraseña incorrectos.";
    case "user_already_exists":
    case "email_exists":
      return "Ya hay una cuenta con ese correo. Ingresa con tu contraseña.";
    case "weak_password":
      return "Usa una contraseña de al menos 6 caracteres.";
    case "email_address_invalid":
      return "Revisa tu correo.";
    case "email_not_confirmed":
      return "Esa cuenta aún no confirma su correo.";
    case "over_request_rate_limit":
    case "over_email_send_rate_limit":
      return "Hubo muchos intentos seguidos. Espera un momento y vuelve a probar.";
    default:
      return "No pudimos conectarnos. Inténtalo de nuevo.";
  }
}

export function Ingresar() {
  const router = useRouter();
  const { usuario } = useSesion();
  const [siguiente] = useState(() => destinoSeguro(new URLSearchParams(window.location.search).get("siguiente")));
  const [modo, setModo] = useState<Modo>("ingresar");
  const [correo, setCorreo] = useState("");
  const [clave, setClave] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  // Con la sesión iniciada (recién o de antes) sigue a donde iba.
  useEffect(() => {
    if (usuario) router.replace(siguiente);
  }, [usuario, router, siguiente]);

  function cambiarModo(nuevo: Modo) {
    setModo(nuevo);
    setError(null);
    setAviso(null);
  }

  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setAviso(null);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo.trim())) return setError("Revisa tu correo.");
    if (clave.length < 6) return setError("La contraseña tiene al menos 6 caracteres.");

    setEnviando(true);
    setError(null);
    const credenciales = { email: correo.trim(), password: clave };
    const auth = supabase().auth;
    const { data, error } =
      modo === "ingresar" ? await auth.signInWithPassword(credenciales) : await auth.signUp(credenciales);
    setEnviando(false);

    if (error) {
      setError(mensajeDeError(error.code));
      if (error.code === "user_already_exists" || error.code === "email_exists") setModo("ingresar");
    } else if (!data.session) {
      // Solo pasa si Supabase vuelve a pedir confirmar el correo.
      setAviso("Te enviamos un correo para confirmar tu cuenta.");
    }
  }

  const creando = modo === "crear";

  return (
    <main className="relative mx-auto flex w-full max-w-md flex-col gap-6 px-4 py-12">
      <Huellita className="absolute top-6 right-6 size-12 rotate-12 text-cta/40" />
      <div>
        <h1 className="text-3xl font-extrabold">{creando ? "Crea tu cuenta" : "Ingresa a tu cuenta"}</h1>
        <p className="mt-2 text-lg text-muted-foreground">Para postular y seguir tus adopciones.</p>
      </div>

      <div role="group" aria-label="Cuenta" className="grid grid-cols-2 gap-1 rounded-2xl bg-secondary p-1">
        {(["ingresar", "crear"] as const).map((m) => (
          <button
            key={m}
            type="button"
            aria-pressed={modo === m}
            onClick={() => cambiarModo(m)}
            className={cn(
              "h-11 rounded-xl font-bold transition",
              modo === m ? "bg-card text-primary shadow-sm" : "text-muted-foreground hover:text-foreground",
            )}
          >
            {m === "ingresar" ? "Ingresar" : "Crear cuenta"}
          </button>
        ))}
      </div>

      <form onSubmit={enviar} noValidate className="flex flex-col gap-4 rounded-3xl bg-card p-5 shadow-sm">
        <label className="flex flex-col gap-1.5 font-medium">
          Correo
          <Input
            type="email"
            value={correo}
            onChange={(e) => setCorreo(e.target.value)}
            autoComplete="email"
            className="h-11 text-base"
          />
        </label>
        <label className="flex flex-col gap-1.5 font-medium">
          Contraseña
          <Input
            type="password"
            value={clave}
            onChange={(e) => setClave(e.target.value)}
            autoComplete={creando ? "new-password" : "current-password"}
            className="h-11 text-base"
          />
          {creando && <span className="text-sm font-normal text-muted-foreground">Al menos 6 caracteres.</span>}
        </label>
        {error && (
          <p role="alert" className="text-destructive">
            {error}
          </p>
        )}
        {aviso && <p role="status">{aviso}</p>}
        <Button type="submit" variant="cta" size="lg" disabled={enviando}>
          {enviando ? "Un momento…" : creando ? "Crear cuenta" : "Ingresar"}
        </Button>
      </form>
    </main>
  );
}
