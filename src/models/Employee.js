import mongoose from 'mongoose';

const contactSchema = new mongoose.Schema(
    {
        phone: {
            type: String,
            trim: true,
            maxlength: [20, 'Phone number must not exceed 20 characters.'],
            default: null,
        },
        alternateEmail: {
            type: String,
            trim: true,
            lowercase: true,
            default: null,
        },
        address: {
            street: { type: String, trim: true, default: null },
            city: { type: String, trim: true, default: null },
            state: { type: String, trim: true, default: null },
            country: { type: String, trim: true, default: null },
            postalCode: { type: String, trim: true, default: null },
        },
    },
    { _id: false }
);

const employeeSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: [true, 'User reference is required.'],
            unique: true,
        },
        employeeCode: {
            type: String,
            required: [true, 'Employee code is required.'],
            unique: true,
            uppercase: true,
            trim: true,
            maxlength: [30, 'Employee code must not exceed 30 characters.'],
        },
        firstName: {
            type: String,
            required: [true, 'First name is required.'],
            trim: true,
            maxlength: [60, 'First name must not exceed 60 characters.'],
        },
        lastName: {
            type: String,
            required: [true, 'Last name is required.'],
            trim: true,
            maxlength: [60, 'Last name must not exceed 60 characters.'],
        },
        dateOfBirth: {
            type: Date,
            default: null,
        },
        gender: {
            type: String,
            enum: {
                values: ['Male', 'Female', 'Other', 'Prefer not to say'],
                message: 'Gender "{VALUE}" is not a valid option.',
            },
            default: null,
        },
        profilePhoto: {
            type: String,
            trim: true,
            default: null,
        },
        departmentId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Department',
            default: null,
        },
        managerId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Employee',
            default: null,
        },
        designation: {
            type: String,
            trim: true,
            maxlength: [100, 'Designation must not exceed 100 characters.'],
            default: null,
        },
        employmentType: {
            type: String,
            enum: {
                values: ['Full-Time', 'Part-Time', 'Contract', 'Intern'],
                message: 'Employment type "{VALUE}" is not valid.',
            },
            default: 'Full-Time',
        },
        joiningDate: {
            type: Date,
            default: null,
        },
        status: {
            type: String,
            enum: {
                values: ['Active', 'Inactive', 'On Leave', 'Terminated'],
                message: 'Status "{VALUE}" is not valid.',
            },
            default: 'Active',
        },
        contact: {
            type: contactSchema,
            default: () => ({}),
        },
        leaveBalance: {
            annual: { type: Number, default: 0, min: 0 },
            sick: { type: Number, default: 0, min: 0 },
            unpaid: { type: Number, default: 0, min: 0 },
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
        collection: 'employees',
    }
);

employeeSchema.index({ userId: 1 }, { unique: true });
employeeSchema.index({ employeeCode: 1 }, { unique: true });
employeeSchema.index({ managerId: 1 });
employeeSchema.index({ departmentId: 1, status: 1 });
employeeSchema.index({ isDeleted: 1, status: 1 });
employeeSchema.index(
    { firstName: 'text', lastName: 'text', designation: 'text' },
    { name: 'employee_text_index' }
);

employeeSchema.pre(/^find/, function (next) {
    this.where({ isDeleted: { $ne: true } });
    next();
});

employeeSchema.pre('findOneAndUpdate', function (next) {
    this.where({ isDeleted: { $ne: true } });
    next();
});

employeeSchema.pre('countDocuments', function (next) {
    this.where({ isDeleted: { $ne: true } });
    next();
});

export default mongoose.model('Employee', employeeSchema);