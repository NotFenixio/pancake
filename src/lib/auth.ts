// auth.ts
import { type Slice } from "."; 
import { z } from "zod";

export const PancakeUserSchema = z.object({
  uuid: z.string(),
  username: z.string(),
  pfp: z.string().nullable().optional(),
  bio: z.string().nullable().optional(),
})

export const UserSchema = z.object({
  id: z.number(),
  username: z.string(),
  pfp: z.string().optional(),
  bio: z.string().optional(),
});

export const ResponseUserSchema = z.object({
  uuid: z.string(),
  username: z.string(),
  pfp: z.string().nullable().optional(),
  bio: z.string().nullable().optional(),
  accessToken: z.string().nullable().optional(),
  refreshToken: z.string().nullable().optional()
})

export const LoginRequestSchema = z.object({
  username: z.string().min(1, "Username required"),
  password: z.string().min(1, "Password required"),
});

export const LoginResponseSchema = z.object({
  error: z.boolean(),
  user: ResponseUserSchema.optional(),
});

export const RegisterRequestSchema = z.object({
  username: z.string().min(1, "Username required"),
  password: z.string().min(1, "Password required"),
});

export const RegisterResponseSchema = z.object({
  reg: z.object({
    error: z.boolean(),
  }).optional(),
});

export type User = z.infer<typeof UserSchema>;
export type PancakeUser = z.infer<typeof PancakeUserSchema>;
export type LoginRequest = z.infer<typeof LoginRequestSchema>;
export type LoginResponse = z.infer<typeof LoginResponseSchema>;

const AUTH_STORAGE = "pancake_auth"
const TOKEN_REFRESH_INTERVAL = 1.9 * 60 * 60 * 1000; // 1.9 hours in milliseconds

interface AuthData {
  user: PancakeUser;
  serverUrl: string;
  wsUrl?: string;
  token: string;
  username: string;
  password: string;
}

let tokenRefreshTimer: number | null = null;

export interface AuthSlice {
  isLoggedIn: boolean;
  serverUrl: string;
  wsUrl?: string;
  token: string | null;
  user: PancakeUser | null;
  isServerAlive: (url: string) => Promise<void>;
  register: (url: string, username: string, password: string) => Promise<void>;
  login: (url: string, username: string, password: string, wsUrl?: string) => Promise<void>;
  logout: () => void;
  loadCredentials: () => void;
  refreshToken: () => Promise<void>;
}

export const createAuthSlice: Slice<AuthSlice> = (set, get) => ({
  isLoggedIn: false,
  serverUrl: "",
  wsUrl: undefined,
  token: null,
  user: null,
  isServerAlive: async (url: string) => {
    try {
      const response = await fetch(`${url}/home`, { method: 'POST' });
      if (!response.ok) throw new Error('Server not responding');
    } catch (error) {
      throw error; // our new and ingenious method of handling stuff: slop in slop out
    }
  },
  register: async (url: string, username: string, password: string) => {
    try {
      const credentials = RegisterRequestSchema.parse({ username, password });
      
      const response = await fetch(`${url}/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(credentials),
      });
      
      if (!response.ok) throw new Error('Registration failed');
      
      const data = await response.json();
      const validatedResponse = RegisterResponseSchema.parse(data);
      
      if (validatedResponse.reg?.error) {
        throw new Error('Registration error');
      }
    } catch (error) {
      throw error;
    }
  },
  login: async (url: string, username: string, password: string, wsUrl?: string) => {
    try {
      const credentials = LoginRequestSchema.parse({ username, password });
      
      const response = await fetch(`${url}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(credentials),
      });
      
      if (!response.ok) throw new Error('Login failed');
      
      const data = await response.json();
      
      const validatedResponse = LoginResponseSchema.parse(data);
      
      if (validatedResponse.error || !validatedResponse.user) {
        throw new Error('Invalid credentials');
      }
      
      set((state) => {
        state.isLoggedIn = true;
        state.serverUrl = url;
        state.wsUrl = wsUrl;
        const user = validatedResponse.user!;
        state.user = {
          uuid: user.uuid,
          username: user.username,
          pfp: user.pfp,
          bio: user.bio,
        };
        state.token = user.accessToken!;
      });
      const authData: AuthData = {
        user: get().user!,
        serverUrl: url,
        wsUrl,
        token: validatedResponse.user!.accessToken!,
        username,
        password,
      };
      localStorage.setItem(AUTH_STORAGE, JSON.stringify(authData));
      location.reload();
    } catch (error) {
      throw error;
    }
  },
  logout: () => {
    set((state) => {
      state.isLoggedIn = false;
      state.token = null;
      state.user = null;
      state.serverUrl = "";
    });
    localStorage.removeItem(AUTH_STORAGE);
    if (tokenRefreshTimer) {
      clearInterval(tokenRefreshTimer);
      tokenRefreshTimer = null;
    }
  },
  loadCredentials: () => {
    try {
      const stored = localStorage.getItem(AUTH_STORAGE);
      if (stored) {
        const authData: AuthData = JSON.parse(stored);
        set((state) => {
          state.isLoggedIn = true;
          state.user = authData.user;
          state.serverUrl = authData.serverUrl;
          state.wsUrl = authData.wsUrl;
          state.token = authData.token;
        });
        if (tokenRefreshTimer) {
          clearInterval(tokenRefreshTimer);
        }
        tokenRefreshTimer = setInterval(() => {
          get().refreshToken().catch((error) => {
            console.error('Token refresh failed:', error);
          });
        }, TOKEN_REFRESH_INTERVAL);
      }
    } catch (error) {
      console.error('Failed to load credentials:', error);
      localStorage.removeItem(AUTH_STORAGE);
    }
  },
  refreshToken: async () => {
    try {
      const stored = localStorage.getItem(AUTH_STORAGE);
      if (!stored) throw new Error('No stored credentials');
      
      const authData: AuthData = JSON.parse(stored);
      const credentials = LoginRequestSchema.parse({
        username: authData.username,
        password: authData.password,
      });
      
      const response = await fetch(`${authData.serverUrl}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(credentials),
      });
      
      if (!response.ok) throw new Error('Token refresh failed');
      
      const data = await response.json();
      const validatedResponse = LoginResponseSchema.parse(data);
      
      if (validatedResponse.error || !validatedResponse.user) {
        throw new Error('Invalid token refresh response');
      }
      
      set((state) => {
        state.token = validatedResponse.user!.accessToken!;
        const user = validatedResponse.user!;
        state.user = {
          uuid: user.uuid,
          username: user.username,
          pfp: user.pfp,
          bio: user.bio,
        };
      });
      
      const updatedAuthData: AuthData = {
        user: get().user!,
        serverUrl: authData.serverUrl,
        wsUrl: authData.wsUrl,
        token: validatedResponse.user!.accessToken!,
        username: authData.username,
        password: authData.password,
      };
      localStorage.setItem(AUTH_STORAGE, JSON.stringify(updatedAuthData));
      console.log('Token refreshed successfully');
    } catch (error) {
      console.error('Token refresh error:', error);
      get().logout();
      throw error;
    }
  },
});