/**
 * US 4.1.14: Complementary Task Category Interface
 * 
 * Represents a catalog entry for complementary task categories.
 * Used to consistently classify non-cargo-related activities during vessel visits.
 */

export interface IComplementaryTaskCategory {
  id: string;
  code: string;                      // Unique code (e.g., CTC001)
  name: string;                       // Name (e.g., Security Check, Hull Maintenance)
  description: string;                // Brief description of the task type or context
  defaultDurationMinutes?: number;    // Optional default duration in minutes
  expectedImpact?: string;            // Optional expected impact (e.g., "typically 1h delay")
  
  // Audit fields
  createdAt: Date;
  updatedAt?: Date;
  
  // Soft delete
  isDeleted: boolean;
  deletedAt?: Date;
}
