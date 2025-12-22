import { model, Document } from 'mongoose';
import { OperationExecutionSchema } from '../Schemas/OperationExecutionSchema';
import { IOperationExecution } from '../Interfaces/OperationExecution';

export interface IOperationExecutionDocument extends IOperationExecution, Document {}

export const OperationExecutionModel = model<IOperationExecutionDocument>('OperationExecution', OperationExecutionSchema);