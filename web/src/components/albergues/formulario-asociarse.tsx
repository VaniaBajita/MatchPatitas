"use client";

import { useState, type FormEvent } from "react";
import { PartyPopper } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DISTRITOS } from "@/lib/adopcion/distritos";
import { supabase } from "@/lib/supabase/cliente";

interface Pedido {
  organizacion: string;
  responsable: string;
  correo: string;
  celular: string;
  distrito: string;
  mensaje: string;
}

type Errores = Partial<Record<keyof Pedido, string>>;

const VACIO: Pedido = { organizacion: "", responsable: "", correo: "", celular: "", distrito: "", mensaje: "" };

function validar(p: Pedido): Errores {
  const errores: Errores = {};
  if (p.organizacion.trim().length < 2) errores.organizacion = "Escribe el nombre de tu albergue u organización.";
  if (p.responsable.trim().length < 3) errores.responsable = "Escribe el nombre de la persona responsable.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(p.correo.trim())) errores.correo = "Revisa el correo.";
  if (!/^9\d{8}$/.test(p.celular.replace(/\s/g, ""))) errores.celular = "Un celular tiene 9 dígitos y empieza con 9.";
  if (!p.distrito) errores.distrito = "Elige el distrito.";
  return errores;
}

export function FormularioAsociarse() {
  const [pedido, setPedido] = useState<Pedido>(VACIO);
  const [errores, setErrores] = useState<Errores>({});
  const [estado, setEstado] = useState<"editando" | "enviando" | "enviado" | "fallo">("editando");

  function cambiar(campo: keyof Pedido, valor: string) {
    setPedido((p) => ({ ...p, [campo]: valor }));
    setErrores((e) => ({ ...e, [campo]: undefined }));
  }

  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const encontrados = validar(pedido);
    if (Object.values(encontrados).some(Boolean)) {
      setErrores(encontrados);
      return;
    }
    setEstado("enviando");
    const { error } = await supabase()
      .from("pedidos_albergue")
      .insert({
        organizacion: pedido.organizacion.trim(),
        responsable: pedido.responsable.trim(),
        correo: pedido.correo.trim(),
        celular: pedido.celular.replace(/\s/g, ""),
        distrito: pedido.distrito,
        mensaje: pedido.mensaje.trim(),
      });
    setEstado(error ? "fallo" : "enviado");
  }

  if (estado === "enviado") {
    return (
      <div role="status" className="flex flex-col gap-2 rounded-3xl bg-card p-6 shadow-sm">
        <p className="flex items-center gap-2 text-xl font-bold text-primary">
          <PartyPopper className="size-6" aria-hidden />
          ¡Gracias, {pedido.organizacion.trim()}!
        </p>
        <p className="text-lg">Nuestro equipo te escribirá a {pedido.correo.trim()} para empezar la verificación.</p>
      </div>
    );
  }

  return (
    <form onSubmit={enviar} noValidate className="flex flex-col gap-4 rounded-3xl bg-card p-5 shadow-sm sm:p-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <Campo etiqueta="Albergue u organización" error={errores.organizacion}>
          <Input value={pedido.organizacion} onChange={(e) => cambiar("organizacion", e.target.value)} autoComplete="organization" className="h-11 text-base" />
        </Campo>
        <Campo etiqueta="Persona responsable" error={errores.responsable}>
          <Input value={pedido.responsable} onChange={(e) => cambiar("responsable", e.target.value)} autoComplete="name" className="h-11 text-base" />
        </Campo>
        <Campo etiqueta="Correo" error={errores.correo}>
          <Input value={pedido.correo} onChange={(e) => cambiar("correo", e.target.value)} type="email" autoComplete="email" className="h-11 text-base" />
        </Campo>
        <Campo etiqueta="Celular" error={errores.celular}>
          <Input value={pedido.celular} onChange={(e) => cambiar("celular", e.target.value)} inputMode="tel" autoComplete="tel" maxLength={11} className="h-11 text-base" />
        </Campo>
      </div>
      <Campo etiqueta="Distrito" error={errores.distrito}>
        <select
          value={pedido.distrito}
          onChange={(e) => cambiar("distrito", e.target.value)}
          className="h-11 w-full rounded-lg border border-input bg-background px-3 text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <option value="">Elige el distrito</option>
          {DISTRITOS.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>
      </Campo>
      <Campo etiqueta="Cuéntanos de tu organización (opcional)">
        <textarea
          value={pedido.mensaje}
          onChange={(e) => cambiar("mensaje", e.target.value)}
          maxLength={1000}
          rows={3}
          className="w-full rounded-lg border border-input bg-background px-3 py-2 text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
        />
      </Campo>
      {estado === "fallo" && (
        <p role="alert" className="text-destructive">
          No pudimos enviar tus datos. Revisa tu conexión e inténtalo de nuevo.
        </p>
      )}
      <Button type="submit" variant="cta" size="lg" className="self-start" disabled={estado === "enviando"}>
        {estado === "enviando" ? "Enviando…" : "Quiero asociarme"}
      </Button>
    </form>
  );
}

function Campo({ etiqueta, error, children }: { etiqueta: string; error?: string; children: React.ReactNode }) {
  return (
    <label className="flex flex-col gap-1.5 font-medium">
      {etiqueta}
      {children}
      {error && <span className="text-sm font-normal text-destructive">{error}</span>}
    </label>
  );
}
