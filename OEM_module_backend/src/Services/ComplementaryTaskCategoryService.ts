import { FastifyRequest, FastifyReply } from 'fastify';
import mongoose from 'mongoose';
import { ComplementaryTaskCategoryModel } from '../Models/ComplementaryTaskCategoryModel';

export class ComplementaryTaskCategoryService {

    // === GET ALL ===

    async getAllCategories(request: FastifyRequest, reply: FastifyReply) {
        try {
            const categories = await ComplementaryTaskCategoryModel.find({ isDeleted: false })
                .sort({ code: 1 });
            
            return reply.code(200).send({
                success: true,
                data: categories
            });
        } catch (error) {
            request.log.error(error);
            return reply.code(500).send({
                success: false,
                error: 'Failed to retrieve categories',
                message: error instanceof Error ? error.message : 'Unknown error'
            });
        }
    }

    async getAllCategoriesIncludingDeleted(request: FastifyRequest, reply: FastifyReply) {
        try {
            const categories = await ComplementaryTaskCategoryModel.find()
                .sort({ code: 1 });
            
            return reply.code(200).send({
                success: true,
                data: categories
            });
        } catch (error) {
            request.log.error(error);
            return reply.code(500).send({
                success: false,
                error: 'Failed to retrieve categories',
                message: error instanceof Error ? error.message : 'Unknown error'
            });
        }
    }

    async getDeletedCategories(request: FastifyRequest, reply: FastifyReply) {
        try {
            const categories = await ComplementaryTaskCategoryModel.find({ isDeleted: true })
                .sort({ code: 1 });
                
            return reply.code(200).send({
                success: true,
                data: categories
            });
        } catch (error) {
            request.log.error(error);
            return reply.code(500).send({
                success: false,
                error: 'Failed to retrieve deleted categories'
            });
        }
    }

    // === GET BY ID ===

    async getCategoryById(request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) {
        try {
            const { id } = request.params;
            
            if (!mongoose.Types.ObjectId.isValid(id)) {
                return reply.code(400).send({
                    success: false,
                    error: 'Invalid category ID format'
                });
            }
            
            const category = await ComplementaryTaskCategoryModel.findById(id);

            if (!category) {
                return reply.code(404).send({
                    success: false,
                    error: 'Category not found',
                    message: `No category found with ID: ${id}`
                });
            }

            return reply.code(200).send({
                success: true,
                data: category
            });
        } catch (error) {
            request.log.error(error);
            return reply.code(500).send({
                success: false,
                error: 'Failed to retrieve category'
            });
        }
    }

    async getCategoryByCode(request: FastifyRequest<{ Params: { code: string } }>, reply: FastifyReply) {
        try {
            const { code } = request.params;
            
            const category = await ComplementaryTaskCategoryModel.findOne({ 
                code: code.toUpperCase(), 
                isDeleted: false 
            });

            if (!category) {
                return reply.code(404).send({
                    success: false,
                    error: 'Category not found',
                    message: `No category found with code: ${code}`
                });
            }

            return reply.code(200).send({
                success: true,
                data: category
            });
        } catch (error) {
            request.log.error(error);
            return reply.code(500).send({
                success: false,
                error: 'Failed to retrieve category'
            });
        }
    }

    // === CREATE ===

    async createCategory(
        request: FastifyRequest<{ 
            Body: { 
                code: string; 
                name: string; 
                description?: string; 
                defaultDurationMinutes?: number;
                expectedImpact?: string;
            } 
        }>, 
        reply: FastifyReply
    ) {
        try {
            const { code, name, description, defaultDurationMinutes, expectedImpact } = request.body;

            // Validate required fields
            if (!code || !name) {
                return reply.code(400).send({
                    success: false,
                    error: 'Validation error',
                    message: 'Code and name are required'
                });
            }

            // Check if code already exists
            const existing = await ComplementaryTaskCategoryModel.findOne({ 
                code: code.toUpperCase() 
            });

            if (existing) {
                return reply.code(409).send({
                    success: false,
                    error: 'Conflict',
                    message: `Category with code '${code}' already exists`
                });
            }

            // Create category
            const category = new ComplementaryTaskCategoryModel({
                code: code.toUpperCase(),
                name: name.trim(),
                description: description?.trim(),
                defaultDurationMinutes,
                expectedImpact: expectedImpact?.trim(),
                createdAt: new Date(),
                isDeleted: false
            });

            await category.save();

            return reply.code(201).send({
                success: true,
                data: category
            });
        } catch (error: any) {
            request.log.error(error);
            
            // Handle validation errors
            if (error.name === 'ValidationError') {
                return reply.code(400).send({
                    success: false,
                    error: 'Validation error',
                    message: error.message
                });
            }

            return reply.code(500).send({
                success: false,
                error: 'Failed to create category',
                message: error.message
            });
        }
    }

