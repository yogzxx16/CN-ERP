import mongoose from 'mongoose';
import { PERMISSIONS } from '../constants/permissions.js';

const permissionSchema = new mongoose.Schema(
    {
        code: {
            type: String,
            required: [true, 'Permission code is required.'],
            unique: true,
            trim: true,
            enum: {
                values: Object.values(PERMISSIONS),
                message: 'Permission code "{VALUE}" is not a recognized permission.',
            },
        },
        label: {
            type: String,
            required: [true, 'Permission label is required.'],
            trim: true,
            maxlength: [100, 'Label must not exceed 100 characters.'],
        },
        description: {
            type: String,
            trim: true,
            maxlength: [300, 'Description must not exceed 300 characters.'],
            default: null,
        },
        module: {
            type: String,
            required: [true, 'Module name is required.'],
            trim: true,
            enum: {
                values: [
                    'Department',
                    'Role',
                    'Profile',
                    'Project',
                    'Task',
                    'Salary',
                    'Leave',
                    'Support',
                    'Announcement',
                ],
                message: 'Module "{VALUE}" is not a recognized module.',
            },
        },
        isActive: {
            type: Boolean,
            default: true,
        },
        isDeleted: {
            type: Boolean,
            default: false,
        },
        deletedAt: {
            type: Date,
            default: null,
        },
        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            default: null,
        },
        updatedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            default: null,
        },
    },
    {
        timestamps: true,
        collection: 'permissions',
    }
);

permissionSchema.index({ code: 1 }, { unique: true });
permissionSchema.index({ module: 1, isDeleted: 1 });
permissionSchema.index({ isActive: 1, isDeleted: 1 });

permissionSchema.pre(/^find/, function (next) {
    this.where({ isDeleted: { $ne: true } });
    next();
});

permissionSchema.pre('findOneAndUpdate', function (next) {
    this.where({ isDeleted: { $ne: true } });
    next();
});

permissionSchema.pre('countDocuments', function (next) {
    this.where({ isDeleted: { $ne: true } });
    next();
});

export default mongoose.model('Permission', permissionSchema);