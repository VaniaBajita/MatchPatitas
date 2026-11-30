"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronDown, ClipboardList, Heart, LogIn, LogOut, UserRound } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { salir, useMisAlbergues, useSesion } from "@/lib/supabase/sesion";
import { cn } from "@/lib/utils";

/** «Ingresar», o el menú de la cuenta con sus pantallas y la salida. */
export function Cuenta() {
  const router = useRouter();
  const { usuario, cargando } = useSesion();
  const { albergues } = useMisAlbergues(usuario);

  if (cargando) return null;
  if (!usuario) {
    return (
      <Link href="/ingresar" className={buttonVariants({ variant: "ghost" })}>
        <LogIn data-icon="inline-start" aria-hidden />
        Ingresar
      </Link>
    );
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="ghost" />}>
        <UserRound data-icon="inline-start" aria-hidden />
        Mi cuenta
        <ChevronDown data-icon="inline-end" aria-hidden />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuGroup>
          <DropdownMenuLabel className="truncate">{usuario.email}</DropdownMenuLabel>
          <DropdownMenuItem className="py-2 text-base" onClick={() => router.push("/mis-adopciones")}>
            <Heart aria-hidden />
            Mis adopciones
          </DropdownMenuItem>
          {albergues.length > 0 && (
            <DropdownMenuItem className="py-2 text-base" onClick={() => router.push("/panel")}>
              <ClipboardList aria-hidden />
              Panel del albergue
            </DropdownMenuItem>
          )}
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem className="py-2 text-base" onClick={() => salir()}>
          <LogOut aria-hidden />
          Salir
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/** Lo mismo, como lista para el menú del celular. */
export function CuentaEnMenu({ alElegir }: { alElegir: () => void }) {
  const { usuario, cargando } = useSesion();
  const { albergues } = useMisAlbergues(usuario);
  const clase = cn(buttonVariants({ variant: "ghost" }), "w-full justify-start");

  if (cargando) return null;
  if (!usuario) {
    return (
      <li>
        <Link href="/ingresar" onClick={alElegir} className={clase}>
          <LogIn data-icon="inline-start" aria-hidden />
          Ingresar
        </Link>
      </li>
    );
  }

  return (
    <>
      <li>
        <Link href="/mis-adopciones" onClick={alElegir} className={clase}>
          <Heart data-icon="inline-start" aria-hidden />
          Mis adopciones
        </Link>
      </li>
      {albergues.length > 0 && (
        <li>
          <Link href="/panel" onClick={alElegir} className={clase}>
            <ClipboardList data-icon="inline-start" aria-hidden />
            Panel del albergue
          </Link>
        </li>
      )}
      <li>
        <button
          type="button"
          onClick={() => {
            salir();
            alElegir();
          }}
          className={clase}
        >
          <LogOut data-icon="inline-start" aria-hidden />
          Salir
        </button>
      </li>
    </>
  );
}