    // === UPDATE ===

    async updateCategory(
        request: FastifyRequest<{ 
            Params: { id: string };
            Body: { 
                name: string; 
                description?: string; 
                defaultDurationMinutes?: number;
                expectedImpact?: string;
            } 
        }>, 
        reply: FastifyReply
    ) {
        try {
            const { id } = request.params;
            const { name, description, defaultDurationMinutes, expectedImpact } = request.body;

            if (!mongoose.Types.ObjectId.isValid(id)) {
                return reply.code(400).send({
                    success: false,
                    error: 'Invalid category ID format'
                });
            }

            const category = await ComplementaryTaskCategoryModel.findById(id);

            if (!category) {
                return reply.code(404).send({
                    success: false,
                    error: 'Category not found',
                    message: `No category found with ID: ${id}`
                });
            }

            if (category.isDeleted) {
                return reply.code(400).send({
                    success: false,
                    error: 'Cannot update deleted category'
                });
            }

            // Update fields
            if (name) category.name = name.trim();
            if (description !== undefined) category.description = description?.trim();
            if (defaultDurationMinutes !== undefined) category.defaultDurationMinutes = defaultDurationMinutes;
            if (expectedImpact !== undefined) category.expectedImpact = expectedImpact?.trim();
            category.updatedAt = new Date();

            await category.save();

            return reply.code(200).send({
                success: true,
                data: category
            });
        } catch (error: any) {
            request.log.error(error);
            
            if (error.name === 'ValidationError') {
                return reply.code(400).send({
                    success: false,
                    error: 'Validation error',
                    message: error.message
                });
            }

            return reply.code(500).send({
                success: false,
                error: 'Failed to update category',
                message: error.message
            });
        }
    }

    // === SOFT DELETE ===

    async softDeleteCategory(request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) {
        try {
            const { id } = request.params;

            if (!mongoose.Types.ObjectId.isValid(id)) {
                return reply.code(400).send({
                    success: false,
                    error: 'Invalid category ID format'
                });
            }

            const category = await ComplementaryTaskCategoryModel.findById(id);

            if (!category) {
                return reply.code(404).send({
                    success: false,
                    error: 'Category not found',
                    message: `No category found with ID: ${id}`
                });
            }

            if (category.isDeleted) {
                return reply.code(400).send({
                    success: false,
                    error: 'Category already deleted'
                });
            }

            category.isDeleted = true;
            category.deletedAt = new Date();
            await category.save();

            return reply.code(200).send({
                success: true,
                message: 'Category deleted successfully'
            });
        } catch (error) {
            request.log.error(error);
            return reply.code(500).send({
                success: false,
                error: 'Failed to delete category'
            });
        }
    }

    // === RESTORE ===

    async restoreCategory(request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) {
        try {
            const { id } = request.params;

            if (!mongoose.Types.ObjectId.isValid(id)) {
                return reply.code(400).send({
                    success: false,
                    error: 'Invalid category ID format'
                });
            }

            const category = await ComplementaryTaskCategoryModel.findById(id);

            if (!category) {
                return reply.code(404).send({
                    success: false,
                    error: 'Category not found',
                    message: `No category found with ID: ${id}`
                });
            }

            if (!category.isDeleted) {
                return reply.code(400).send({
                    success: false,
                    error: 'Category is not deleted'
                });
            }

            category.isDeleted = false;
            category.deletedAt = undefined;
            category.updatedAt = new Date();
            await category.save();

            return reply.code(200).send({
                success: true,
                message: 'Category restored successfully',
                data: category
            });
        } catch (error) {
            request.log.error(error);
            return reply.code(500).send({
                success: false,
                error: 'Failed to restore category'
            });
        }
    }
}
