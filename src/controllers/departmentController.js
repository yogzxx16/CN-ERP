import departmentService from '../services/departmentService.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

class DepartmentController {
    create = asyncHandler(async (req, res) => {
        const department = await departmentService.createDepartment(req.body);
        return ApiResponse.success(res, 'Department created successfully.', department, 201);
    });

    getAll = asyncHandler(async (req, res) => {
        const result = await departmentService.getAllDepartments(req.query);
        return ApiResponse.success(res, 'Departments retrieved successfully.', result.data, 200, result.meta);
    });

    getById = asyncHandler(async (req, res) => {
        const department = await departmentService.getDepartmentById(req.params.deptId);
        return ApiResponse.success(res, 'Department retrieved successfully.', department);
    });

    update = asyncHandler(async (req, res) => {
        const updatedDepartment = await departmentService.updateDepartment(req.params.deptId, req.body);
        return ApiResponse.success(res, 'Department updated successfully.', updatedDepartment);
    });

    delete = asyncHandler(async (req, res) => {
        await departmentService.deleteDepartment(req.params.deptId);
        return ApiResponse.success(res, 'Department deleted successfully.', {});
    });
}

export default new DepartmentController();