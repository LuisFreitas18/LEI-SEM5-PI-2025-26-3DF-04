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
    author: string;
    changeReason: string;
    algorithmUsed: string;
}

export interface Note {
    type: string;
    content: string;
}

export interface Logs {
    timestamp: Date;
    author: string;
}