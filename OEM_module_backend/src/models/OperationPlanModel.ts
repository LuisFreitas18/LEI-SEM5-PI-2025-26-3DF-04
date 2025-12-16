import { model, Document } from 'mongoose';
import { OperationPlanSchema } from '../Schemas/OperationPlanSchema';
import { IOperationPlan } from '../Interfaces/OperationPlan';

export interface IOperationPlanDocument extends IOperationPlan, Document {}

export const OperationPlanModel = model<IOperationPlanDocument>('OperationPlan', OperationPlanSchema);
