import { Encabezado } from "@/components/sitio/encabezado";
import { Pie } from "@/components/sitio/pie";

export default function LayoutSitio({ children }: LayoutProps<"/">) {
  return (
    <>
      <Encabezado />
      <div className="flex flex-1 flex-col">{children}</div>
      <Pie />
    </>
  );
}
