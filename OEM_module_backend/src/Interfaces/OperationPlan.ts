import { TimeWindow, Metadata, ChangeLogs } from "./Utils";

export interface IOperationPlan extends Document {
    id: string; // Mongoose uses _id, but we maintain id for consistency with the interface
    vesselVisitId: string;
    visitId: string;
    assignedResourcesIds: string[];
    staffMemberIds?: string[]; // Optional: IDs of staff members assigned to this plan
    timeWindowLoading: TimeWindow;
    timeWindowUnloading: TimeWindow;
    metadata: Metadata;
    changeLogs: ChangeLogs[];

    isDeleted?: boolean;
    deletedAt?: Date;
}