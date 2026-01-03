import { Schema } from 'mongoose';
import { SeverityLevel } from '../Interfaces/IncidentRecord';

export const IncidentTypeSchema = new Schema({
    // ID: Mongoose uses _id as PK. The "id" from the interface will be a getter/setter for _id.
    
    code: {
        type: String,
        required: true,
        unique: true,
        index: true, // Index for fast queries by code
        immutable: true
    },
    name: {
        type: String,
        required: true
    },
    description: {
        type: String,
        required: false
    },
    severity: {
        type: String,
        enum: Object.values(SeverityLevel),
        required: false
    },
    isParent: {
        type: Boolean,
        required: true
    },
    parentIncidentTypeId: {
        type: String,
        required: false,
        index: true // Index for fast queries by parent ID
    },
    parentIncidentTypeCode: {
        type: String,
        required: false,
        index: true // Index for fast queries by parent code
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