"use client";

import { useState } from "react";
import Link from "next/link";
import { Button, buttonVariants } from "@/components/ui/button";
import { AnilloMatch } from "@/components/mascotas/anillo-match";
import { FotoMascota } from "@/components/mascotas/foto-mascota";
import { cargarEstado } from "@/lib/chat/almacen";
import { estaCompleto } from "@/lib/chat/campos";
import { MASCOTAS } from "@/lib/catalogo/demo";
import { ENERGIA, ESPECIE, GRUPO_EDAD, TAMANO, edadTexto } from "@/lib/catalogo/formato";
import { grupoEdad } from "@/lib/matching/factores";
import { rankear } from "@/lib/matching/motor";
import type { Especie, GrupoEdad, Tamano } from "@/lib/matching/tipos";

const TODOS = "todos";
const DISTRITOS = [...new Set(MASCOTAS.map((m) => m.albergue.distrito))].sort();

export function Catalogo() {
  const [{ perfil }] = useState(cargarEstado);
  const [especie, setEspecie] = useState<Especie | typeof TODOS>(TODOS);
  const [tamano, setTamano] = useState<Tamano | typeof TODOS>(TODOS);
  const [edad, setEdad] = useState<GrupoEdad | typeof TODOS>(TODOS);
  const [distrito, setDistrito] = useState(TODOS);

  // Con el test hecho, cada mascota muestra su % y la lista va de mayor a menor.
  // Las que el test excluye (alergia, especie no buscada) quedan sin % al final.
  const matches = estaCompleto(perfil)
    ? new Map(rankear(perfil, MASCOTAS).resultados.map((r) => [r.mascota.id, r]))
    : null;

  const lista = MASCOTAS.filter(
    (m) =>
      (especie === TODOS || m.especie === especie) &&
      (tamano === TODOS || m.tamanoAdulto === tamano) &&
      (edad === TODOS || grupoEdad(m.edadMeses) === edad) &&
      (distrito === TODOS || m.albergue.distrito === distrito),
  ).sort((a, b) => (matches?.get(b.id)?.porcentaje ?? -1) - (matches?.get(a.id)?.porcentaje ?? -1));

  const hayFiltros = [especie, tamano, edad, distrito].some((f) => f !== TODOS);

  function quitarFiltros() {
    setEspecie(TODOS);
    setTamano(TODOS);
    setEdad(TODOS);
    setDistrito(TODOS);
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end gap-3">
        <Selector
          etiqueta="Especie"
          valor={especie}
          alCambiar={setEspecie}
          opciones={[[TODOS, "Todas"], ["perro", "Perros"], ["gato", "Gatos"], ["conejo", "Conejos"]]}
        />
        <Selector
          etiqueta="Tamaño adulto"
          valor={tamano}
          alCambiar={setTamano}
          opciones={[[TODOS, "Todos"], ...(Object.entries(TAMANO) as [Tamano, string][])]}
        />
        <Selector
          etiqueta="Edad"
          valor={edad}
          alCambiar={setEdad}
          opciones={[[TODOS, "Todas"], ...(Object.entries(GRUPO_EDAD) as [GrupoEdad, string][])]}
        />
        <Selector
          etiqueta="Distrito"
          valor={distrito}
          alCambiar={setDistrito}
          opciones={[[TODOS, "Todos"], ...DISTRITOS.map((d): [string, string] => [d, d])]}
        />
        {hayFiltros && (
          <Button variant="ghost" onClick={quitarFiltros}>
            Quitar filtros
          </Button>
        )}
      </div>

      {!matches && (
        <div className="flex flex-col gap-3 rounded-3xl bg-naranja-suave p-5 sm:flex-row sm:items-center sm:justify-between">
          <p>Haz el test y te mostramos tu porcentaje de compatibilidad con cada una.</p>
          <Link href="/chat" className={buttonVariants({ variant: "cta" })}>
            Ver mi compatibilidad
          </Link>
        </div>
      )}

      <p className="text-muted-foreground" aria-live="polite">
        {lista.length === 1 ? "1 mascota" : `${lista.length} mascotas`}
      </p>

      {lista.length === 0 ? (
        <p className="py-10 text-center">No hay mascotas con esos filtros.</p>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {lista.map((mascota) => {
            const match = matches?.get(mascota.id);
            return (
              <li key={mascota.id}>
                <Link
                  href={`/mascota/${mascota.id}`}
                  className="group flex h-full flex-col overflow-hidden rounded-3xl bg-card shadow-sm transition duration-300 hover:-translate-y-1.5 hover:shadow-xl"
                >
                  <FotoMascota
                    mascota={mascota}
                    sizes="(min-width: 1280px) 280px, (min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                    className="aspect-[4/3] w-full"
                  />
                  <div className="flex flex-1 items-start justify-between gap-3 p-4">
                    <div className="flex flex-col gap-1">
                      <p className="text-lg font-bold">{mascota.nombre}</p>
                      <p className="text-muted-foreground">
                        {ESPECIE[mascota.especie]} · {edadTexto(mascota.edadMeses)}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {mascota.albergue.distrito} · Energía {ENERGIA[mascota.energia].toLowerCase()}
                      </p>
                    </div>
                    {match && <AnilloMatch porcentaje={match.porcentaje} buenMatch={match.buenMatch} />}
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

function Selector<T extends string>({
  etiqueta,
  valor,
  opciones,
  alCambiar,
}: {
  etiqueta: string;
  valor: T;
  opciones: [T, string][];
  alCambiar: (valor: T) => void;
}) {
  return (
    <label className="flex flex-col gap-1 text-sm font-medium">
      {etiqueta}
      <select
        value={valor}
        onChange={(e) => alCambiar(e.target.value as T)}
        className="h-11 min-w-36 rounded-lg border border-input bg-background px-3 text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        {opciones.map(([v, texto]) => (
          <option key={v} value={v}>
            {texto}
          </option>
        ))}
      </select>
    </label>
  );
}
