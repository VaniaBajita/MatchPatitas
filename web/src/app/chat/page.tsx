import type { Metadata } from "next";
import { ChatCliente } from "@/components/chat/chat-cliente";

export const metadata: Metadata = {
  title: "Encuentra tu mascota ideal · MatchPatitas",
};

export default function PaginaChat() {
  return <ChatCliente />;
}
