import { Schema } from 'mongoose';

export const ComplementaryTaskCategorySchema = new Schema({
    code: {
        type: String,
        required: [true, 'Category code is required'],
        unique: true,
        trim: true,
        uppercase: true,
        minlength: [3, 'Category code must be at least 3 characters'],
        maxlength: [20, 'Category code must not exceed 20 characters'],
        match: [/^[A-Z0-9]+$/, 'Category code must contain only letters and numbers']
    },
    name: {
        type: String,
        required: [true, 'Category name is required'],
        trim: true,
        maxlength: [100, 'Category name must not exceed 100 characters']
    },
    description: {
        type: String,
        trim: true,
        maxlength: [500, 'Description must not exceed 500 characters']
    },
    defaultDurationMinutes: {
        type: Number,
        required: false,
        min: [0, 'Default duration must be positive']
    },
    expectedImpact: {
        type: String,
        trim: true,
        maxlength: [200, 'Expected impact must not exceed 200 characters']
    },
    
    // Audit fields
    createdAt: {
        type: Date,
        default: Date.now
    },
    updatedAt: {
        type: Date
    },
    
    // Soft delete
    isDeleted: {
        type: Boolean,
        default: false
    },
    deletedAt: {
        type: Date
    }
}, {
    timestamps: true,  // Auto-manage createdAt and updatedAt
    toJSON: {
        virtuals: true,
        transform: function(doc, ret) {
            ret.id = ret._id.toString();
            delete ret._id;
            delete ret.__v;
            return ret;
        }
    }
});

// Index for soft delete queries
ComplementaryTaskCategorySchema.index({ isDeleted: 1 });

// Index for code lookup
ComplementaryTaskCategorySchema.index({ code: 1 });
