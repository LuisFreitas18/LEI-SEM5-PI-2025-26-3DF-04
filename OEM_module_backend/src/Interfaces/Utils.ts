export interface TimeWindow{
    start: Date,   
    end: Date,
}

export interface Metadata {
    creationDate: Date;
    author: string;
    algorithmUsed: string;
}

export interface ChangeLogs {
    timestamp: Date;
    changeReason: string;
    algorithmUsed: string;
}