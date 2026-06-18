import mongoose from 'mongoose';
import { ROLES } from '../constants/roles.js';

const roleSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            unique: true,
            enum: Object.values(ROLES),
            trim: true,
        },
        permissions: [
            {
                type: String,
                trim: true,
            },
        ],
        isDefault: {
            type: Boolean,
            default: false,
        },
        isDeleted: {
            type: Boolean,
            default: false,
        },
        deletedAt: {
            type: Date,
            default: null,
        },
    },
    { timestamps: true }
);

roleSchema.pre(/^find/, function (next) {
    this.where({ isDeleted: { $ne: true } });
    next();
});

export default mongoose.model('Role', roleSchema);