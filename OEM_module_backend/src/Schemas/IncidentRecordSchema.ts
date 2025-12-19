import { Schema } from 'mongoose';
import { IncidentStatus, SeverityLevel } from '../Interfaces/IncidentRecord';

export const IncidentRecordSchema = new Schema({
    // ID: Mongoose uses _id as PK. The "id" from the interface will be a getter/setter for _id.
    
    incidentStatus: {
        type: String, 
        enum: Object.values(IncidentStatus), 
        default: IncidentStatus.ACTIVE 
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
        required: true 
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
        ref: 'IncidentTypeModel',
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
            // Mapeamento simples e seguro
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