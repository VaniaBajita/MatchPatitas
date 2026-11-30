"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { CuentaEnMenu } from "@/components/sitio/cuenta";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function MenuMovil({ enlaces }: { enlaces: { href: string; texto: string }[] }) {
  const [abierto, setAbierto] = useState(false);
  const cerrar = () => setAbierto(false);

  return (
    <div className="lg:hidden">
      <Button
        variant="ghost"
        size="icon"
        aria-label={abierto ? "Cerrar menú" : "Abrir menú"}
        aria-expanded={abierto}
        aria-controls="menu-movil"
        onClick={() => setAbierto(!abierto)}
      >
        {abierto ? <X aria-hidden /> : <Menu aria-hidden />}
      </Button>
      {abierto && (
        <nav id="menu-movil" aria-label="Principal" className="absolute inset-x-0 top-full border-b bg-background px-4 py-3 shadow-lg">
          <ul className="mx-auto flex max-w-6xl flex-col gap-1">
            {enlaces.map(({ href, texto }) => (
              <li key={href}>
                <Link href={href} onClick={cerrar} className={cn(buttonVariants({ variant: "ghost" }), "w-full justify-start")}>
                  {texto}
                </Link>
              </li>
            ))}
            <CuentaEnMenu alElegir={cerrar} />
            <li>
              <Link href="/chat" onClick={cerrar} className={cn(buttonVariants({ variant: "cta" }), "mt-2 w-full")}>
                Encontrar mi match
              </Link>
            </li>
          </ul>
        </nav>
      )}
    </div>
  );
}
