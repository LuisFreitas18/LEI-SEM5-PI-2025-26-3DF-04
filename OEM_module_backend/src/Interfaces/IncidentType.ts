export interface SeverityLevel {
    Minor: 'Minor';
    Major: 'Major';
    Critical: 'Critical';
}

export interface IIncidentType extends Document {
    id: string;
    code: string;
    name: string;
    description: string;
    severity: SeverityLevel;
    isParent: boolean;
    parentIncidentTypeId?: string;
    parentIncidentTypeCode?: string;

    isDeleted?: boolean;
    deletedAt?: Date;
}    
