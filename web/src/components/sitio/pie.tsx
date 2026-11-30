import Image from "next/image";
import Link from "next/link";
import { Coffee } from "lucide-react";

const COLUMNAS = [
  {
    titulo: "Adoptar",
    enlaces: [
      { href: "/chat", texto: "Hacer el test" },
      { href: "/mascotas", texto: "Ver mascotas" },
      { href: "/#como-funciona", texto: "Cómo funciona" },
    ],
  },
  {
    titulo: "Después de adoptar",
    enlaces: [
      { href: "/mis-adopciones", texto: "Mis adopciones" },
      { href: "/#seguimiento", texto: "Seguimiento de 90 días" },
      { href: "/#teleconsulta", texto: "Teleconsulta y Plan" },
    ],
  },
  {
    titulo: "Albergues",
    enlaces: [
      { href: "/albergues#asociarse", texto: "Asociarse" },
      { href: "/albergues#registrar", texto: "Registrar mascotas" },
    ],
  },
];

export function Pie() {
  return (
    <footer className="bg-secondary">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:grid-cols-2 lg:grid-cols-4">
        <div className="flex flex-col gap-2">
          <p className="text-xl font-extrabold text-primary">MatchPatitas</p>
          <p className="text-muted-foreground">Adopta con la cabeza, no solo con el corazón.</p>
          <p className="text-sm text-muted-foreground">Síguenos en TikTok, Instagram y Facebook.</p>
          {/* Guiño para la exposición: el QR se abre solo si alguien lo busca. */}
          <details className="mt-2 self-start rounded-2xl bg-card p-3 shadow-sm">
            <summary className="flex cursor-pointer list-none items-center gap-2 font-bold text-primary [&::-webkit-details-marker]:hidden">
              <Coffee className="size-5" aria-hidden />
              ¿Te gustó? Invítanos un cafecito
            </summary>
            <Image
              src="/yape-matchpatitas.png"
              alt="Código QR de Yape para apoyar a MatchPatitas"
              width={1008}
              height={1347}
              sizes="240px"
              className="mt-3 w-60 rounded-xl"
            />
            <p className="mt-2 text-sm text-muted-foreground">Es voluntario: escanéalo con Yape.</p>
          </details>
        </div>
        {COLUMNAS.map(({ titulo, enlaces }) => (
          <div key={titulo} className="flex flex-col gap-2">
            <h2 className="font-bold">{titulo}</h2>
            <ul className="flex flex-col gap-1">
              {enlaces.map(({ href, texto }) => (
                <li key={href}>
                  <Link href={href} className="inline-block py-1 text-muted-foreground hover:text-foreground hover:underline">
                    {texto}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t">
        <p className="mx-auto max-w-6xl px-4 py-4 text-sm text-muted-foreground">
          © 2026 MatchPatitas · Tratamos tus datos según la Ley 29733 de Protección de Datos Personales.
        </p>
      </div>
    </footer>
  );
}
