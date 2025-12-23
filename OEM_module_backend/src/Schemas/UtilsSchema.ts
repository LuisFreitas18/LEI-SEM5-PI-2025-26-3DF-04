import { Schema } from "mongoose";
import { NoteType } from "../Interfaces/Utils";

export const TimeWindowSchema = new Schema({
    start: { type: Date, required: true },
    end: { type: Date, required: true },
}, { _id: false }); // auxiliary schema, no _id needed

export const MetadataSchema = new Schema({
    creationDate: { type: Date, required: true, default: Date.now }, 
    author: { type: String, required: true },
    algorithmUsed: { type: String, required: false },
}, { _id: false });

export const ChangeLogsSchema = new Schema({
    timestamp: { type: Date, required: true, default: Date.now },
    author: { type: String, required: true },
    changeReason: { type: String, required: true },
    algorithmUsed: { type: String, required: false },
}, { _id: false });

export const NoteSchema = new Schema({
    type: { type: String, enum: Object.values(NoteType), default: NoteType.General },
    content: { type: String, required: true },
}, { _id: false });

export const LogsSchema = new Schema({
    timestamp: { type: Date, required: true, default: Date.now },
    author: { type: String, required: true },
    message: { type: String, required: false },
}, { _id: false });
