import { Schema } from 'mongoose';
import { TaskStatus } from '../Interfaces/ComplementaryTask';

export const ComplementaryTaskSchema = new Schema({
    taskId: {
        type: String,
        required: true,
        unique: true,
        index: true
    },
    vesselVisitExecutionId: {
        type: Schema.Types.ObjectId,
        ref: 'VesselVisitExecution',
        required: false, // OPTIONAL - task may not be linked to a specific vessel visit
        index: true
    },
    // US 4.1.14 & 4.1.15 Integration: Reference to ComplementaryTaskCategory
    categoryId: {
        type: Schema.Types.ObjectId,
        ref: 'ComplementaryTaskCategory',
        required: true,
        index: true
    },
    description: {
        type: String,
        required: true
    },
    responsibleTeam: {
        type: String,
        required: true
    },
    startTime: {
        type: Date,
        required: true
    },
    endTime: {
        type: Date,
        required: false
    },
    status: {
        type: String,
        enum: Object.values(TaskStatus),
        default: TaskStatus.Ongoing
    },
    suspendCargoOperations: {
        type: Boolean,
        default: false
    },
    notes: {
        type: String,
        required: false
    },
    isDeleted: {
        type: Boolean,
        default: false
    },
    deletedAt: {
        type: Date,
        required: false
    }
}, {
    timestamps: true,  // Adds createdAt and updatedAt fields
    toJSON: {
        virtuals: true,
        transform: (_doc, ret: any) => {
            if (ret._id) {
                ret.id = ret._id.toString();
            }
            delete ret._id;
            delete ret.__v;
            return ret;
        },
    },
    toObject: {
        virtuals: true,
        transform: (_doc, ret: any) => {
            if (ret._id) {
                ret.id = ret._id.toString();
            }
            delete ret._id;
            delete ret.__v;
            return ret;
        }
    }
});

// Create index for filtering by status and suspendCargoOperations
ComplementaryTaskSchema.index({ status: 1, suspendCargoOperations: 1 });
ComplementaryTaskSchema.index({ startTime: 1, endTime: 1 });
