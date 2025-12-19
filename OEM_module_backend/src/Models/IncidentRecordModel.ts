import { model, Document } from 'mongoose';
import { IncidentRecordSchema } from '../Schemas/IncidentRecordSchema';
import { IIncidentRecord } from '../Interfaces/IncidentRecord';

export interface IIncidentRecordDocument extends IIncidentRecord, Document {}

export const IncidentRecordModel = model<IIncidentRecordDocument>('IncidentRecord', IncidentRecordSchema);