import { model, Document } from 'mongoose';
import { ComplementaryTaskCategorySchema } from '../Schemas/ComplementaryTaskCategorySchema';
import { IComplementaryTaskCategory } from '../Interfaces/ComplementaryTaskCategory';

export interface IComplementaryTaskCategoryDocument extends IComplementaryTaskCategory, Document {}

export const ComplementaryTaskCategoryModel = model<IComplementaryTaskCategoryDocument>(
    'ComplementaryTaskCategory', 
    ComplementaryTaskCategorySchema
);
