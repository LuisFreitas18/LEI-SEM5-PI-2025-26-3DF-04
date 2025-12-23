import { Schema } from 'mongoose';
import { IncidentStatus, SeverityLevel } from '../Interfaces/IncidentRecord';

export const IncidentRecordSchema = new Schema({
    // ID: Mongoose uses _id as PK. The "id" from the interface will be a getter/setter for _id.
    
    incidentStatus: {
        type: String, 
        enum: Object.values(IncidentStatus), 
        default: IncidentStatus.Active 
    },
    severityLevel: { 
        type: String, 
        enum: Object.values(SeverityLevel), 
        required: true 
    },
    description: { 
        type: String, 
        required: true 
    },
    startTime: { 
        type: Date, 
        required: true,
        validate: [
        {
            validator: function(value: Date): boolean {
                // Validates if start time <= current time
                return value <= new Date();
            },
            message: 'Start time must be less than or equal to current time.'
        },
        {
            validator: function(value: Date): boolean {
                // Validates if start < end
                return !this.endTime || value <= this.endTime;
            },
            message: 'Start time must be before end time.'
        }
    ]
    },
    endTime: { 
        type: Date,
        required: false 
    },
    durationMinutes: { 
        type: Number,
        required: false 
    },
    responsibleSystemUser: { 
        type: String, 
        required: true 
    },
    
    // Foreign Key (MANY-TO-ONE)
    incidentType: { 
        type: Schema.Types.ObjectId, 
        ref: 'IncidentType',
        required: true,
        index: true // Index for fast queries by incident type
    },

    // Foreign Key (MANY-TO-MANY)
    vesselVisitExecutions: [{ 
        type: Schema.Types.ObjectId,
        ref: 'VesselVisitExecution',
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

// Middleware to automatically calculate durationMinutes
IncidentRecordSchema.pre('save', function() {
    if (this.startTime && this.endTime) {
        const diffMs = this.endTime.getTime() - this.startTime.getTime();
        this.durationMinutes = Math.floor(diffMs / (1000 * 60));
    } else {
        this.durationMinutes = null;
    }
});
IncidentRecordSchema.pre(['findOneAndUpdate', 'updateOne'], function() {
    const update = this.getUpdate() as any;
    if (update.startTime && update.endTime) {
        const diffMs = new Date(update.endTime).getTime() - new Date(update.startTime).getTime();
        update.durationMinutes = Math.floor(diffMs / (1000 * 60));
    } else if (update.endTime === null || update.endTime === undefined) {
        update.durationMinutes = null;
    }
});