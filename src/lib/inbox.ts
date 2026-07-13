import { type Slice } from ".";
import { z } from "zod";

export const MessageSchema = z.object({
  id: z.string(),
  sender_id: z.string(),
  content: z.string(),
  ts: z.number(),
  read: z.number().optional(),
});

export type Message = z.infer<typeof MessageSchema>;

export interface InboxSlice {
  messages: Message[];
  fetchMessages: (page?: number) => Promise<void>;
  setRead: (id: string) => Promise<void>;
}

export const createInboxSlice: Slice<InboxSlice> = (set, get) => ({
  messages: [],
  fetchMessages: async (page = 1) => {
    try {
      if (!get().token) throw new Error("Not authenticated");
      const res = await fetch(`${get().serverUrl}/inbox?page=${page}`, {
        headers: { Authorization: `Bearer ${get().token}` },
      });
      if (!res.ok) throw new Error("Failed to fetch inbox");
      const data = await res.json();
      set((s) => { s.messages = data.messages || []; });
    } catch (e) {
      throw e;
    }
  },
  setRead: async (id: string) => {
    try {
      if (!get().token) throw new Error("Not authenticated");
      await fetch(`${get().serverUrl}/inbox`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${get().token}` },
        body: JSON.stringify({ message_id: id }),
      });
      set((s) => { s.messages = s.messages.map(m => m.id === id ? { ...m, read: 1 } : m); });
    } catch (e) {
      throw e;
    }
  },
  sendMessage: async (recipient: string, content: string) => {
    try {
      if (!get().token) throw new Error("Not authenticated");
      const res = await fetch(`${get().serverUrl}/inbox`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${get().token}` },
        body: JSON.stringify({ recipient, content }),
      });
      if (!res.ok) throw new Error("Failed to send message");
      return true;
    } catch (e) { throw e; }
  },
  deleteMessage: async (id: string) => {
    try {
      if (!get().token) throw new Error("Not authenticated");
      const res = await fetch(`${get().serverUrl}/inbox`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${get().token}` },
        body: JSON.stringify({ messageId: id }),
      });
      if (!res.ok) throw new Error("Failed to delete message");
      set((s) => { s.messages = s.messages.filter(m => m.id !== id); });
      return true;
    } catch (e) { throw e; }
  },
});
