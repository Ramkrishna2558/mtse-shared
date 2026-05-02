import axios, { type AxiosInstance, type AxiosRequestConfig, type AxiosResponse, type InternalAxiosRequestConfig } from 'axios';
import { tokenStorage } from '../auth';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface ApiConfig {
  baseURL: string;
  timeout?: number;
  headers?: Record<string, string>;
  withCredentials?: boolean;
}

export interface ApiResponse<T = unknown> {
  data: T;
  status: number;
  message?: string;
}

export interface PaginatedResponse<T = unknown> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface ApiEndpoint {
  method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  path: string;
  auth?: boolean;
}

// ---------------------------------------------------------------------------
// Client Factory
// ---------------------------------------------------------------------------

export function createApiClient(config: ApiConfig): AxiosInstance {
  const client = axios.create({
    baseURL: config.baseURL,
    timeout: config.timeout ?? 15_000,
    headers: {
      'Content-Type': 'application/json',
      ...config.headers,
    },
    withCredentials: config.withCredentials ?? false,
  });

  // ---- Request interceptor: attach JWT token ----
  client.interceptors.request.use((req: InternalAxiosRequestConfig) => {
    const token = tokenStorage.getAccessToken();
    if (token && req.headers) {
      req.headers.Authorization = `Bearer ${token}`;
    }
    return req;
  });

  // ---- Response interceptor: unwrap / handle errors ----
  client.interceptors.response.use(
    (res: AxiosResponse) => res,
    (error: any) => {
      if (error.response?.status === 401) {
        // Token expired — downstream can listen for this event
        window.dispatchEvent(new CustomEvent('auth:unauthorized'));
      }
      return Promise.reject(error);
    },
  );

  return client;
}

// ---------------------------------------------------------------------------
// Typed request helpers
// ---------------------------------------------------------------------------

export function createApiService(client: AxiosInstance) {
  return {
    async get<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
      const res = await client.get<T>(url, config);
      return res.data;
    },

    async post<T>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<T> {
      const res = await client.post<T>(url, data, config);
      return res.data;
    },

    async put<T>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<T> {
      const res = await client.put<T>(url, data, config);
      return res.data;
    },

    async patch<T>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<T> {
      const res = await client.patch<T>(url, data, config);
      return res.data;
    },

    async delete<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
      const res = await client.delete<T>(url, config);
      return res.data;
    },
  };
}

export type ApiService = ReturnType<typeof createApiService>;
