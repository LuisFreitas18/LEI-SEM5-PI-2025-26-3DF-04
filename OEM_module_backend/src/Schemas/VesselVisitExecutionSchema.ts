import { Schema } from 'mongoose';
import { NoteSchema, LogsSchema } from "./UtilsSchema";
import { ExecutionStatus } from '../Interfaces/VesselVisitExecution';

export const VesselVisitExecutionSchema = new Schema({
    // ID: Mongoose uses _id as PK. The "id" from the interface will be a getter/setter for _id.

    vesselVisitId: {
        type: String,
        required: true,
        index: true
    },
    visitId: {
        type: String,
        required: true,
        index: true
    },
    vesselId: {
        type: String,
        required: true
    },

    visitExecutionId: {
        type: String,
        required: true
    },
    executionStatus: {
        type: String,
        enum: Object.values(ExecutionStatus),
        default: ExecutionStatus.InProgress
    },
    
    // Reference to Operation Plan
    operationPlanId: {
        type: String,
        required: false,
        index: true
    },
    
    // Timeline fields
    plannedArrival: {
        type: Date,
        required: false
    },
    plannedDeparture: {
        type: Date,
        required: false
    },
    actualArrivalTime: {
        type: Date,
        required: false
    },
    actualDeparture: {
        type: Date,
        required: false
    },
    berthingTime: {
        type: Date,
        required: false
    },
    plannedDockId: {
        type: String,
        required: false
    },
    dockId: {
        type: String,
        required: false
    },
    actualBerthTime: {
        type: Date,
        required: false
    },
    actualDockId: {
        type: String,
        required: false
    },
    
    // Performance metrics (US 4.1.10)
    totalTurnaroundTime: {
        type: Number, // in minutes
        required: false
    },
    berthOccupancyTime: {
        type: Number, // in minutes
        required: false
    },
    waitingTimeForBerthing: {
        type: Number, // in minutes
        required: false
    },
    arrivalDelay: {
        type: Number, // in minutes (positive = late, negative = early)
        required: false
    },
    departureDelay: {
        type: Number, // in minutes
        required: false
    },
    operationDelays: {
        type: Number, // in minutes
        required: false
    },
    efficiencyScore: {
        type: Number, // percentage 0-100
        required: false
    },

    note: {
        type: NoteSchema,
        required: false
    },
    logs: {
        type: [LogsSchema],
        default: []
    },

    // Foreign Key (ONE-TO-MANY)
    operationExecutions: [{ 
        type: Schema.Types.ObjectId, 
        ref: 'OperationExecution',
        required: false,
        index: true // Index for fast queries by incident type
    }],

    // Foreign Key (MANY-TO-MANY)
    incidentRecords: [{ 
        type: Schema.Types.ObjectId,
        ref: 'IncidentRecord',
        required: false,
        index: true // Index for fast queries by incident record
    }],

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
        transform: (_doc: any, ret: any) => {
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
        transform: (_doc: any, ret: any) => {
            if (ret._id) {
                ret.id = ret._id.toString();
            }
            delete ret._id;
            delete ret.__v;
            return ret;
        }
    }
});