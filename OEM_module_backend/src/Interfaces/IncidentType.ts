export interface IIncidentType extends Document {
    id: string;
    code: string;
    name: string;
    isParent: boolean;
    parentIncidentTypeId?: string;
    parentIncidentTypeCode?: string;

    isDeleted?: boolean;
    deletedAt?: Date;
}    
