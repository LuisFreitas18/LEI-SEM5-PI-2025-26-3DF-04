import { model, Document } from 'mongoose';
import { ComplementaryTaskSchema } from '../Schemas/ComplementaryTaskSchema';
import { IComplementaryTask } from '../Interfaces/ComplementaryTask';

export interface IComplementaryTaskDocument extends IComplementaryTask, Document {}

export const ComplementaryTaskModel = model<IComplementaryTaskDocument>('ComplementaryTask', ComplementaryTaskSchema);
