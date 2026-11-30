import { createClient, type SupabaseClient } from "@supabase/supabase-js";

// Todo el acceso a Supabase ocurre en el navegador, con la publishable key y la
// sesión de la persona: lo que puede ver y cambiar lo decide RLS en la base.

let instancia: SupabaseClient | undefined;

export function supabase(): SupabaseClient {
  instancia ??= createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
  );
  return instancia;
}
