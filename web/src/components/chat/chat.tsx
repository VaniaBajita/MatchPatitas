"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { ListChecks, RotateCcw, SendHorizontal, Sparkles } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { BarraProgreso } from "@/components/chat/barra-progreso";
import { Resultados } from "@/components/chat/resultados";
import { TarjetaRecomendacion } from "@/components/chat/tarjeta-recomendacion";
import { TarjetaValoracion } from "@/components/chat/tarjeta-valoracion";
import {
  INICIAL,
  MAX_COMPARAR,
  cargarEstado,
  guardarEstado,
  type Burbuja,
} from "@/lib/chat/almacen";
import {
  CAMPOS,
  conDato,
  estaCompleto,
  opcionesDe,
  type Campo,
  type Opcion,
  type PerfilParcial,
} from "@/lib/chat/campos";
import type { MensajeChat, RespuestaChat, TipoPregunta, Valoracion } from "@/lib/chat/esquema";
import {
  APERTURA,
  apertura,
  aplicarConfirmacion,
  aplicarRespuesta,
  respuestasSinAnotar,
  siguiente,
} from "@/lib/chat/turno";
import { MASCOTAS } from "@/lib/catalogo/demo";
import { rankear } from "@/lib/matching/motor";
import { cn } from "@/lib/utils";

/** La conversación entera: la IA revisa todo para no volver a preguntar lo ya respondido. */
const MENSAJES_A_ENVIAR = 60;
/** Lo que acepta la API por mensaje y por conversación. */
const LARGO_MENSAJE = 800;
const MENSAJES_VALORACION = 80;
/** Si la IA está ocupada (tope por minuto del nivel gratuito), se reintenta. */
const INTENTOS_VALORACION = 3;
const ESPERA_REINTENTO_MS = 20_000;

const ETIQUETA_TIPO: Partial<Record<TipoPregunta, string>> = {
  propia: "Pregunta de la IA",
  seguimiento: "La IA profundiza",
};

function aMensajes(burbujas: Burbuja[]): MensajeChat[] {
  return burbujas.map(({ autor, texto }) => ({ autor, texto: texto.slice(0, LARGO_MENSAJE) }));
}

