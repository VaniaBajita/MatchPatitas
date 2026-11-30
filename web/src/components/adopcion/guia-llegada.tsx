import { Home, ShoppingBag, Sun } from "lucide-react";
import type { Especie } from "@/lib/matching/tipos";

const GUIA: Record<Especie, { comprar: string[]; casa: string[]; primeros: string[] }> = {
  perro: {
    comprar: [
      "Cama, platos para comida y agua",
      "El mismo alimento que comía en el albergue, para cambiarlo de a poco",
      "Collar con placa de identificación y correa",
      "Juguetes para morder",
    ],
    casa: [
      "Guarda cables, productos de limpieza y plantas tóxicas",
      "Define dónde dormirá y dónde hará sus necesidades",
    ],
    primeros: [
      "Horarios fijos de comida y paseos desde el primer día",
      "Paciencia: puede tardar semanas en sentirse en casa",
      "Una visita al veterinario durante la primera semana",
    ],
  },
  gato: {
    comprar: [
      "Arenero con arena, rascador y cama",
      "Platos para comida y agua, y su mismo alimento",
      "Una transportadora para el viaje y el veterinario",
    ],
    casa: [
      "Mallas en ventanas y balcones: las caídas son de los accidentes más frecuentes",
      "Guarda hilos, ligas y plantas tóxicas",
    ],
    primeros: [
      "Empieza en un cuarto tranquilo y deja que explore a su ritmo",
      "No lo obligues a dejarse cargar",
      "Una visita al veterinario durante la primera semana",
    ],
  },
  conejo: {
    comprar: [
      "Un corral o jaula amplia con escondite",
      "Heno fresco sin límite, bebedero y verduras frescas",
      "Una transportadora",
    ],
    casa: [
      "Protege los cables: los conejos los muerden",
      "Prepara una zona segura para que salga varias horas al día",
    ],
    primeros: [
      "Cárgalo poco al principio y mantén la casa en calma",
      "Busca un veterinario que atienda conejos",
    ],
  },
};

const SECCIONES = [
  { clave: "comprar", titulo: "Antes de que llegue", icono: ShoppingBag },
  { clave: "casa", titulo: "Prepara tu casa", icono: Home },
  { clave: "primeros", titulo: "Los primeros días", icono: Sun },
] as const;

export function GuiaLlegada({ especie, nombre }: { especie: Especie; nombre: string }) {
  const guia = GUIA[especie];
  return (
    <section aria-labelledby="titulo-guia" className="flex flex-col gap-4 rounded-3xl bg-secondary p-5">
      <h3 id="titulo-guia" className="text-lg font-bold">
        Prepárate para llevar a {nombre} a casa
      </h3>
      <div className="grid gap-4 md:grid-cols-3">
        {SECCIONES.map(({ clave, titulo, icono: Icono }) => (
          <div key={clave} className="flex flex-col gap-2 rounded-2xl bg-card p-4">
            <h4 className="flex items-center gap-2 font-bold">
              <Icono className="size-5 text-primary" aria-hidden />
              {titulo}
            </h4>
            <ul className="flex list-disc flex-col gap-1 pl-5">
              {guia[clave].map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}

export const COMPROMISO = [
  "Darle alimento, agua, abrigo y atención veterinaria toda su vida.",
  "Mantener sus vacunas al día y esterilizarlo cuando corresponda.",
  "Nunca abandonarlo: si algún día no puedo tenerlo, aviso a MatchPatitas para una devolución asistida.",
  "Responder los check-ins del seguimiento de 90 días.",
  "Tratarlo con respeto: sin maltrato ni encierro permanente.",
];
