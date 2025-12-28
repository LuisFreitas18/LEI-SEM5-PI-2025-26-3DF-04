import { Types } from "mongoose";
import { Note, Logs } from "./Utils";
import { IOperationExecution } from "./OperationExecution";
import { IIncidentRecord } from "./IncidentRecord";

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

    visitExecutionId: string;
    executionStatus: ExecutionStatus;
    actualArrivalTime?: Date;
    dockId?: string;
    plannedDockId?: string;
    actualBerthTime?: Date;
    actualDockId?: string;
    note?: Note;
    logs?: Logs[];

    // VesselVisitExecution --ONE-TO-MANY--> OperationExecution
    operationExecutions?: Types.ObjectId[] | IOperationExecution[];

    // VesselVisitExecution --MANY-TO-MANY--> IncidentRecord
    incidentRecords?: Types.ObjectId[] | IIncidentRecord[];

    isDeleted?: boolean;
    deletedAt?: Date;
}