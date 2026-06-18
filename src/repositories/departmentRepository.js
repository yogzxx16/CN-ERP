import Department from '../models/Department.js';

class DepartmentRepository {
    async create(departmentData) {
        const department = new Department(departmentData);
        return await department.save();
    }

    async findById(departmentId) {
        return await Department.findById(departmentId).lean();
    }

    async findByCode(code) {
        return await Department.findOne({ code }).lean();
    }

    async findAll({ filter = {}, sort = '-createdAt', skip = 0, limit = 20 }) {
        return await Department.find(filter)
            .sort(sort)
            .skip(skip)
            .limit(limit)
            .lean();
    }

    async countDocuments(filter = {}) {
        return await Department.countDocuments(filter);
    }

    async update(departmentId, updateData) {
        return await Department.findByIdAndUpdate(
            departmentId,
            { $set: updateData },
            { new: true, runValidators: true }
        ).lean();
    }

    async softDelete(departmentId) {
        return await Department.findByIdAndUpdate(
            departmentId,
            {
                $set: {
                    isDeleted: true,
                    deletedAt: new Date()
                }
            },
            { new: true }
        ).lean();
    }
}

export default new DepartmentRepository();