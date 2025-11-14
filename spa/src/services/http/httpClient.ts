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
      timeout: API_CONFIG.TIMEOUT,
      headers: {
        'Content-Type': 'application/json',
      },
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
//          console.log('🔑 Token added to request:', token.substring(0, 50) + '...');
        } else {
          console.warn('⚠️ No token available for request to:', config.url);
        }

        if (import.meta.env.DEV) {
          console.log('🚀 Request:', config.method?.toUpperCase(), config.url);
        }

        return config;
      },
      (error: AxiosError) => {
        console.error('❌ Request Error:', error);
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
        // Log response in development
        if (import.meta.env.DEV) {
          console.log('✅ Response:', response.status, response.config.url);
        }
        return response;
      },
      (error: AxiosError) => {
        // Handle different error scenarios
        if (error.response) {
          // Server responded with error status
          const status = error.response.status;
          
          switch (status) {
            case 401:
              console.error('🔒 Unauthorized - Please login');
              // Clear auth token and redirect to login
              localStorage.removeItem('auth_token');
              window.location.href = '/login';
              break;
            case 403:
              console.error('🚫 Forbidden - Insufficient permissions');
              break;
            case 404:
              console.error('🔍 Not Found - Resource does not exist');
              break;
            case 500:
              console.error('💥 Server Error - Please try again later');
              break;
            default:
              console.error(`❌ Error ${status}:`, error.response.data);
          }
        } else if (error.request) {
          // Request was made but no response received
          console.error('📡 Network Error - No response from server');
        } else {
          // Something else happened
          console.error('❌ Error:', error.message);
        }

        return Promise.reject(error);
      }
    );
  }

  /**
   * GET request
   */
  public async get<T>(url: string, params?: any): Promise<T> {
    const response = await this.instance.get<T>(url, { params });
    return response.data;
  }

  /**
   * POST request
   */
  public async post<T>(url: string, data?: any): Promise<T> {
    const response = await this.instance.post<T>(url, data);
    return response.data;
  }

  /**
   * PUT request
   */
  public async put<T>(url: string, data?: any): Promise<T> {
    const response = await this.instance.put<T>(url, data);
    return response.data;
  }

  /**
   * PATCH request
   */
  public async patch<T>(url: string, data?: any): Promise<T> {
    const response = await this.instance.patch<T>(url, data);
    return response.data;
  }

  /**
   * DELETE request
   */
  public async delete<T>(url: string): Promise<T> {
    const response = await this.instance.delete<T>(url);
    return response.data;
  }

  /**
   * Get the underlying Axios instance for advanced usage
   */
  public getAxiosInstance(): AxiosInstance {
    return this.instance;
  }
}

// Export singleton instance
export const httpClient = new HttpClient();
export default httpClient;
