"use client";

import { useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { supabase } from "./cliente";

export interface Sesion {
  usuario: User | null;
  cargando: boolean;
}

/** Quién inició sesión; se actualiza al entrar o salir, también desde otra pestaña. */
export function useSesion(): Sesion {
  const [sesion, setSesion] = useState<Sesion>({ usuario: null, cargando: true });

  useEffect(() => {
    // Avisa de inmediato con la sesión guardada (INITIAL_SESSION) y luego de cada cambio.
    const { data } = supabase().auth.onAuthStateChange((_evento, s) => {
      setSesion({ usuario: s?.user ?? null, cargando: false });
    });
    return () => data.subscription.unsubscribe();
  }, []);

  return sesion;
}

/** Albergues que atiende la cuenta; vacío si es una persona que adopta. */
export function useMisAlbergues(usuario: User | null): { albergues: string[]; cargando: boolean } {
  const [estado, setEstado] = useState<{ de: string | null; albergues: string[] }>({ de: null, albergues: [] });
  const id = usuario?.id ?? null;

  useEffect(() => {
    if (!id) return;
    let vigente = true;
    supabase()
      .from("miembros_albergue")
      .select("albergue_id")
      .then(({ data }) => {
        if (vigente) setEstado({ de: id, albergues: (data ?? []).map((f) => f.albergue_id as string) });
      });
    return () => {
      vigente = false;
    };
  }, [id]);

  if (!id) return { albergues: [], cargando: false };
  return { albergues: estado.de === id ? estado.albergues : [], cargando: estado.de !== id };
}

export function salir() {
  return supabase().auth.signOut();
}
