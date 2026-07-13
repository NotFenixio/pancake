// posts.ts
import { type Slice } from ".";
import { z } from "zod";

export const PostSchema = z.object({
  id: z.number(),
  user_id: z.string(),
  author: z.string().optional(),
  uuid: z.string(),
  content: z.string(),
  ts: z.number(),
  client: z.string().optional(),
  likes: z.number(),
  users_liked: z.string(), // this is weird, an array inside of a string? "[]"
  reply_count: z.number(),
});

/*
{
  "id": 8,
  "user_id": "5426671e-0e45-468f-bc2b-b5079a9ff548",
  "author": "day",
  "uuid": "d59dfdfb-2ed1-45de-ae15-fbfec8ee1bd7",
  "content": "hai",
  "ts": 1783611608348,
  "client": "unknown",
  "likes": 0,
  "users_liked": "[]",
  "reply_count": 0
},
*/

export const CreatePostResponseSchema = z.object({
  error: z.boolean(),
});

export const FetchPostsResponseSchema = z.object({
  error: z.boolean(),
  page: z.number(),
  posts: z.array(PostSchema),
});

export type Post = z.infer<typeof PostSchema>;
export type FetchPostsResponse = z.infer<typeof FetchPostsResponseSchema>;

export interface PostSlice {
  posts: Post[];
  currentPage: number;
  fetchPosts: (page?: number) => Promise<void>;
  createPost: (userId: string, content: string) => Promise<void>;
  editPost: (postId: number, userId: string, content: string) => Promise<void>;
  likePost: (postId: number) => Promise<void>;
  deletePost: (postId: number, userId: string) => Promise<void>;
}

export const createPostSlice: Slice<PostSlice> = (set, get) => {
  return {
    posts: [],
    currentPage: 1,
    fetchPosts: async (page = 1) => {
      try {
        const response = await fetch(`${get().serverUrl}/home`, {
          method: "GET",
          headers: {
            "p": page.toString(), // why is this a header and not a search param? no idea
          },
        });

        if (!response.ok) throw new Error("Failed to fetch posts");

        const data = await response.json();
        const validatedResponse = FetchPostsResponseSchema.parse(data);

        if (validatedResponse.error) {
          throw new Error("Server returned error");
        }

        set((state) => {
          state.posts = validatedResponse.posts;
          state.currentPage = page;
        });
        // fetch user data for posts
        try {
          const userIds = validatedResponse.posts.map((p) => p.user_id);
          await get().fetchUsers(userIds);
        } catch (e) { /* ignore */ }
      } catch (error) {
        throw error;
      }
    },
    createPost: async (userId: string, content: string) => {
      try {
        if (!get().token) throw new Error("Not authenticated");

        const response = await fetch(`${get().serverUrl}/home`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${get().token}`,
          },
          body: JSON.stringify({ userId, content, client: "Pancake" }),
        });

        if (!response.ok) throw new Error("Failed to create post");

        const data = await response.json();
        const validatedResponse = CreatePostResponseSchema.parse(data);

        if (validatedResponse.error) {
          throw new Error("Server returned error");
        }

        // refresh posts after creating
        // TODO: use optimistic posting (like "the world is awesome")
        await get().fetchPosts(get().currentPage);
      } catch (error) {
        throw error;
      }
    },
    editPost: async (postId: number, userId: string, content: string) => {
      try {
        if (!get().token) throw new Error("Not authenticated");

        const response = await fetch(`${get().serverUrl}/home`, {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${get().token}`,
          },
          body: JSON.stringify({ postId, userId, content }),
        });

        if (!response.ok) throw new Error("Failed to edit post");

        const data = await response.json();
        const validatedResponse = CreatePostResponseSchema.parse(data);

        if (validatedResponse.error) {
          throw new Error("Server returned error");
        }

        // refresh after editing
        await get().fetchPosts(get().currentPage);
      } catch (error) {
        throw error;
      }
    },
    likePost: async (postId: number) => {
      try {
        if (!get().token) throw new Error("Not authenticated");
        const response = await fetch(`${get().serverUrl}/home`, {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${get().token}`,
          },
          body: JSON.stringify({ postId, like: true }),
        });

        if (!response.ok) throw new Error("Failed to like post");

        const data = await response.json();
        const validatedResponse = CreatePostResponseSchema.parse(data);
        
        if (validatedResponse.error) {
          throw new Error("Server returned error");
        }
      } catch (error) {
        throw error;
      }
    },
    deletePost: async (postId: number, userId: string) => {
      try {
        if (!get().token) throw new Error("Not authenticated");

        const response = await fetch(`${get().serverUrl}/post`, {
          method: "DELETE",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${get().token}`,
          },
          body: JSON.stringify({ postId, userId }),
        });

        if (!response.ok) throw new Error("Failed to delete post");

        const data = await response.json();
        const validatedResponse = CreatePostResponseSchema.parse(data);

        if (validatedResponse.error) {
          throw new Error("Server returned error");
        }

        // refresh after deleting
        await get().fetchPosts(get().currentPage);
      } catch (error) {
        throw error;
      }
    },
  };
};
