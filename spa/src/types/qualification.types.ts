/**
 * Qualification Type Definitions
 * Aligned with backend Domain Model
 */

export interface Qualification {
  code: string;  // Normalized to uppercase, max 15 chars, alphanumeric
  name: string;  // Max 150 chars
}

export interface CreatingQualificationDto {
  code: string;
  name: string;
}

export interface UpdateQualificationDto {
  code: string;
  name: string;
}

