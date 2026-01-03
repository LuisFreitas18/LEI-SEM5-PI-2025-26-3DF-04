import { describe, it, expect, jest, beforeEach, afterEach } from '@jest/globals';
import mongoose from 'mongoose';
import { ComplementaryTaskCategoryService } from '../../Services/ComplementaryTaskCategoryService';
import { ComplementaryTaskCategorySchema } from '../../Schemas/ComplementaryTaskCategorySchema';

// Mock Mongoose model
const ComplementaryTaskCategory = mongoose.model('ComplementaryTaskCategory', ComplementaryTaskCategorySchema);

// Mock Fastify request and reply
const createMockRequest = (data: any = {}) => ({
    params: data.params || {},
    query: data.query || {},
    body: data.body || {},
    log: {
        error: jest.fn(),
        info: jest.fn(),
        warn: jest.fn(),
        debug: jest.fn(),
    },
});

const createMockReply = () => {
    const reply: any = {
        code: jest.fn().mockReturnThis(),
        send: jest.fn().mockReturnThis(),
    };
    return reply;
};

/**
 * Testes unitários para ComplementaryTaskCategoryService
 * US 4.1.14 - Gestão de Categorias de Tarefas Complementares
 * Semelhante aos testes do .NET backend e outros serviços Node.js
 * Testa o serviço com database mockado
 */
