import { Types } from "mongoose";
import { IIncidentType } from "./IncidentType";

export enum IncidentStatus {
    ACTIVE = 'ACTIVE',
    RESOLVED = 'RESOLVED'
}

export enum SeverityLevel {
    MINOR = 'MINOR',
    MAJOR = 'MAJOR',
    CRITICAL = 'CRITICAL'
}

export interface IIncidentRecord extends Document {
    id: string;
    incidentStatus: IncidentStatus;
    severityLevel: SeverityLevel;
    description: string;
    startTime: Date;
    endTime?: Date;
    durationMinutes?: number;
    responsibleSystemUser: string;

    // IncidentRecord --MANY-TO-ONE--> IncidentType
    incidentType: Types.ObjectId | IIncidentType

    isDeleted?: boolean;
    deletedAt?: Date;
}    
