/**
 * Common Type Definitions
 */

// API Response wrapper
export interface ApiResponse<T> {
  data: T;
  message?: string;
  success: boolean;
}

// Pagination
export interface PaginatedResponse<T> {
  items: T[];
  totalCount: number;
  pageNumber: number;
  pageSize: number;
  totalPages: number;
}

export interface PaginationParams {
  pageNumber?: number;
  pageSize?: number;
}

// Error handling
export interface ApiError {
  message: string;
  code?: string;
  details?: any;
}

// Generic ID type
export type EntityId = string;
