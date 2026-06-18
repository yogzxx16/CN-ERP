import departmentRepository from '../repositories/departmentRepository.js';
import redisClient from '../cache/redis/redisClient.js';
import { ApiError } from '../utils/ApiError.js';

const CACHE_TTL = 12 * 60 * 60; // 12 Hours
const PREFIX_ITEM = 'dept:';
const PREFIX_LIST = 'depts:list:';

class DepartmentService {
  async _invalidateCaches(departmentId = null) {
    if (departmentId) await redisClient.del(`${PREFIX_ITEM}${departmentId}`);

    const listKeys = await redisClient.keys(`${PREFIX_LIST}*`);
    if (listKeys.length > 0) await redisClient.del(...listKeys);
  }

  async createDepartment(departmentData) {
    const existing = await departmentRepository.findByCode(departmentData.code);
    if (existing) throw ApiError.badRequest(`Department code ${departmentData.code} exists.`);

    const department = await departmentRepository.create(departmentData);
    await this._invalidateCaches();
    return department;
  }

  async getDepartmentById(departmentId) {
    const cacheKey = `${PREFIX_ITEM}${departmentId}`;
    const cachedData = await redisClient.get(cacheKey);
    if (cachedData) return JSON.parse(cachedData);

    const department = await departmentRepository.findById(departmentId);
    if (!department) throw ApiError.notFound('Department not found.');

    await redisClient.set(cacheKey, JSON.stringify(department), 'EX', CACHE_TTL);
    return department;
  }

  async getAllDepartments(queryParams) {
    const page = parseInt(queryParams.page, 10) || 1;
    const limit = parseInt(queryParams.limit, 10) || 20;
    const sort = queryParams.sort || '-createdAt';
    const search = queryParams.search || '';

    const cacheKey = `${PREFIX_LIST}p:${page}:l:${limit}:s:${sort}:q:${search}`;
    const cachedData = await redisClient.get(cacheKey);
    if (cachedData) return JSON.parse(cachedData);

    const filter = {};
    if (search) filter.$text = { $search: search };

    const skip = (page - 1) * limit;

    const [data, totalCount] = await Promise.all([
      departmentRepository.findAll({ filter, sort, skip, limit }),
      departmentRepository.countDocuments(filter)
    ]);

    const result = {
      data,
      meta: { page, limit, totalCount, totalPages: Math.ceil(totalCount / limit) }
    };

    await redisClient.set(cacheKey, JSON.stringify(result), 'EX', CACHE_TTL);
    return result;
  }

  async updateDepartment(departmentId, updateData) {
    const department = await departmentRepository.findById(departmentId);
    if (!department) throw ApiError.notFound('Department not found.');

    if (updateData.code && updateData.code !== department.code) {
      const existing = await departmentRepository.findByCode(updateData.code);
      if (existing) throw ApiError.badRequest(`Department code ${updateData.code} exists.`);
    }

    const updatedDepartment = await departmentRepository.update(departmentId, updateData);
    await this._invalidateCaches(departmentId);
    return updatedDepartment;
  }

  async deleteDepartment(departmentId) {
    const department = await departmentRepository.findById(departmentId);
    if (!department) throw ApiError.notFound('Department not found.');

    await departmentRepository.softDelete(departmentId);
    await this._invalidateCaches(departmentId);
    return { success: true };
  }
}

export default new DepartmentService();