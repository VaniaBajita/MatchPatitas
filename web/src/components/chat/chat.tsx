"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { RotateCcw, SendHorizontal, Sparkles } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { BarraProgreso } from "@/components/chat/barra-progreso";
import { Resultados } from "@/components/chat/resultados";
import { TarjetaValoracion } from "@/components/chat/tarjeta-valoracion";
import {
  INICIAL,
  MAX_COMPARAR,
  cargarEstado,
  contarPropias,
  guardarEstado,
  type Burbuja,
} from "@/lib/chat/almacen";
import {
  CAMPOS,
  MAX_PREGUNTAS_PROPIAS,
  bloqueCompleto,
  conDato,
  estaCompleto,
  opcionesDe,
  type Bloque,
  type Campo,
  type Opcion,
  type PerfilParcial,
} from "@/lib/chat/campos";
import type { MensajeChat, RespuestaChat, TipoPregunta, Valoracion } from "@/lib/chat/esquema";
import { aplicarConfirmacion, aplicarRespuesta, siguiente } from "@/lib/chat/turno";
import { cn } from "@/lib/utils";

/** La IA ve solo los últimos mensajes; no hace falta mandar más. */
const MENSAJES_A_ENVIAR = 20;
/** Lo que acepta la API por mensaje y por conversación. */
const LARGO_MENSAJE = 800;
const MENSAJES_VALORACION = 80;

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
  const final = useRef<HTMLDivElement>(null);
  const valoracionPedida = useRef(false);

  const { empezado, burbujas, perfil, comparar, porConfirmar, valoracion } = estado;
  const completo = estaCompleto(perfil);
  const confirmando = porConfirmar.length > 0;
  const ultima = burbujas.at(-1);
  const campoActual = !completo && !confirmando && ultima?.autor === "asistente" ? ultima.campo : undefined;
  // Si la IA ya sacó ese dato del texto, no se repiten sus botones.
  const pendiente = campoActual && perfil[campoActual] === undefined ? campoActual : undefined;
  const abierta = pendiente !== undefined && CAMPOS[pendiente].abierta === true;
  const conBotones = pendiente !== undefined && (!abierta || ultima?.conOpciones === true);

  useEffect(() => {
    guardarEstado(estado);
  }, [estado]);

  useEffect(() => {
    final.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [burbujas.length, pensando, valoracion]);

  // La valoración de la IA se pide una sola vez, al completar el test.
  useEffect(() => {
    if (!completo || valoracion !== undefined || valoracionPedida.current) return;
    valoracionPedida.current = true;
    fetch("/api/valoracion", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mensajes: aMensajes(burbujas.slice(-MENSAJES_VALORACION)), perfil }),
    })
      .then((res) => (res.ok ? res.json() : { valoracion: null }))
      .catch(() => ({ valoracion: null }))
      .then((datos: { valoracion: Valoracion | null }) =>
        setEstado((e) => ({ ...e, valoracion: datos.valoracion ?? null })),
      );
  }, [completo, valoracion, burbujas, perfil]);

  function empezar() {
    setEstado({ ...INICIAL, empezado: true, burbujas: [siguiente({})] });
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
    }
  }

  async function pedirTurno(conversacion: Burbuja[], perfilActual: PerfilParcial, cierreDeBloque: Bloque | null) {
    setPensando(true);
    let respuesta: RespuestaChat = { modo: "guion" };
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mensajes: aMensajes(conversacion.slice(-MENSAJES_A_ENVIAR)),
          perfil: perfilActual,
          propiasHechas: conversacion.filter((b) => b.tipo === "propia").map((b) => b.texto.slice(0, LARGO_MENSAJE)),
          cierreDeBloque,
        }),
      });
      if (res.ok) respuesta = await res.json();
    } catch {
      // Sin conexión: se sigue con botones.
    }
    setEstado((e) => aplicarRespuesta(e, respuesta, cierreDeBloque !== null));
    setPensando(false);
  }

  async function elegir(campo: Campo, opcion: Opcion<Campo>) {
    const nuevo = conDato(perfil, campo, opcion.valor);
    const conRespuesta: Burbuja[] = [...burbujas, { autor: "persona", texto: opcion.etiqueta }];
    const bloque = CAMPOS[campo].bloque;
    // Al cerrar un bloque con botones la IA toma la palabra: comenta y puede
    // hacer una pregunta propia mientras le queden.
    const cierraBloque =
      bloqueCompleto(nuevo, bloque) &&
      !estaCompleto(nuevo) &&
      contarPropias(burbujas) < MAX_PREGUNTAS_PROPIAS;

    if (!cierraBloque) {
      setEstado({ ...estado, perfil: nuevo, burbujas: [...conRespuesta, siguiente(nuevo)] });
      return;
    }
    setEstado({ ...estado, perfil: nuevo, burbujas: conRespuesta });
    await pedirTurno(conRespuesta, nuevo, bloque);
  }

  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const mensaje = texto.trim();
    if (!mensaje || pensando) return;

    const conMensaje: Burbuja[] = [...burbujas, { autor: "persona", texto: mensaje }];
    setEstado({ ...estado, burbujas: conMensaje });
    setTexto("");
    await pedirTurno(conMensaje, perfil, null);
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
                Puedes responder con los botones o con tus palabras: la IA entiende respuestas largas.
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

              {completo && valoracion === undefined && (
                <p className="flex items-center gap-2 rounded-3xl bg-card p-5 shadow-sm">
                  <Sparkles className="size-5 animate-pulse text-primary" aria-hidden />
                  La IA está preparando tu valoración…
                </p>
              )}
              {completo && valoracion && <TarjetaValoracion valoracion={valoracion} />}

              {completo && (
                <Resultados perfil={perfil} comparar={comparar} alAlternarComparar={alternarComparar} />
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
        Te haré unas preguntas sobre tu hogar, tu rutina, tu forma de ser, tu experiencia y tu
        presupuesto. Toma unos minutos, y puedes responder con los botones o escribiendo.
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
