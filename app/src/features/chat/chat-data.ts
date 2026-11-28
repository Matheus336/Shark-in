export type ChatMessage = { id: string; text: string; time: string; mine: boolean };
export type Conversation = {
  id: string;
  name: string;
  subtitle: string;
  initials: string;
  tint: string;
  online: boolean;
  unread: number;
  time: string;
  preview: string;
  messages?: ChatMessage[];
};

export function getInitials(name: string) {
  return name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase();
}

export function formatChatTime(value?: string | null) {
  if (!value) return "";
  return new Date(value).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
}
