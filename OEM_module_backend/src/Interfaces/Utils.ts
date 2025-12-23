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

export enum NoteType {
    General = 'General',
    Info = 'Info',
    Warning = 'Warning',
    Critical = 'Critical'
}

export interface Note {
    type: NoteType;
    content: string;
}

export interface Logs {
    timestamp: Date;
    author: string;
    message?: string;
}