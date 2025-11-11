/**
 * Staff Member Type Definitions
 * Aligned with backend Domain Model
 */

export interface StaffMember {
  id: string;
  shortName: string;
  email: string;
  phone: string;
  startDay: number | string; // Backend sends string ("Monday"), but API accepts number
  endDay: number | string;
  startHour: string; // TimeSpan as string "HH:mm:ss"
  endHour: string;
  status: string; // "Active" or "Inactive"
  auditTimestamp?: string;
  auditReason?: string;
  vesselVisitIds: string[];
  qualifications: QualificationInfo[];
}

export interface QualificationInfo {
  code: string;
  name: string;
}

export interface CreatingStaffMemberDto {
  shortName: string;
  email: string;
  phone: string;
  startDay: number;
  endDay: number;
  startHour: string;
  endHour: string;
  qualifications?: string[]; // Array of qualification codes
}

export interface EditingStaffMemberDto {
  id: string;
  shortName: string;
  email: string;
  phone: string;
  startDay: number;
  endDay: number;
  startHour: string;
  endHour: string;
  qualifications?: string[];
}

export interface PatchingStaffMemberDto {
  id?: string;
  shortName?: string;
  email?: string;
  phone?: string;
  startDay?: number;
  endDay?: number;
  startHour?: string;
  endHour?: string;
  status?: string;
  qualifications?: string[];
}

// Helper for day of week conversion
export const DayOfWeek = {
  Sunday: 0,
  Monday: 1,
  Tuesday: 2,
  Wednesday: 3,
  Thursday: 4,
  Friday: 5,
  Saturday: 6,
} as const;

export const DayOfWeekNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
