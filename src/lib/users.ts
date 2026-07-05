// users.ts
import { type Slice } from ".";
import { z } from "zod";

export const FetchedUserSchema = z.object({
  uuid: z.string().optional(),
  id: z.number().optional(),
  username: z.string(),
  pfp: z.string().nullable().optional(),
  bio: z.string().nullable().optional(),
});

export const FetchUserResponseSchema = z.object({
  error: z.boolean(),
  user: FetchedUserSchema.optional(),
});

export const EditUserResponseSchema = z.object({
  error: z.boolean(),
});

export type FetchedUser = z.infer<typeof FetchedUserSchema>;

export interface UserSlice {
  fetchedUsers: Map<string, FetchedUser>;
  fetchUser: (userId: string) => Promise<void>;
  editUser: (uuid: string, username: string, pfp?: string, bio?: string) => Promise<void>;
}

export const createUserSlice: Slice<UserSlice> = (set, get) => {
  return {
    fetchedUsers: new Map(),
    fetchUser: async (userId: string) => {
      try {
        if (!get().token) throw new Error("Not authenticated");

        const response = await fetch(`${get().serverUrl}/user/${userId}`, {
          method: "GET",
          headers: {
            "Authorization": `Bearer ${get().token}`,
          },
        });

        if (!response.ok) throw new Error("Failed to fetch user");

        const data = await response.json();
        const validatedResponse = FetchUserResponseSchema.parse(data);

        if (validatedResponse.error || !validatedResponse.user) {
          throw new Error("Server returned error");
        }

        set((state) => {
          state.fetchedUsers.set(userId, validatedResponse.user!);
        });
      } catch (error) {
        throw error;
      }
    },
    editUser: async (uuid: string, username: string, pfp?: string, bio?: string) => {
      try {
        if (!get().token) throw new Error("Not authenticated");
        console.log(JSON.stringify({ uuid, username, pfp, bio }))
        const response = await fetch(`${get().serverUrl}/user`, {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${get().token}`,
          },
          body: JSON.stringify({ uuid, username, pfp, bio }),
        });

        if (!response.ok) throw new Error("Failed to edit user");

        const data = await response.json();
        const validatedResponse = EditUserResponseSchema.parse(data);

        if (validatedResponse.error) {
          throw new Error("Server returned error");
        }
      } catch (error) {
        throw error;
      }
    },
  };
};
