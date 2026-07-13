import { type Slice } from ".";
import { z } from "zod";

export const GuildSchema = z.object({ uuid: z.string(), name: z.string(), description: z.string().optional() });
export type Guild = z.infer<typeof GuildSchema>;

export interface GuildsSlice {
  guilds: Guild[];
  fetchSubscribed: () => Promise<void>;
  createGuild: (name: string, description: string) => Promise<void>;
  editGuild: (guildId: string, name?: string, description?: string) => Promise<void>;
  deleteGuild: (guildId: string) => Promise<void>;
  joinGuild: (guildId: string) => Promise<void>;
  leaveGuild: (guildId: string) => Promise<void>;
  fetchGuildChannels: (guildId: string) => Promise<any>;
  postToGuild: (guildId: string, channelId: string, content: string) => Promise<any>;
  createChannel: (guildId: string, name: string, channelIdOverride?: string | null) => Promise<void>;
  deleteChannel: (guildId: string, channelId: string) => Promise<void>;
  editChannel: (guildId: string, channelId: string, name: string) => Promise<void>;
  createRole: (guildId: string, name: string, color?: string, permissions?: any) => Promise<void>;
  assignRole: (guildId: string, roleId: string, userId: string) => Promise<void>;
  setChannelPermissions: (guildId: string, channelId: string, roleId: string, permissions: any) => Promise<void>;
  fetchGuildPosts: (guildId: string, page?: number, channelId?: string | null) => Promise<any>;
  fetchGuildMembers: (guildId: string) => Promise<any>;
  listGuildRoles: (guildId: string) => Promise<any>;
  moderateKick: (guildId: string, userId: string, reason?: string) => Promise<void>;
  moderateBan: (guildId: string, userId: string, durationSeconds?: number, reason?: string) => Promise<void>;
  deleteGuildPost: (guildId: string, postId: number) => Promise<void>;
}

