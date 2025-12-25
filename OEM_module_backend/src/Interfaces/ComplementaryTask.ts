import { Types, Document } from "mongoose";

export enum TaskStatus {
    Ongoing = 'Ongoing',
    Completed = 'Completed',
    Cancelled = 'Cancelled'
}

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
    category: TaskCategory;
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
