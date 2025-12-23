import { Types } from "mongoose";
import { IIncidentType } from "./IncidentType";
import { IVesselVisitExecution } from "./VesselVisitExecution";

export enum IncidentStatus {
    Active = 'Active',
    Resolved = 'Resolved'
}

export enum SeverityLevel {
    Minor = 'Minor',
    Major = 'Major',
    Critical = 'Critical'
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

    // IncidentRecord --MANY-TO-MANY--> VesselVisitExecution
    vesselVisitExecutions?: Types.ObjectId[] | IVesselVisitExecution[];

    isDeleted?: boolean;
    deletedAt?: Date;
}    
