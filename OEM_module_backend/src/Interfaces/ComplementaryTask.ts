import { Types, Document } from "mongoose";
import { IComplementaryTaskCategory } from "./ComplementaryTaskCategory";

export enum TaskStatus {
    Ongoing = 'Ongoing',
    Completed = 'Completed',
    Cancelled = 'Cancelled'
}

// Deprecated: Use ComplementaryTaskCategory model instead
// Keeping for backward compatibility with old data
export enum TaskCategory {
    Maintenance = 'Maintenance',
    Inspection = 'Inspection',
    Safety = 'Safety',
    Refueling = 'Refueling',
    Cleaning = 'Cleaning',
    Repair = 'Repair',
    Regulatory = 'Regulatory',
    Other = 'Other'
}

export interface IComplementaryTask extends Document {
    id: string; // Mongoose uses _id, but we maintain id for consistency
    taskId: string; // Unique identifier like "TASK-001"
    vesselVisitExecutionId: Types.ObjectId | string;
    
    // US 4.1.14 & 4.1.15 Integration: Category is now a reference to ComplementaryTaskCategory
    categoryId: Types.ObjectId | string;  // Reference to ComplementaryTaskCategory
    category?: IComplementaryTaskCategory;  // Populated category for convenience
    
    description: string;
    responsibleTeam: string;
    startTime: Date;
    endTime?: Date;
    status: TaskStatus;
    suspendCargoOperations: boolean; // If true, blocks cargo operations
    notes?: string;
    createdAt?: Date;
    updatedAt?: Date;
    isDeleted?: boolean;
    deletedAt?: Date;
}
