export type Message = {
  id: string;
  sender: "user" | "character";
  text: string;
  time: string;
  status?: "pending" | "sent" | "delivered" | "read";
  replyTo?: string;
};

export type Character = {
  id: string;
  name: string;
  avatar: string;
  role: string;
  about: string;
  online: boolean;
  messages: Message[];
  kind: "character" | "group";
  members?: string[];
};
