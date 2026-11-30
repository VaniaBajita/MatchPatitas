"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft, Check, Minus, X, type LucideIcon } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { AnilloMatch } from "@/components/mascotas/anillo-match";
import { FotoMascota } from "@/components/mascotas/foto-mascota";
import { cargarEstado } from "@/lib/chat/almacen";
import { estaCompleto } from "@/lib/chat/campos";
import { buscarMascota } from "@/lib/catalogo/demo";
import { ENERGIA, ESPECIE, TAMANO, edadTexto } from "@/lib/catalogo/formato";
import type { MascotaCatalogo } from "@/lib/catalogo/tipos";
import { calcularMatch } from "@/lib/matching/motor";
import { CON_AJUSTES, ENCAJA } from "@/lib/matching/parametros";
import { evaluarRiesgo } from "@/lib/matching/riesgo";
import { NOMBRE_FACTOR } from "@/lib/matching/textos";
import type { FactorId, Puntaje } from "@/lib/matching/tipos";
import { cn } from "@/lib/utils";

const COLUMNAS = { 1: "grid-cols-1", 2: "grid-cols-2", 3: "grid-cols-3" } as const;

function nivel(puntaje: Puntaje): { icono: LucideIcon; texto: string; clase: string } {
  if (puntaje >= ENCAJA) return { icono: Check, texto: "Encaja", clase: "text-primary" };
  if (puntaje >= CON_AJUSTES) return { icono: Minus, texto: "Con ajustes", clase: "text-foreground" };
  return { icono: X, texto: "No encaja", clase: "text-destructive" };
}

export function Comparador() {
  const [{ perfil, comparar }] = useState(cargarEstado);
  const mascotas = comparar
    .map(buscarMascota)
    .filter((m): m is MascotaCatalogo => m !== undefined);

  if (mascotas.length === 0) {
    return (
      <main className="mx-auto flex w-full max-w-4xl flex-col gap-4 px-4 py-10">
        <h1 className="text-2xl font-bold">Compara mascotas</h1>
        <p>Elige hasta 3 mascotas en tus resultados del test para verlas lado a lado.</p>
        <Link href="/chat" className={cn(buttonVariants({ variant: "cta", size: "lg" }), "self-start")}>
          Ir al test
        </Link>
      </main>
    );
  }

  const penalizacion = estaCompleto(perfil) ? evaluarRiesgo(perfil).penalizacion : 0;
  const resultados = estaCompleto(perfil)
    ? mascotas.map((m) => calcularMatch(perfil, m, penalizacion))
    : null;
  const columnas = COLUMNAS[mascotas.length as keyof typeof COLUMNAS];

  function fila(etiqueta: string, celda: (m: MascotaCatalogo, i: number) => ReactNode) {
    return (
      <>
        <div className="col-span-full border-t pt-3 text-sm font-bold text-muted-foreground">{etiqueta}</div>
        {mascotas.map((m, i) => (
          <div key={m.id}>{celda(m, i)}</div>
        ))}
      </>
    );
  }

  return (
    <main className="mx-auto flex w-full max-w-4xl flex-col gap-4 px-4 py-6">
      <Link href="/chat" className={cn(buttonVariants({ variant: "ghost" }), "self-start")}>
        <ArrowLeft data-icon="inline-start" aria-hidden />
        Volver a mis resultados
      </Link>
      <h1 className="text-2xl font-bold">Compara mascotas</h1>

      <div className={cn("grid gap-x-3 gap-y-2", columnas)}>
        {mascotas.map((m, i) => (
          <div key={m.id} className="flex flex-col items-center gap-2 text-center">
            <FotoMascota mascota={m} sizes="(min-width: 896px) 270px, 33vw" className="aspect-square w-full rounded-xl" />
            <h2 className="font-bold">{m.nombre}</h2>
            {resultados && (
              <AnilloMatch porcentaje={resultados[i].porcentaje} buenMatch={resultados[i].buenMatch} />
            )}
          </div>
        ))}

        {fila("Especie y edad", (m) => `${ESPECIE[m.especie]}, ${edadTexto(m.edadMeses)}`)}
        {fila("Tamaño adulto", (m) => TAMANO[m.tamanoAdulto])}
        {fila("Energía", (m) => ENERGIA[m.energia])}
        {fila("Sin compañía", (m) => `Hasta ${m.horasSolaMax} h`)}
        {fila("Costo mensual", (m) => `S/ ${m.costoMensual}`)}

        {resultados &&
          (Object.keys(NOMBRE_FACTOR) as FactorId[]).map((id) => (
            <div key={id} className="contents">
              {fila(NOMBRE_FACTOR[id], (_, i) => {
                const factor = resultados[i].factores.find((f) => f.id === id);
                if (!factor) return null;
                const { icono: Icono, texto, clase } = nivel(factor.puntaje);
                return (
                  <span className={cn("flex items-center gap-1", clase)}>
                    <Icono className="size-4 shrink-0" aria-hidden />
                    {texto}
                  </span>
                );
              })}
            </div>
          ))}

        {fila("Debes saber", (m, i) => resultados?.[i].debesSaber ?? m.debesSaber ?? "—")}

        {mascotas.map((m) => (
          <Link
            key={m.id}
            href={`/mascota/${m.id}`}
            className={cn(buttonVariants({ variant: "outline" }), "mt-2 w-full")}
          >
            Ver ficha
          </Link>
        ))}
      </div>
    </main>
  );
}