export const createGuildsSlice: Slice<GuildsSlice> = (set, get) => ({
  guilds: [],
  fetchSubscribed: async () => {
    try {
      if (!get().token) throw new Error("Not authenticated");
      const res = await fetch(`${get().serverUrl}/guilds/subscribed`, {
        headers: { Authorization: `Bearer ${get().token}` },
      });
      if (!res.ok) throw new Error("Failed to fetch guilds");
      const data = await res.json();
      set((s) => { s.guilds = data.guilds || []; });
    } catch (e) {
      throw e;
    }
  },
  createGuild: async (name: string, description: string) => {
    try {
      if (!get().token) throw new Error("Not authenticated");
      const res = await fetch(`${get().serverUrl}/guilds`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${get().token}` },
        body: JSON.stringify({ name, description }),
      });
      if (!res.ok) throw new Error("Failed to create guild");
      await get().fetchSubscribed();
    } catch (e) { throw e; }
  },
  joinGuild: async (guildId: string) => {
    try {
      if (!get().token) throw new Error("Not authenticated");
      const res = await fetch(`${get().serverUrl}/guild/${guildId}/join`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${get().token}` },
      });
      if (!res.ok) throw new Error("Failed to join guild");
      await get().fetchSubscribed();
    } catch (e) { throw e; }
  },
  leaveGuild: async (guildId: string) => {
    try {
      if (!get().token) throw new Error("Not authenticated");
      const res = await fetch(`${get().serverUrl}/guild/${guildId}/leave`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${get().token}` },
      });
      if (!res.ok) throw new Error("Failed to leave guild");
      await get().fetchSubscribed();
    } catch (e) { throw e; }
  },
  fetchGuildChannels: async (guildId: string) => {
    try {
      if (!get().token) throw new Error("Not authenticated");
      const res = await fetch(`${get().serverUrl}/guild/${guildId}/channels`, {
        headers: { Authorization: `Bearer ${get().token}` },
      });
      if (!res.ok) throw new Error("Failed to fetch channels");
      return await res.json();
    } catch (e) { throw e; }
  },
  postToGuild: async (guildId: string, channelId: string, content: string) => {
    try {
      if (!get().token) throw new Error("Not authenticated");
      const res = await fetch(`${get().serverUrl}/guild/${guildId}/${channelId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${get().token}` },
        body: JSON.stringify({ content }),
      });
      if (!res.ok) throw new Error("Failed to post to guild");
      return await res.json();
    } catch (e) { throw e; }
  },
  editGuild: async (guildId: string, name?: string, description?: string) => {
    try {
      if (!get().token) throw new Error("Not authenticated");
      const res = await fetch(`${get().serverUrl}/guild/${guildId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${get().token}` },
        body: JSON.stringify({ name, description }),
      });
      if (!res.ok) throw new Error("Failed to edit guild");
      await get().fetchSubscribed();
    } catch (e) { throw e; }
  },
  deleteGuild: async (guildId: string) => {
    try {
      if (!get().token) throw new Error("Not authenticated");
      const res = await fetch(`${get().serverUrl}/guild/${guildId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${get().token}` },
      });
      if (!res.ok) throw new Error("Failed to delete guild");
      await get().fetchSubscribed();
    } catch (e) { throw e; }
  },
  createChannel: async (guildId: string, name: string, channelIdOverride: string | null = null) => {
    try {
      if (!get().token) throw new Error("Not authenticated");
      const res = await fetch(`${get().serverUrl}/guild/${guildId}/channels`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${get().token}` },
        body: JSON.stringify({ name, channelIdOverride }),
      });
      if (!res.ok) throw new Error("Failed to create channel");
      return await res.json();
    } catch (e) { throw e; }
  },
  deleteChannel: async (guildId: string, channelId: string) => {
    try {
      if (!get().token) throw new Error("Not authenticated");
      const res = await fetch(`${get().serverUrl}/guild/${guildId}/channels`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${get().token}` },
        body: JSON.stringify({ channelId }),
      });
      if (!res.ok) throw new Error("Failed to delete channel");
    } catch (e) { throw e; }
  },
  editChannel: async (guildId: string, channelId: string, name: string) => {
    try {
      if (!get().token) throw new Error("Not authenticated");
      const res = await fetch(`${get().serverUrl}/guild/${guildId}/channels`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${get().token}` },
        body: JSON.stringify({ channelId, name }),
      });
      if (!res.ok) throw new Error("Failed to edit channel");
    } catch (e) { throw e; }
  },
  createRole: async (guildId: string, name: string, color?: string, permissions?: any) => {
    try {
      if (!get().token) throw new Error("Not authenticated");
      const res = await fetch(`${get().serverUrl}/guild/${guildId}/roles`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${get().token}` },
        body: JSON.stringify({ name, color, permissions }),
      });
      if (!res.ok) throw new Error("Failed to create role");
      return await res.json();
    } catch (e) { throw e; }
  },
  assignRole: async (guildId: string, roleId: string, userId: string) => {
    try {
      if (!get().token) throw new Error("Not authenticated");
      const res = await fetch(`${get().serverUrl}/guild/${guildId}/roles/${roleId}/members`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${get().token}` },
        body: JSON.stringify({ userId }),
      });
      if (!res.ok) throw new Error("Failed to assign role");
    } catch (e) { throw e; }
  },
  setChannelPermissions: async (guildId: string, channelId: string, roleId: string, permissions: any) => {
    try {
      if (!get().token) throw new Error("Not authenticated");
      const res = await fetch(`${get().serverUrl}/guild/${guildId}/channel-permissions`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${get().token}` },
        body: JSON.stringify({ channelId, roleId, permissions }),
      });
      if (!res.ok) throw new Error("Failed to set channel permissions");
    } catch (e) { throw e; }
  },
  fetchGuildPosts: async (guildId: string, page = 1, channelId: string | null = null) => {
    try {
      if (!get().token) throw new Error("Not authenticated");
      const res = await fetch(`${get().serverUrl}/guild/${guildId}?page=${page}${channelId ? `&channel=${channelId}` : ""}`, {
        headers: { Authorization: `Bearer ${get().token}` },
      });
      if (!res.ok) throw new Error("Failed to fetch guild posts");
      const data = await res.json();
      // fetch users for posts
      try { const ids = (data.posts || []).map((p:any)=>p.user_id); await get().fetchUsers(ids); } catch {}
      return data;
    } catch (e) { throw e; }
  },
  fetchGuildMembers: async (guildId: string) => {
    try {
      if (!get().token) throw new Error("Not authenticated");
      const res = await fetch(`${get().serverUrl}/guild/${guildId}/members`, {
        headers: { Authorization: `Bearer ${get().token}` },
      });
      if (!res.ok) throw new Error("Failed to fetch guild members");
      const data = await res.json();
      try { const ids = (data.members || []).map((m:any)=>m.uuid); await get().fetchUsers(ids); } catch {}
      return data;
    } catch (e) { throw e; }
  },
  listGuildRoles: async (guildId: string) => {
    try {
      if (!get().token) throw new Error("Not authenticated");
      const res = await fetch(`${get().serverUrl}/guild/${guildId}/roles`, {
        headers: { Authorization: `Bearer ${get().token}` },
      });
      if (!res.ok) throw new Error("Failed to list roles");
      return await res.json();
    } catch (e) { throw e; }
  },
  moderateKick: async (guildId: string, userId: string, reason?: string) => {
    try {
      if (!get().token) throw new Error("Not authenticated");
      const res = await fetch(`${get().serverUrl}/guild/${guildId}/moderation/kick`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${get().token}` },
        body: JSON.stringify({ userId, reason }),
      });
      if (!res.ok) throw new Error("Failed to kick user");
    } catch (e) { throw e; }
  },
  moderateBan: async (guildId: string, userId: string, durationSeconds?: number, reason?: string) => {
    try {
      if (!get().token) throw new Error("Not authenticated");
      const res = await fetch(`${get().serverUrl}/guild/${guildId}/moderation/ban`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${get().token}` },
        body: JSON.stringify({ userId, durationSeconds, reason }),
      });
      if (!res.ok) throw new Error("Failed to ban user");
    } catch (e) { throw e; }
  },
  deleteGuildPost: async (guildId: string, postId: number) => {
    try {
      if (!get().token) throw new Error("Not authenticated");
      const res = await fetch(`${get().serverUrl}/guild/${guildId}/moderation/delete-post`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${get().token}` },
        body: JSON.stringify({ postId }),
      });
      if (!res.ok) throw new Error("Failed to delete guild post");
    } catch (e) { throw e; }
  },
});
