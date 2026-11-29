/** Pantalla de carga con siluetas en vez de un spinner. */
export function Silueta() {
  return (
    <div aria-busy="true" aria-label="Cargando" className="mx-auto flex w-full max-w-2xl flex-col gap-3 px-4 py-6">
      <div className="h-10 w-32 animate-pulse rounded-lg bg-muted" />
      <div className="h-6 w-3/4 animate-pulse rounded-lg bg-muted" />
      <div className="h-6 w-2/3 animate-pulse rounded-lg bg-muted" />
      <div className="h-12 w-48 animate-pulse rounded-lg bg-muted" />
    </div>
  );
}
