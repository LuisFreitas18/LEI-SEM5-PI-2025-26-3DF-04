import { Note, Logs } from "./Utils";

export enum ExecutionStatus {
    InProgress = 'InProgress',
    Completed = 'Completed',
    Delayed = 'Delayed',
    Cancelled = 'Cancelled'
}

export interface IVesselVisitExecution extends Document {
    id: string; // Mongoose uses _id, but we maintain id for consistency with the interface
    vesselVisitId: string;
    visitId: string;
    vesselId: string;


    executionStatus: ExecutionStatus;


    isDeleted?: boolean;
    deletedAt?: Date;
}