import { model, Document } from 'mongoose';
import { IncidentTypeSchema } from '../Schemas/IncidentTypeSchema';
import { IIncidentType } from '../Interfaces/IncidentType';

export interface IIncidentTypeDocument extends IIncidentType, Document {}

export const IncidentTypeModel = model<IIncidentTypeDocument>('IncidentType', IncidentTypeSchema);