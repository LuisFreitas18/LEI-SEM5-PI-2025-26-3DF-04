import { Schema } from 'mongoose';
import { TimeWindowSchema, MetadataSchema, ChangeLogsSchema } from "./UtilsSchema";

export const OperationPlanSchema = new Schema({
  // ID: Mongoose uses _id as PK. The "id" from the interface will be a getter/setter for _id.

  // External Reference IDs
  vesselVisitId: {
    type: String,
    required: true,
    index: true // Index for fast queries by visit
  },
  visitId: {
    type: String,
    required: true,
    index: true
  },

  // Dock where the vessel will be docked
  dockId: {
    type: String,
    required: false // Optional as not all plans may have dock assigned yet
  },

  // List of allocated resource IDs (e.g., Crane IDs, Equipment)
  assignedResourcesIds: [{
    type: String,
    required: true
  }],

  // Optional: List of staff member IDs assigned to this operation plan
  staffMemberIds: [{
    type: String,
    required: false
  }],

  // Embedded sub-document (One-to-One: TimeWindow Loading)
  timeWindowLoading: {
    type: TimeWindowSchema,
    required: true,
    validate: {
      validator: function(value: any): boolean {
        // Ensure that the start date <= end date
        return value.start <= value.end;
      },
      message: 'Start date must be before end date'
    }
  },

  // Embedded sub-document (One-to-One: TimeWindow Unloading)
  timeWindowUnloading: {
    type: TimeWindowSchema,
    required: true,
    validate: {
      validator: function(value: any): boolean {
        // Ensure that the start date <= end date
        return value.start <= value.end;
      },
      message: 'Start date must be before end date'
    }
  },

  // Embedded sub-document (One-to-One: Metadata)
  metadata: {
    type: MetadataSchema,
    required: true,
    immutable: true // Metadata should not change after creation
  },

  // Array of embedded sub-documents (One-to-Many: Change Logs)
  changeLogs: {
    type: [ChangeLogsSchema], // Array of Schemas
    default: []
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