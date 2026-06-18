import mongoose from 'mongoose';

const departmentSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, 'Department name is required.'],
            trim: true,
            maxlength: [100, 'Department name must not exceed 100 characters.'],
        },
        code: {
            type: String,
            required: [true, 'Department code is required.'],
            unique: true,
            uppercase: true,
            trim: true,
            maxlength: [20, 'Department code must not exceed 20 characters.'],
        },
        description: {
            type: String,
            trim: true,
            maxlength: [500, 'Description must not exceed 500 characters.'],
            default: null,
        },
        supervisorId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Employee',
            default: null,
        },
        budget: {
            type: Number,
            min: [0, 'Budget must be a non-negative value.'],
            default: null,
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
            required: true,
        },
        updatedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            default: null,
        },
    },
    {
        timestamps: true,
        collection: 'departments',
    }
);

departmentSchema.index({ code: 1 }, { unique: true });
departmentSchema.index({ isDeleted: 1, isActive: 1 });
departmentSchema.index({ supervisorId: 1 });

departmentSchema.pre(/^find/, function (next) {
    this.where({ isDeleted: { $ne: true } });
    next();
});

departmentSchema.pre('findOneAndUpdate', function (next) {
    this.where({ isDeleted: { $ne: true } });
    next();
});

departmentSchema.pre('countDocuments', function (next) {
    this.where({ isDeleted: { $ne: true } });
    next();
});

export default mongoose.model('Department', departmentSchema);