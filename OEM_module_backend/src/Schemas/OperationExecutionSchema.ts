import { Schema } from 'mongoose';
import { ExecutionStatus } from '../Interfaces/OperationExecution';
import { ChangeLogsSchema } from "./UtilsSchema";

export const OperationExecutionSchema = new Schema({
    // ID: Mongoose uses _id as PK. The "id" from the interface will be a getter/setter for _id.

    operationType: {
        type: String,
        enum: ['Loading', 'Unloading'],
        required: false
    },
    containerCount: {
        type: Number,
        required: false,
        min: 0
    },
    executionStatus: {
        type: String,
        enum: Object.values(ExecutionStatus),
        default: ExecutionStatus.Started
    },
    actualStartTime: {
        type: Date,
        required: true
    },
    actualEndTime: {
        type: Date,
        required: false,
        validate: {
            validator: function(this: any, value: Date) {
                // If no actualEndTime provided, skip validation actualStartTime <= actualEndTime
                if (!value) return true;
                return !this.actualStartTime || value >= this.actualStartTime;
            },
            message: 'actualEndTime cannot be before actualStartTime'
        }
    },
    actualResourcesUsed: [{
        type: String,
        required: false
    }],
    // Array of embedded sub-documents (One-to-Many: Change Logs)
    changeLogs: {
        type: [ChangeLogsSchema], // Array of Schemas
        default: []
    },

    // Foreign Key (MANY-TO-ONE)
    operationPlan: {
        type: Schema.Types.ObjectId,
        ref: 'OperationPlan',
        required: true,
        index: true // Index for fast queries by incident type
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
    timestamps: true, // Adds createdAt and updatedAt fields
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

// Middleware to validate dates on update operations
OperationExecutionSchema.pre(['findOneAndUpdate', 'updateOne'], function () {
    const update = this.getUpdate() as any;
    if (update.actualStartTime && update.actualEndTime) {
        const start = new Date(update.actualStartTime);
        const end = new Date(update.actualEndTime);
        if (end < start) {
            throw new Error('actualEndTime cannot be before actualStartTime');
        }
    }
});