describe('ComplementaryTaskCategoryService', () => {
    let service: ComplementaryTaskCategoryService;
    
    beforeEach(() => {
        service = new ComplementaryTaskCategoryService();
        jest.clearAllMocks();
    });

    afterEach(() => {
        jest.restoreAllMocks();
    });

    describe('getAllCategories', () => {
        it('should return only non-deleted categories sorted by code', async () => {
            // Arrange
            const mockCategories: any[] = [
                {
                    _id: new mongoose.Types.ObjectId(),
                    code: 'CTC001',
                    name: 'Onboard Security Check',
                    description: 'Security inspection',
                    defaultDurationMinutes: 60,
                    isDeleted: false,
                },
                {
                    _id: new mongoose.Types.ObjectId(),
                    code: 'CTC002',
                    name: 'Customs Inspection',
                    description: 'Customs verification',
                    defaultDurationMinutes: 90,
                    isDeleted: false,
                },
            ];

            const mockSort = jest.fn().mockResolvedValue(mockCategories);
            jest.spyOn(ComplementaryTaskCategory, 'find').mockReturnValue({
                sort: mockSort,
            } as any);

            const request = createMockRequest();
            const reply = createMockReply();

            // Act
            await service.getAllCategories(request as any, reply as any);

            // Assert
            expect(ComplementaryTaskCategory.find).toHaveBeenCalledWith({ isDeleted: false });
            expect(mockSort).toHaveBeenCalledWith({ code: 1 });
            expect(reply.code).toHaveBeenCalledWith(200);
            expect(reply.send).toHaveBeenCalledWith({
                success: true,
                data: mockCategories,
            });
        });

        it('should handle errors when retrieval fails', async () => {
            // Arrange
            const error = new Error('Database error');
            jest.spyOn(ComplementaryTaskCategory, 'find').mockImplementation(() => {
                throw error;
            });

            const request = createMockRequest();
            const reply = createMockReply();

            // Act
            await service.getAllCategories(request as any, reply as any);

            // Assert
            expect(reply.code).toHaveBeenCalledWith(500);
            expect(reply.send).toHaveBeenCalledWith({
                success: false,
                error: 'Failed to retrieve categories',
                message: 'Database error',
            });
        });
    });

    describe('getAllCategoriesIncludingDeleted', () => {
        it('should return all categories including deleted ones', async () => {
            // Arrange
            const mockCategories: any[] = [
                {
                    code: 'CTC001',
                    name: 'Security Check',
                    isDeleted: false,
                },
                {
                    code: 'CTC002',
                    name: 'Deleted Category',
                    isDeleted: true,
                    deletedAt: new Date(),
                },
            ];

            const mockSort = jest.fn().mockResolvedValue(mockCategories);
            jest.spyOn(ComplementaryTaskCategory, 'find').mockReturnValue({
                sort: mockSort,
            } as any);

            const request = createMockRequest();
            const reply = createMockReply();

            // Act
            await service.getAllCategoriesIncludingDeleted(request as any, reply as any);

            // Assert
            expect(ComplementaryTaskCategory.find).toHaveBeenCalledWith();
            expect(mockSort).toHaveBeenCalledWith({ code: 1 });
            expect(reply.code).toHaveBeenCalledWith(200);
            expect(reply.send).toHaveBeenCalledWith({
                success: true,
                data: mockCategories,
            });
        });

        it('should handle errors when retrieval fails', async () => {
            // Arrange
            const error = new Error('Database error');
            jest.spyOn(ComplementaryTaskCategory, 'find').mockImplementation(() => {
                throw error;
            });

            const request = createMockRequest();
            const reply = createMockReply();

            // Act
            await service.getAllCategoriesIncludingDeleted(request as any, reply as any);

            // Assert
            expect(reply.code).toHaveBeenCalledWith(500);
            expect(reply.send).toHaveBeenCalledWith({
                success: false,
                error: 'Failed to retrieve categories',
                message: 'Database error',
            });
        });
    });

    describe('getDeletedCategories', () => {
        it('should return only soft-deleted categories', async () => {
            // Arrange
            const mockCategories: any[] = [
                {
                    code: 'CTC999',
                    name: 'Deleted Category',
                    isDeleted: true,
                    deletedAt: new Date(),
                },
            ];

            const mockSort = jest.fn().mockResolvedValue(mockCategories);
            jest.spyOn(ComplementaryTaskCategory, 'find').mockReturnValue({
                sort: mockSort,
            } as any);

            const request = createMockRequest();
            const reply = createMockReply();

            // Act
            await service.getDeletedCategories(request as any, reply as any);

            // Assert
            expect(ComplementaryTaskCategory.find).toHaveBeenCalledWith({ isDeleted: true });
            expect(mockSort).toHaveBeenCalledWith({ code: 1 });
            expect(reply.code).toHaveBeenCalledWith(200);
            expect(reply.send).toHaveBeenCalledWith({
                success: true,
                data: mockCategories,
            });
        });

        it('should handle errors when retrieval fails', async () => {
            // Arrange
            const error = new Error('Database error');
            jest.spyOn(ComplementaryTaskCategory, 'find').mockImplementation(() => {
                throw error;
            });

            const request = createMockRequest();
            const reply = createMockReply();

            // Act
            await service.getDeletedCategories(request as any, reply as any);

            // Assert
            expect(reply.code).toHaveBeenCalledWith(500);
            expect(reply.send).toHaveBeenCalledWith({
                success: false,
                error: 'Failed to retrieve deleted categories',
            });
        });
    });

    describe('getCategoryById', () => {
        it('should return category when valid ID is provided', async () => {
            // Arrange
            const categoryId = new mongoose.Types.ObjectId().toString();
            const mockCategory = {
                _id: categoryId,
                code: 'CTC001',
                name: 'Onboard Security Check',
                description: 'Security inspection',
                defaultDurationMinutes: 60,
                isDeleted: false,
            };

            jest.spyOn(ComplementaryTaskCategory, 'findById').mockResolvedValue(mockCategory as any);

            const request = createMockRequest({ params: { id: categoryId } });
            const reply = createMockReply();

            // Act
            await service.getCategoryById(request as any, reply as any);

            // Assert
            expect(ComplementaryTaskCategory.findById).toHaveBeenCalledWith(categoryId);
            expect(reply.code).toHaveBeenCalledWith(200);
            expect(reply.send).toHaveBeenCalledWith({
                success: true,
                data: mockCategory,
            });
        });

        it('should return 400 when invalid ID format is provided', async () => {
            // Arrange
            const request = createMockRequest({ params: { id: 'invalid-id' } });
            const reply = createMockReply();

            // Act
            await service.getCategoryById(request as any, reply as any);

            // Assert
            expect(reply.code).toHaveBeenCalledWith(400);
            expect(reply.send).toHaveBeenCalledWith({
                success: false,
                error: 'Invalid category ID format',
            });
        });

        it('should return 404 when category is not found', async () => {
            // Arrange
            const categoryId = new mongoose.Types.ObjectId().toString();
            jest.spyOn(ComplementaryTaskCategory, 'findById').mockResolvedValue(null);

            const request = createMockRequest({ params: { id: categoryId } });
            const reply = createMockReply();

            // Act
            await service.getCategoryById(request as any, reply as any);

            // Assert
            expect(reply.code).toHaveBeenCalledWith(404);
            expect(reply.send).toHaveBeenCalledWith({
                success: false,
                error: 'Category not found',
                message: `No category found with ID: ${categoryId}`,
            });
        });

        it('should handle errors when retrieval fails', async () => {
            // Arrange
            const categoryId = new mongoose.Types.ObjectId().toString();
            const error = new Error('Database error');
            jest.spyOn(ComplementaryTaskCategory, 'findById').mockImplementation(() => {
                throw error;
            });

            const request = createMockRequest({ params: { id: categoryId } });
            const reply = createMockReply();

            // Act
            await service.getCategoryById(request as any, reply as any);

            // Assert
            expect(reply.code).toHaveBeenCalledWith(500);
            expect(reply.send).toHaveBeenCalledWith({
                success: false,
                error: 'Failed to retrieve category',
            });
        });
    });

    describe('getCategoryByCode', () => {
        it('should return category when valid code is provided', async () => {
            // Arrange
            const mockCategory = {
                _id: new mongoose.Types.ObjectId(),
                code: 'CTC001',
                name: 'Security Check',
                description: 'Security inspection',
                isDeleted: false,
            };

            jest.spyOn(ComplementaryTaskCategory, 'findOne').mockResolvedValue(mockCategory as any);

            const request = createMockRequest({ params: { code: 'ctc001' } });
            const reply = createMockReply();

            // Act
            await service.getCategoryByCode(request as any, reply as any);

            // Assert
            expect(ComplementaryTaskCategory.findOne).toHaveBeenCalledWith({
                code: 'CTC001',
                isDeleted: false,
            });
            expect(reply.code).toHaveBeenCalledWith(200);
            expect(reply.send).toHaveBeenCalledWith({
                success: true,
                data: mockCategory,
            });
        });

        it('should return 404 when category code is not found', async () => {
            // Arrange
            jest.spyOn(ComplementaryTaskCategory, 'findOne').mockResolvedValue(null);

            const request = createMockRequest({ params: { code: 'INVALID' } });
            const reply = createMockReply();

            // Act
            await service.getCategoryByCode(request as any, reply as any);

            // Assert
            expect(reply.code).toHaveBeenCalledWith(404);
            expect(reply.send).toHaveBeenCalledWith({
                success: false,
                error: 'Category not found',
                message: 'No category found with code: INVALID',
            });
        });

        it('should handle errors when retrieval fails', async () => {
            // Arrange
            const error = new Error('Database error');
            jest.spyOn(ComplementaryTaskCategory, 'findOne').mockImplementation(() => {
                throw error;
            });

            const request = createMockRequest({ params: { code: 'CTC001' } });
            const reply = createMockReply();

            // Act
            await service.getCategoryByCode(request as any, reply as any);

            // Assert
            expect(reply.code).toHaveBeenCalledWith(500);
            expect(reply.send).toHaveBeenCalledWith({
                success: false,
                error: 'Failed to retrieve category',
            });
        });
    });

    describe('createCategory', () => {
        it('should create a new category with valid data', async () => {
            // Arrange
            const categoryData = {
                code: 'CTC999',
                name: 'New Category',
                description: 'Test category',
                defaultDurationMinutes: 45,
                expectedImpact: 'Minor delay',
            };

            const savedCategory = {
                ...categoryData,
                _id: new mongoose.Types.ObjectId(),
                code: 'CTC999',
                isDeleted: false,
                createdAt: new Date(),
                save: jest.fn(),
            };

            jest.spyOn(ComplementaryTaskCategory, 'findOne').mockResolvedValue(null);
            jest.spyOn(ComplementaryTaskCategory.prototype, 'save').mockResolvedValue(savedCategory as any);

            const request = createMockRequest({ body: categoryData });
            const reply = createMockReply();

            // Act
            await service.createCategory(request as any, reply as any);

            // Assert
            expect(ComplementaryTaskCategory.findOne).toHaveBeenCalledWith({ code: 'CTC999' });
            expect(reply.code).toHaveBeenCalledWith(201);
            expect(reply.send).toHaveBeenCalledWith(
                expect.objectContaining({
                    success: true,
                    data: expect.objectContaining({
                        code: 'CTC999',
                        name: 'New Category',
                        description: 'Test category',
                        defaultDurationMinutes: 45,
                        expectedImpact: 'Minor delay',
                        isDeleted: false,
                    }),
                })
            );
        });

        it('should return 400 when required fields are missing', async () => {
            // Arrange
            const request = createMockRequest({ 
                body: { description: 'Missing code and name' } 
            });
            const reply = createMockReply();

            // Act
            await service.createCategory(request as any, reply as any);

            // Assert
            expect(reply.code).toHaveBeenCalledWith(400);
            expect(reply.send).toHaveBeenCalledWith({
                success: false,
                error: 'Validation error',
                message: 'Code and name are required',
            });
        });

        it('should return 409 when category code already exists', async () => {
            // Arrange
            const categoryData = {
                code: 'CTC001',
                name: 'Duplicate Category',
            };

            const existingCategory = {
                _id: new mongoose.Types.ObjectId(),
                code: 'CTC001',
                name: 'Existing Category',
            };

            jest.spyOn(ComplementaryTaskCategory, 'findOne').mockResolvedValue(existingCategory as any);

            const request = createMockRequest({ body: categoryData });
            const reply = createMockReply();

            // Act
            await service.createCategory(request as any, reply as any);

            // Assert
            expect(reply.code).toHaveBeenCalledWith(409);
            expect(reply.send).toHaveBeenCalledWith({
                success: false,
                error: 'Conflict',
                message: "Category with code 'CTC001' already exists",
            });
        });

        it('should return 400 when validation error occurs', async () => {
            // Arrange
            const categoryData = {
                code: 'ABC',
                name: 'Test',
            };

            jest.spyOn(ComplementaryTaskCategory, 'findOne').mockResolvedValue(null);
            
            const validationError = new Error('Validation failed');
            (validationError as any).name = 'ValidationError';
            jest.spyOn(ComplementaryTaskCategory.prototype, 'save').mockRejectedValue(validationError);

            const request = createMockRequest({ body: categoryData });
            const reply = createMockReply();

            // Act
            await service.createCategory(request as any, reply as any);

            // Assert
            expect(reply.code).toHaveBeenCalledWith(400);
            expect(reply.send).toHaveBeenCalledWith({
                success: false,
                error: 'Validation error',
                message: 'Validation failed',
            });
        });

        it('should handle general errors during creation', async () => {
            // Arrange
            const categoryData = {
                code: 'CTC999',
                name: 'Test Category',
            };

            jest.spyOn(ComplementaryTaskCategory, 'findOne').mockResolvedValue(null);
            
            const error = new Error('Database error');
            jest.spyOn(ComplementaryTaskCategory.prototype, 'save').mockRejectedValue(error);

            const request = createMockRequest({ body: categoryData });
            const reply = createMockReply();

            // Act
            await service.createCategory(request as any, reply as any);

            // Assert
            expect(reply.code).toHaveBeenCalledWith(500);
            expect(reply.send).toHaveBeenCalledWith({
                success: false,
                error: 'Failed to create category',
                message: 'Database error',
            });
        });
    });

    describe('updateCategory', () => {
        it('should update category with valid data', async () => {
            // Arrange
            const categoryId = new mongoose.Types.ObjectId().toString();
            const updateData = {
                name: 'Updated Name',
                description: 'Updated description',
                defaultDurationMinutes: 120,
                expectedImpact: 'Moderate delay',
            };

            const mockCategory = {
                _id: categoryId,
                code: 'CTC001',
                name: 'Original Name',
                description: 'Original description',
                isDeleted: false,
                save: jest.fn().mockResolvedValue(true),
            };

            jest.spyOn(ComplementaryTaskCategory, 'findById').mockResolvedValue(mockCategory as any);

            const request = createMockRequest({
                params: { id: categoryId },
                body: updateData,
            });
            const reply = createMockReply();

            // Act
            await service.updateCategory(request as any, reply as any);

            // Assert
            expect(ComplementaryTaskCategory.findById).toHaveBeenCalledWith(categoryId);
            expect(mockCategory.name).toBe('Updated Name');
            expect(mockCategory.description).toBe('Updated description');
            expect(mockCategory.save).toHaveBeenCalled();
            expect(reply.code).toHaveBeenCalledWith(200);
            expect(reply.send).toHaveBeenCalledWith({
                success: true,
                data: mockCategory,
            });
        });

        it('should return 400 for invalid category ID format', async () => {
            // Arrange
            const request = createMockRequest({
                params: { id: 'invalid-id' },
                body: { name: 'Updated' },
            });
            const reply = createMockReply();

            // Act
            await service.updateCategory(request as any, reply as any);

            // Assert
            expect(reply.code).toHaveBeenCalledWith(400);
            expect(reply.send).toHaveBeenCalledWith({
                success: false,
                error: 'Invalid category ID format',
            });
        });

        it('should return 404 when category does not exist', async () => {
            // Arrange
            const categoryId = new mongoose.Types.ObjectId().toString();
            jest.spyOn(ComplementaryTaskCategory, 'findById').mockResolvedValue(null);

            const request = createMockRequest({
                params: { id: categoryId },
                body: { name: 'Updated' },
            });
            const reply = createMockReply();

            // Act
            await service.updateCategory(request as any, reply as any);

            // Assert
            expect(reply.code).toHaveBeenCalledWith(404);
            expect(reply.send).toHaveBeenCalledWith({
                success: false,
                error: 'Category not found',
                message: `No category found with ID: ${categoryId}`,
            });
        });

        it('should return 400 when trying to update deleted category', async () => {
            // Arrange
            const categoryId = new mongoose.Types.ObjectId().toString();
            const mockCategory = {
                _id: categoryId,
                code: 'CTC001',
                name: 'Deleted Category',
                isDeleted: true,
            };

            jest.spyOn(ComplementaryTaskCategory, 'findById').mockResolvedValue(mockCategory as any);

            const request = createMockRequest({
                params: { id: categoryId },
                body: { name: 'Updated' },
            });
            const reply = createMockReply();

            // Act
            await service.updateCategory(request as any, reply as any);

            // Assert
            expect(reply.code).toHaveBeenCalledWith(400);
            expect(reply.send).toHaveBeenCalledWith({
                success: false,
                error: 'Cannot update deleted category',
            });
        });

        it('should handle validation errors during update', async () => {
            // Arrange
            const categoryId = new mongoose.Types.ObjectId().toString();
            const mockCategory = {
                _id: categoryId,
                code: 'CTC001',
                name: 'Test',
                isDeleted: false,
                save: jest.fn().mockRejectedValue(Object.assign(new Error('Validation failed'), { name: 'ValidationError' })),
            };

            jest.spyOn(ComplementaryTaskCategory, 'findById').mockResolvedValue(mockCategory as any);

            const request = createMockRequest({
                params: { id: categoryId },
                body: { name: 'Updated' },
            });
            const reply = createMockReply();

            // Act
            await service.updateCategory(request as any, reply as any);

            // Assert
            expect(reply.code).toHaveBeenCalledWith(400);
            expect(reply.send).toHaveBeenCalledWith({
                success: false,
                error: 'Validation error',
                message: 'Validation failed',
            });
        });
    });

    describe('softDeleteCategory', () => {
        it('should soft-delete category successfully', async () => {
            // Arrange
            const categoryId = new mongoose.Types.ObjectId().toString();
            const mockCategory = {
                _id: categoryId,
                code: 'CTC001',
                name: 'Category to Delete',
                isDeleted: false,
                save: jest.fn().mockResolvedValue(true),
            };

            jest.spyOn(ComplementaryTaskCategory, 'findById').mockResolvedValue(mockCategory as any);

            const request = createMockRequest({ params: { id: categoryId } });
            const reply = createMockReply();

            // Act
            await service.softDeleteCategory(request as any, reply as any);

            // Assert
            expect(ComplementaryTaskCategory.findById).toHaveBeenCalledWith(categoryId);
            expect(mockCategory.isDeleted).toBe(true);
            expect(mockCategory.save).toHaveBeenCalled();
            expect(reply.code).toHaveBeenCalledWith(200);
            expect(reply.send).toHaveBeenCalledWith({
                success: true,
                message: 'Category deleted successfully',
            });
        });

        it('should return 400 for invalid category ID format', async () => {
            // Arrange
            const request = createMockRequest({ params: { id: 'invalid-id' } });
            const reply = createMockReply();

            // Act
            await service.softDeleteCategory(request as any, reply as any);

            // Assert
            expect(reply.code).toHaveBeenCalledWith(400);
            expect(reply.send).toHaveBeenCalledWith({
                success: false,
                error: 'Invalid category ID format',
            });
        });

        it('should return 404 when category is not found', async () => {
            // Arrange
            const categoryId = new mongoose.Types.ObjectId().toString();
            jest.spyOn(ComplementaryTaskCategory, 'findById').mockResolvedValue(null);

            const request = createMockRequest({ params: { id: categoryId } });
            const reply = createMockReply();

            // Act
            await service.softDeleteCategory(request as any, reply as any);

            // Assert
            expect(reply.code).toHaveBeenCalledWith(404);
            expect(reply.send).toHaveBeenCalledWith({
                success: false,
                error: 'Category not found',
                message: `No category found with ID: ${categoryId}`,
            });
        });

        it('should return 400 when category is already deleted', async () => {
            // Arrange
            const categoryId = new mongoose.Types.ObjectId().toString();
            const mockCategory = {
                _id: categoryId,
                code: 'CTC001',
                name: 'Already Deleted',
                isDeleted: true,
            };

            jest.spyOn(ComplementaryTaskCategory, 'findById').mockResolvedValue(mockCategory as any);

            const request = createMockRequest({ params: { id: categoryId } });
            const reply = createMockReply();

            // Act
            await service.softDeleteCategory(request as any, reply as any);

            // Assert
            expect(reply.code).toHaveBeenCalledWith(400);
            expect(reply.send).toHaveBeenCalledWith({
                success: false,
                error: 'Category already deleted',
            });
        });

        it('should handle errors when soft-delete fails', async () => {
            // Arrange
            const categoryId = new mongoose.Types.ObjectId().toString();
            const error = new Error('Database error');
            jest.spyOn(ComplementaryTaskCategory, 'findById').mockImplementation(() => {
                throw error;
            });

            const request = createMockRequest({ params: { id: categoryId } });
            const reply = createMockReply();

            // Act
            await service.softDeleteCategory(request as any, reply as any);

            // Assert
            expect(reply.code).toHaveBeenCalledWith(500);
            expect(reply.send).toHaveBeenCalledWith({
                success: false,
                error: 'Failed to delete category',
            });
        });
    });

    describe('restoreCategory', () => {
        it('should restore soft-deleted category successfully', async () => {
            // Arrange
            const categoryId = new mongoose.Types.ObjectId().toString();
            const mockCategory = {
                _id: categoryId,
                code: 'CTC001',
                name: 'Deleted Category',
                isDeleted: true,
                deletedAt: new Date(),
                save: jest.fn().mockResolvedValue(true),
            };

            jest.spyOn(ComplementaryTaskCategory, 'findById').mockResolvedValue(mockCategory as any);

            const request = createMockRequest({ params: { id: categoryId } });
            const reply = createMockReply();

            // Act
            await service.restoreCategory(request as any, reply as any);

            // Assert
            expect(ComplementaryTaskCategory.findById).toHaveBeenCalledWith(categoryId);
            expect(mockCategory.isDeleted).toBe(false);
            expect(mockCategory.deletedAt).toBeUndefined();
            expect(mockCategory.save).toHaveBeenCalled();
            expect(reply.code).toHaveBeenCalledWith(200);
            expect(reply.send).toHaveBeenCalledWith({
                success: true,
                message: 'Category restored successfully',
                data: mockCategory,
            });
        });

        it('should return 400 for invalid category ID format', async () => {
            // Arrange
            const request = createMockRequest({ params: { id: 'invalid-id' } });
            const reply = createMockReply();

            // Act
            await service.restoreCategory(request as any, reply as any);

            // Assert
            expect(reply.code).toHaveBeenCalledWith(400);
            expect(reply.send).toHaveBeenCalledWith({
                success: false,
                error: 'Invalid category ID format',
            });
        });

        it('should return 404 when category is not found', async () => {
            // Arrange
            const categoryId = new mongoose.Types.ObjectId().toString();
            jest.spyOn(ComplementaryTaskCategory, 'findById').mockResolvedValue(null);

            const request = createMockRequest({ params: { id: categoryId } });
            const reply = createMockReply();

            // Act
            await service.restoreCategory(request as any, reply as any);

            // Assert
            expect(reply.code).toHaveBeenCalledWith(404);
            expect(reply.send).toHaveBeenCalledWith({
                success: false,
                error: 'Category not found',
                message: `No category found with ID: ${categoryId}`,
            });
        });

        it('should return 400 when category is not deleted', async () => {
            // Arrange
            const categoryId = new mongoose.Types.ObjectId().toString();
            const mockCategory = {
                _id: categoryId,
                code: 'CTC001',
                name: 'Active Category',
                isDeleted: false,
            };

            jest.spyOn(ComplementaryTaskCategory, 'findById').mockResolvedValue(mockCategory as any);

            const request = createMockRequest({ params: { id: categoryId } });
            const reply = createMockReply();

            // Act
            await service.restoreCategory(request as any, reply as any);

            // Assert
            expect(reply.code).toHaveBeenCalledWith(400);
            expect(reply.send).toHaveBeenCalledWith({
                success: false,
                error: 'Category is not deleted',
            });
        });

        it('should handle errors when restore fails', async () => {
            // Arrange
            const categoryId = new mongoose.Types.ObjectId().toString();
            const error = new Error('Database error');
            jest.spyOn(ComplementaryTaskCategory, 'findById').mockImplementation(() => {
                throw error;
            });

            const request = createMockRequest({ params: { id: categoryId } });
            const reply = createMockReply();

            // Act
            await service.restoreCategory(request as any, reply as any);

            // Assert
            expect(reply.code).toHaveBeenCalledWith(500);
            expect(reply.send).toHaveBeenCalledWith({
                success: false,
                error: 'Failed to restore category',
            });
        });
    });
});
