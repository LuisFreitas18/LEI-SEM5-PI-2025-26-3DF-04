import { model, Document } from 'mongoose';
import { VesselVisitExecutionSchema } from '../Schemas/VesselVisitExecutionSchema';
import { IVesselVisitExecution } from '../Interfaces/VesselVisitExecution';

export interface IVesselVisitExecutionDocument extends IVesselVisitExecution, Document {}

export const VesselVisitExecutionModel = model<IVesselVisitExecutionDocument>('VesselVisitExecution', VesselVisitExecutionSchema);
