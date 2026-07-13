// index.ts
import { createAuthSlice, type AuthSlice } from "./auth";
import { createPostSlice, type PostSlice } from "./posts";
import { createUserSlice, type UserSlice } from "./users";
import { createInboxSlice, type InboxSlice } from "./inbox";
import { createGuildsSlice, type GuildsSlice } from "./guilds";
import { create, type StateCreator } from "zustand";
import { immer } from "zustand/middleware/immer";
import {enableMapSet} from "immer";

enableMapSet(); // needed for our expert way of handling users

export type Slice<T> = StateCreator<Store, [
  [
    "zustand/immer",
    never
  ]
], [], T>;

export type Store = AuthSlice & PostSlice & UserSlice & InboxSlice & GuildsSlice;

export const useMaelink = create<Store>()(
  immer((...args) => ({
    ...createAuthSlice(...args),
    ...createPostSlice(...args),
    ...createUserSlice(...args),
    ...createInboxSlice(...args),
    ...createGuildsSlice(...args),
  }))
);