export function Chat() {
  const [estado, setEstado] = useState(cargarEstado);
  const [texto, setTexto] = useState("");
  const [pensando, setPensando] = useState(false);
  const [iaOcupada, setIaOcupada] = useState(false);
  const final = useRef<HTMLDivElement>(null);
  const inicioResultados = useRef<HTMLDivElement>(null);
  const valoracionPedida = useRef(false);

  const { empezado, burbujas, perfil, comparar, porConfirmar, valoracion } = estado;
  const completo = estaCompleto(perfil);
  const ranking = estaCompleto(perfil) ? rankear(perfil, MASCOTAS) : null;
  const confirmando = porConfirmar.length > 0;
  const ultima = burbujas.at(-1);
  const enApertura = ultima?.texto === APERTURA;
  const campoActual = !completo && !confirmando && ultima?.autor === "asistente" ? ultima.campo : undefined;
  // Si la IA ya sacó ese dato del texto, no se repiten sus botones.
  const pendiente = campoActual && perfil[campoActual] === undefined ? campoActual : undefined;
  const abierta = pendiente !== undefined && CAMPOS[pendiente].abierta === true;
  const conBotones = pendiente !== undefined && (!abierta || ultima?.conOpciones === true);
  const recomendada = valoracion?.recomendacion
    ? ranking?.resultados.find((r) => r.mascota.id === valoracion.recomendacion?.mascotaId)
    : undefined;

  useEffect(() => {
    guardarEstado(estado);
  }, [estado]);

  // Durante el test se sigue la conversación hacia abajo; al terminar se va al
  // comienzo de los resultados, no al final de la lista.
  useEffect(() => {
    if (!completo) final.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [burbujas.length, pensando, completo]);

  useEffect(() => {
    if (completo) inicioResultados.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [completo]);

  // La valoración y la recomendación de la IA se piden una sola vez, al
  // completar el test; si la IA está ocupada, se reintenta un par de veces.
  useEffect(() => {
    if (!completo || valoracion !== undefined || valoracionPedida.current) return;
    valoracionPedida.current = true;
    const cuerpo = JSON.stringify({ mensajes: aMensajes(burbujas.slice(-MENSAJES_VALORACION)), perfil });
    const pedir = (intento: number) =>
      fetch("/api/valoracion", { method: "POST", headers: { "Content-Type": "application/json" }, body: cuerpo })
        .then((res) => (res.ok ? res.json() : { valoracion: null }))
        .catch(() => ({ valoracion: null }))
        .then((datos: { valoracion: Valoracion | null; reintentar?: boolean }) => {
          if (!datos.valoracion && datos.reintentar && intento < INTENTOS_VALORACION) {
            setIaOcupada(true);
            setTimeout(() => pedir(intento + 1), ESPERA_REINTENTO_MS);
            return;
          }
          setIaOcupada(false);
          setEstado((e) => ({ ...e, valoracion: datos.valoracion ?? null }));
        });
    pedir(1);
  }, [completo, valoracion, burbujas, perfil]);

  function empezar() {
    setEstado({ ...INICIAL, empezado: true, burbujas: [apertura()] });
  }

  function alternarComparar(id: string) {
    setEstado((e) => {
      if (e.comparar.includes(id)) return { ...e, comparar: e.comparar.filter((x) => x !== id) };
      return e.comparar.length < MAX_COMPARAR ? { ...e, comparar: [...e.comparar, id] } : e;
    });
  }

  function reiniciar() {
    if (window.confirm("¿Quieres empezar el test de nuevo? Se borrarán tus respuestas.")) {
      valoracionPedida.current = false;
      setEstado(INICIAL);
      window.scrollTo({ top: 0 });
    }
  }

  /** Para quien prefiere no escribir: pasa al cuestionario con botones. */
  function usarOpciones() {
    setEstado((e) => ({ ...e, burbujas: [...e.burbujas, siguiente(e.perfil)] }));
  }

  async function pedirTurno(conversacion: Burbuja[], perfilActual: PerfilParcial, porBoton: boolean) {
    setPensando(true);
    let respuesta: RespuestaChat = { modo: "guion" };
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mensajes: aMensajes(conversacion.slice(-MENSAJES_A_ENVIAR)),
          perfil: perfilActual,
          propiasHechas: conversacion
            .filter((b) => b.tipo === "propia")
            .map((b) => b.texto.slice(0, LARGO_MENSAJE)),
          respondidos: respuestasSinAnotar(conversacion, perfilActual).map((r) => ({
            ...r,
            respuesta: r.respuesta.slice(0, LARGO_MENSAJE),
          })),
        }),
      });
      if (res.ok) respuesta = await res.json();
    } catch {
      // Sin conexión: se sigue con botones.
    }
    setEstado((e) => aplicarRespuesta(e, respuesta, porBoton));
    setPensando(false);
  }

  async function elegir(campo: Campo, opcion: Opcion<Campo>) {
    const nuevo = conDato(perfil, campo, opcion.valor);
    const conRespuesta: Burbuja[] = [...burbujas, { autor: "persona", texto: opcion.etiqueta }];
    // Con el último dato no hace falta la IA: se cierra y se muestran los resultados.
    if (estaCompleto(nuevo)) {
      setEstado({ ...estado, perfil: nuevo, burbujas: [...conRespuesta, siguiente(nuevo)] });
      return;
    }
    // La IA conduce también tras un botón: comenta y elige el siguiente tema.
    setEstado({ ...estado, perfil: nuevo, burbujas: conRespuesta });
    await pedirTurno(conRespuesta, nuevo, true);
  }

  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const mensaje = texto.trim();
    if (!mensaje || pensando) return;

    const conMensaje: Burbuja[] = [...burbujas, { autor: "persona", texto: mensaje }];
    setEstado({ ...estado, burbujas: conMensaje });
    setTexto("");
    await pedirTurno(conMensaje, perfil, false);
  }

  function confirmar(esCorrecto: boolean) {
    setEstado((e) => aplicarConfirmacion(e, esCorrecto));
  }

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-10 border-b bg-background/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-2">
          <Link href="/" aria-label="MatchPatitas, ir a la portada">
            <Image src="/logo-matchpatitas.jpg" alt="" width={658} height={494} priority className="h-12 w-auto mix-blend-multiply" />
          </Link>
          {empezado && (
            <Button variant="ghost" onClick={reiniciar}>
              <RotateCcw data-icon="inline-start" aria-hidden />
              Empezar de nuevo
            </Button>
          )}
        </div>
        {empezado && (
          <div className="mx-auto max-w-6xl px-4 pb-3 lg:hidden">
            <BarraProgreso perfil={perfil} />
          </div>
        )}
      </header>

      {!empezado ? (
        <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col px-4">
          <Bienvenida alEmpezar={empezar} />
        </main>
      ) : (
        <div className="mx-auto grid w-full max-w-6xl flex-1 lg:grid-cols-[15rem_1fr] lg:gap-10 lg:px-4">
          <aside className="hidden lg:block">
            <div className="sticky top-24 flex flex-col gap-5 py-6">
              <h2 className="font-bold">Tu avance</h2>
              <BarraProgreso perfil={perfil} vertical />
              <p className="text-sm text-muted-foreground">
                Cuéntale a la IA con tus palabras: entiende respuestas largas y elige qué preguntarte después.
              </p>
            </div>
          </aside>

          <div className="flex min-w-0 flex-col">
            <main className="flex flex-1 flex-col gap-3 px-4 py-4 lg:px-0 lg:py-6">
              <div className="flex flex-col gap-3" aria-live="polite">
                {burbujas.map((burbuja, i) => (
                  <Mensaje key={i} burbuja={burbuja} />
                ))}
                {pensando && (
                  <p className="max-w-[85%] self-start rounded-2xl rounded-tl-sm bg-secondary px-4 py-2.5 text-secondary-foreground">
                    <span className="animate-pulse">Escribiendo…</span>
                  </p>
                )}
              </div>

              {enApertura && !pensando && (
                <Button variant="ghost" className="self-start" onClick={usarOpciones}>
                  <ListChecks data-icon="inline-start" aria-hidden />
                  Prefiero responder con opciones
                </Button>
              )}

              {confirmando && !pensando && (
                <div className="flex flex-wrap gap-2">
                  <Button variant="outline" className="rounded-full" onClick={() => confirmar(true)}>
                    Sí, es así
                  </Button>
                  <Button variant="outline" className="rounded-full" onClick={() => confirmar(false)}>
                    No, no es así
                  </Button>
                </div>
              )}

              {pendiente && !pensando && (
                <>
                  {CAMPOS[pendiente].porQue && (
                    <details className="text-sm text-muted-foreground">
                      <summary className="cursor-pointer py-2">¿Por qué te pregunto esto?</summary>
                      <p>{CAMPOS[pendiente].porQue}</p>
                    </details>
                  )}
                  {conBotones && (
                    <div className="flex flex-wrap gap-2">
                      {opcionesDe(pendiente).map((opcion) => (
                        <Button
                          key={opcion.etiqueta}
                          variant="outline"
                          className="rounded-full"
                          onClick={() => elegir(pendiente, opcion)}
                        >
                          {opcion.etiqueta}
                        </Button>
                      ))}
                    </div>
                  )}
                </>
              )}

              {ranking && (
                <div ref={inicioResultados} className="flex scroll-mt-36 flex-col gap-4 pt-2">
                  {valoracion === undefined && (
                    <p className="flex items-center gap-2 rounded-3xl bg-card p-5 shadow-sm">
                      <Sparkles className="size-5 animate-pulse text-primary" aria-hidden />
                      {iaOcupada
                        ? "La IA está atendiendo a mucha gente; vuelvo a intentarlo en unos segundos…"
                        : "La IA está revisando tu conversación para recomendarte…"}
                    </p>
                  )}
                  {valoracion?.recomendacion && recomendada && (
                    <TarjetaRecomendacion
                      recomendacion={valoracion.recomendacion}
                      resultado={recomendada}
                      puedePostular={ranking.riesgo.nivel !== "grave"}
                    />
                  )}
                  {valoracion && <TarjetaValoracion valoracion={valoracion} />}
                  <Resultados ranking={ranking} comparar={comparar} alAlternarComparar={alternarComparar} />
                  <div className="flex flex-wrap gap-3 border-t pt-5">
                    <Button variant="outline" onClick={reiniciar}>
                      <RotateCcw data-icon="inline-start" aria-hidden />
                      Hacer el test de nuevo
                    </Button>
                    <Link href="/mascotas" className={buttonVariants({ variant: "ghost" })}>
                      Ver todas las mascotas
                    </Link>
                  </div>
                </div>
              )}
              <div ref={final} />
            </main>

            {!completo && !confirmando && (
              <form onSubmit={enviar} className="sticky bottom-0 flex gap-2 border-t bg-background px-4 py-3 lg:px-0">
                <Input
                  value={texto}
                  onChange={(e) => setTexto(e.target.value)}
                  placeholder={conBotones ? "O escribe tu respuesta…" : "Escribe tu respuesta…"}
                  aria-label="Tu respuesta"
                  // Sin esto el navegador sugiere lo que se escribió en tests anteriores.
                  autoComplete="off"
                  maxLength={500}
                  disabled={pensando}
                  className="h-11 text-base"
                />
                <Button type="submit" size="icon" aria-label="Enviar" disabled={pensando || !texto.trim()}>
                  <SendHorizontal aria-hidden />
                </Button>
              </form>
            )}

            {completo && comparar.length > 0 && (
              <div className="sticky bottom-0 flex items-center justify-between gap-3 border-t bg-background px-4 py-3 lg:px-0">
                <span>
                  {comparar.length} de {MAX_COMPARAR} para comparar
                </span>
                {comparar.length > 1 ? (
                  <Link href="/comparar" className={buttonVariants()}>
                    Comparar
                  </Link>
                ) : (
                  <span className="text-muted-foreground">Elige otra más</span>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

const CARAS = ["/mascotas/cachorro-1.jpg", "/mascotas/michi.jpg", "/mascotas/copito.jpg", "/mascotas/luna.jpg"];

function Bienvenida({ alEmpezar }: { alEmpezar: () => void }) {
  return (
    <div className="relative isolate flex flex-1 flex-col justify-center gap-5 py-10">
      <div aria-hidden className="absolute top-0 right-0 -z-10 size-64 rounded-full bg-cta/25 blur-3xl" />
      <div aria-hidden className="absolute bottom-10 left-0 -z-10 size-56 rounded-full bg-brand-green/15 blur-3xl" />
      <div className="flex -space-x-3">
        {CARAS.map((foto) => (
          <span key={foto} className="relative size-16 overflow-hidden rounded-full border-4 border-background shadow-md">
            <Image src={foto} alt="" fill sizes="64px" className="object-cover" />
          </span>
        ))}
      </div>
      <h1 className="text-4xl font-extrabold text-balance">Encontremos a tu mascota ideal</h1>
      <p className="text-lg">
        Conversa con nuestra IA sobre tu vida, tu hogar y tu forma de ser. Ella elige qué preguntarte, y al
        final te recomienda la mascota que mejor encaja contigo, sea de la especie que sea.
      </p>
      <p className="text-sm text-muted-foreground">
        Usamos tus respuestas solo para recomendarte mascotas, según la Ley 29733 de Protección de
        Datos Personales. Al empezar, aceptas este uso.
      </p>
      <Button variant="cta" size="lg" onClick={alEmpezar} className="self-start">
        Empezar el test
      </Button>
    </div>
  );
}

function Mensaje({ burbuja }: { burbuja: Burbuja }) {
  const esPersona = burbuja.autor === "persona";
  const etiqueta = burbuja.tipo ? ETIQUETA_TIPO[burbuja.tipo] : undefined;
  return (
    <div className={cn("flex max-w-[85%] flex-col gap-1", esPersona ? "self-end" : "self-start")}>
      {etiqueta && (
        <span className="flex items-center gap-1 text-xs font-bold text-primary">
          <Sparkles className="size-3.5" aria-hidden />
          {etiqueta}
        </span>
      )}
      <p
        className={cn(
          "rounded-2xl px-4 py-2.5",
          esPersona
            ? "rounded-tr-sm bg-primary text-primary-foreground"
            : "rounded-tl-sm bg-secondary text-secondary-foreground",
          etiqueta && "ring-2 ring-primary/30",
        )}
      >
        {burbuja.texto}
      </p>
    </div>
  );
}
