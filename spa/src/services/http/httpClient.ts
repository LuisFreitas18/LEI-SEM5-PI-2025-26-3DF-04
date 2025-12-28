import axios, { AxiosInstance, AxiosError, InternalAxiosRequestConfig, AxiosResponse } from 'axios';
import API_CONFIG from '../config/api.config';

/**
 * HTTP Client Service
 * Axios-based HTTP client with interceptors for request/response handling
 */
class HttpClient {
  private instance: AxiosInstance;
  private getTokenCallback: (() => string | undefined) | null = null;

  constructor() {
    // Create axios instance with default configuration
    this.instance = axios.create({
      baseURL: API_CONFIG.BASE_URL,
      timeout: API_CONFIG.TIMEOUT
    });

    // Setup interceptors
    this.setupRequestInterceptor();
    this.setupResponseInterceptor();
  }

  /**
   * Set Token Getter
   * Sets a callback function to retrieve the authentication token
   */
  public setTokenGetter(callback: () => string | undefined): void {
    this.getTokenCallback = callback;
  }

  /**
   * Request Interceptor
   * Adds authentication tokens and other headers to outgoing requests
   */
  private setupRequestInterceptor(): void {
    this.instance.interceptors.request.use(
      (config: InternalAxiosRequestConfig) => {
        const token = this.getTokenCallback?.() || localStorage.getItem('auth_token');

        if (token && config.headers) {
          config.headers.Authorization = `Bearer ${token}`;
        } else {
          console.warn('No token available for request to:', config.url);
        }

        // If sending FormData, let the browser set the multipart boundary
        if (config.data instanceof FormData && config.headers) {
          delete (config.headers as any)['Content-Type'];
        }

        if (config.data instanceof FormData && config.headers) {
          delete (config.headers as any)['Content-Type'];

          if (import.meta.env.DEV) {
            const entries = Array.from(config.data.entries()).map(([k, v]) => {
              const isFile = typeof File !== 'undefined' && v instanceof File;
              return `${k}:${isFile ? `file(${v.name || 'unknown'}, ${v.size} bytes)` : String(v)}`;
            });
            console.log('Request FormData entries:', entries.join(', '));
          }
        }

        if (import.meta.env.DEV) {
          console.log('Request:', config.method?.toUpperCase(), config.url);
        }

        return config;
      },
      (error: AxiosError) => {
        console.error('Request Error:', error);
        return Promise.reject(error);
      }
    );
  }

  /**
   * Response Interceptor
   * Handles response errors and transforms data
   */
  private setupResponseInterceptor(): void {
    this.instance.interceptors.response.use(
      (response: AxiosResponse) => {
        if (import.meta.env.DEV) {
          console.log('Response:', response.status, response.config.url);
        }
        return response;
      },
      (error: AxiosError) => {
        // Check if error logging should be suppressed
        const suppressLog = (error.config as any)?._suppressErrorLog;
        
        if (error.response && !suppressLog) {
          const status = error.response.status;

          switch (status) {
            case 401:
              console.error('Unauthorized - Please login');
              localStorage.removeItem('auth_token');
              window.location.href = '/login';
              break;
            case 403:
              console.error('Forbidden - Insufficient permissions');
              break;
            case 404:
              console.error('Not Found - Resource does not exist');
              break;
            case 500:
              console.error('Server Error - Please try again later');
              break;
            default:
              console.error(`Error ${status}:`, error.response.data);
          }
        } else if (error.request && !suppressLog) {
          console.error('Network Error - No response from server');
        } else if (!suppressLog) {
          console.error('Error:', error.message);
        }

        return Promise.reject(error);
      }
    );
  }

  public async get<T>(url: string, params?: any, config?: { suppressErrorLog?: boolean }): Promise<T> {
    const response = await this.instance.get<T>(url, { 
      params,
      // Use custom config to pass suppressErrorLog flag
      ...(config?.suppressErrorLog && { _suppressErrorLog: true } as any)
    });
    return response.data;
  }

  public async post<T>(url: string, data?: any): Promise<T> {
    const response = await this.instance.post<T>(url, data);
    return response.data;
  }

  public async put<T>(url: string, data?: any): Promise<T> {
    const response = await this.instance.put<T>(url, data);
    return response.data;
  }

  public async patch<T>(url: string, data?: any): Promise<T> {
    const response = await this.instance.patch<T>(url, data);
    return response.data;
  }

  public async delete<T>(url: string): Promise<T> {
    const response = await this.instance.delete<T>(url);
    return response.data;
  }

  public getAxiosInstance(): AxiosInstance {
    return this.instance;
  }
}

export const httpClient = new HttpClient();
export default httpClient;
