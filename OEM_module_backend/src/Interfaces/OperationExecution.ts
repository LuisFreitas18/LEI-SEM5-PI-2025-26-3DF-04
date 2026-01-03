import { Types } from "mongoose";
import { ChangeLogs } from "./Utils"; 
import { IOperationPlan } from "./OperationPlan";

export enum ExecutionStatus {
    Started = 'Started',
    InProgress = 'InProgress',
    Completed = 'Completed',
    Delayed = 'Delayed',
    Cancelled = 'Cancelled'
}

export interface IOperationExecution extends Document {
    id: string;
    executionStatus: ExecutionStatus;
    actualStartTime: Date;
    actualEndTime?: Date;
    actualResourcesUsed?: string[];
    changeLogs?: ChangeLogs[];

    // OperationExecution --MANY-TO-ONE--> OperationPlan
    operationPlan: Types.ObjectId | IOperationPlan

    isDeleted?: boolean;
    deletedAt?: Date;
}