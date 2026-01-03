import { describe, it, expect, jest, beforeEach, afterEach } from '@jest/globals';
import mongoose from 'mongoose';
import { ComplementaryTaskService } from '../../Services/ComplementaryTaskService';
import { ComplementaryTaskSchema } from '../../Schemas/ComplementaryTaskSchema';
import { TaskStatus, TaskCategory } from '../../Interfaces/ComplementaryTask';
import { OperationExecutionSchema } from '../../Schemas/OperationExecutionSchema';

// Mock Mongoose models
const ComplementaryTask = mongoose.model('ComplementaryTask', ComplementaryTaskSchema);
const OperationExecution = mongoose.models.OperationExecution || mongoose.model('OperationExecution', OperationExecutionSchema);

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
 * Testes unitários para ComplementaryTaskService
 * Semelhante aos testes do .NET backend (QualificationServiceTests.cs, StaffMemberServiceTests.cs)
 * Testa o serviço com database mockado
 */
describe('ComplementaryTaskService', () => {
    let service: ComplementaryTaskService;
    
    beforeEach(() => {
        service = new ComplementaryTaskService();
        jest.clearAllMocks();
    });

    afterEach(() => {
        jest.restoreAllMocks();
    });

    describe('getAllComplementaryTasks', () => {
        it('should return all complementary tasks including deleted', async () => {
            // Arrange
            const mockTasks = [
                {
                    _id: new mongoose.Types.ObjectId(),
                    taskId: 'TASK-0001',
                    category: TaskCategory.Maintenance,
                    description: 'Engine maintenance',
                    responsibleTeam: 'Engineering',
                    status: TaskStatus.Ongoing,
                    suspendCargoOperations: true,
                    isDeleted: false,
                },
                {
                    _id: new mongoose.Types.ObjectId(),
                    taskId: 'TASK-0002',
                    category: TaskCategory.Inspection,
                    description: 'Safety inspection',
                    responsibleTeam: 'Safety Team',
                    status: TaskStatus.Completed,
                    suspendCargoOperations: false,
                    isDeleted: true,
                },
            ];

            const mockPopulate = jest.fn().mockReturnThis();
            const mockSort = jest.fn().mockResolvedValue(mockTasks);
            jest.spyOn(ComplementaryTask, 'find').mockReturnValue({
                populate: mockPopulate,
                sort: mockSort,
            } as any);

            const request = createMockRequest();
            const reply = createMockReply();

            // Act
            await service.getAllComplementaryTasks(request as any, reply as any);

            // Assert
            expect(ComplementaryTask.find).toHaveBeenCalledWith();
            expect(mockPopulate).toHaveBeenCalledWith('vesselVisitExecutionId');
            expect(mockSort).toHaveBeenCalledWith({ startTime: -1 });
            expect(reply.code).toHaveBeenCalledWith(200);
            expect(reply.send).toHaveBeenCalledWith({
                success: true,
                data: mockTasks,
            });
        });

        it('should handle errors when retrieving tasks fails', async () => {
            // Arrange
            const error = new Error('Database connection failed');
            jest.spyOn(ComplementaryTask, 'find').mockImplementation(() => {
                throw error;
            });

            const request = createMockRequest();
            const reply = createMockReply();

            // Act
            await service.getAllComplementaryTasks(request as any, reply as any);

            // Assert
            expect(reply.code).toHaveBeenCalledWith(500);
            expect(reply.send).toHaveBeenCalledWith({
                success: false,
                error: 'Failed to retrieve complementary tasks',
                message: 'Database connection failed',
            });
        });
    });

    describe('getNonDeletedComplementaryTasks', () => {
        it('should return only non-deleted tasks', async () => {
            // Arrange
            const mockTasks: any[] = [
                {
                    _id: new mongoose.Types.ObjectId(),
                    taskId: 'TASK-0001',
                    category: TaskCategory.Maintenance,
                    status: TaskStatus.Ongoing,
                    isDeleted: false,
                },
                {
                    _id: new mongoose.Types.ObjectId(),
                    taskId: 'TASK-0003',
                    category: TaskCategory.Refueling,
                    status: TaskStatus.Completed,
                    isDeleted: false,
                },
            ];

            const mockPopulate = jest.fn().mockReturnThis();
            const mockSort = jest.fn().mockResolvedValue(mockTasks);
            jest.spyOn(ComplementaryTask, 'find').mockReturnValue({
                populate: mockPopulate,
                sort: mockSort,
            } as any);

            const request = createMockRequest();
            const reply = createMockReply();

            // Act
            await service.getNonDeletedComplementaryTasks(request as any, reply as any);

            // Assert
            expect(ComplementaryTask.find).toHaveBeenCalledWith({ isDeleted: false });
            expect(reply.code).toHaveBeenCalledWith(200);
            expect(reply.send).toHaveBeenCalledWith({
                success: true,
                data: mockTasks,
            });
        });
    });

    describe('getSoftDeletedComplementaryTasks', () => {
        it('should return only soft-deleted tasks', async () => {
            // Arrange
            const mockTasks: any[] = [
                {
                    _id: new mongoose.Types.ObjectId(),
                    taskId: 'TASK-0002',
                    category: TaskCategory.Inspection,
                    status: TaskStatus.Cancelled,
                    isDeleted: true,
                },
            ];

            const mockPopulate = jest.fn().mockReturnThis();
            const mockSort = jest.fn().mockResolvedValue(mockTasks);
            jest.spyOn(ComplementaryTask, 'find').mockReturnValue({
                populate: mockPopulate,
                sort: mockSort,
            } as any);

            const request = createMockRequest();
            const reply = createMockReply();

            // Act
            await service.getSoftDeletedComplementaryTasks(request as any, reply as any);

            // Assert
            expect(ComplementaryTask.find).toHaveBeenCalledWith({ isDeleted: true });
            expect(reply.code).toHaveBeenCalledWith(200);
        });
    });

    describe('getComplementaryTaskById', () => {
        it('should return task when valid ID is provided', async () => {
            // Arrange
            const taskId = new mongoose.Types.ObjectId().toString();
            const mockTask = {
                _id: taskId,
                taskId: 'TASK-0001',
                category: TaskCategory.Maintenance,
                description: 'Engine check',
                status: TaskStatus.Ongoing,
            };

            const mockPopulate = jest.fn().mockReturnThis();
            const mockPopulate2 = jest.fn().mockResolvedValue(mockTask as any);
            jest.spyOn(ComplementaryTask, 'findById').mockReturnValue({
                populate: mockPopulate.mockReturnValue({
                    populate: mockPopulate2
                }),
            } as any);

            const request = createMockRequest({ params: { id: taskId } });
            const reply = createMockReply();

            // Act
            await service.getComplementaryTaskById(request as any, reply as any);

            // Assert
            expect(ComplementaryTask.findById).toHaveBeenCalledWith(taskId);
            expect(reply.code).toHaveBeenCalledWith(200);
            expect(reply.send).toHaveBeenCalledWith({
                success: true,
                data: mockTask,
            });
        });

        it('should return 400 when invalid ID format is provided', async () => {
            // Arrange
            const request = createMockRequest({ params: { id: 'invalid-id' } });
            const reply = createMockReply();

            // Act
            await service.getComplementaryTaskById(request as any, reply as any);

            // Assert
            expect(reply.code).toHaveBeenCalledWith(400);
            expect(reply.send).toHaveBeenCalledWith({
                success: false,
                error: 'Invalid complementary task ID format',
            });
        });

        it('should return 404 when task is not found', async () => {
            // Arrange
            const taskId = new mongoose.Types.ObjectId().toString();
            const mockPopulate = jest.fn().mockReturnThis();
            const mockPopulate2 = jest.fn().mockResolvedValue(null as any);
            jest.spyOn(ComplementaryTask, 'findById').mockReturnValue({
                populate: mockPopulate.mockReturnValue({
                    populate: mockPopulate2
                }),
            } as any);

            const request = createMockRequest({ params: { id: taskId } });
            const reply = createMockReply();

            // Act
            await service.getComplementaryTaskById(request as any, reply as any);

            // Assert
            expect(reply.code).toHaveBeenCalledWith(404);
            expect(reply.send).toHaveBeenCalledWith({
                success: false,
                error: 'Complementary task not found',
            });
        });
    });

    describe('searchComplementaryTasks', () => {
        it('should search tasks by status', async () => {
            // Arrange
            const mockTasks: any[] = [
                {
                    taskId: 'TASK-0001',
                    status: TaskStatus.Ongoing,
                    isDeleted: false,
                },
            ];

            const mockPopulate = jest.fn().mockReturnThis();
            const mockSort = jest.fn().mockResolvedValue(mockTasks);
            jest.spyOn(ComplementaryTask, 'find').mockReturnValue({
                populate: mockPopulate,
                sort: mockSort,
            } as any);

            const request = createMockRequest({
                query: { status: 'Ongoing' },
            });
            const reply = createMockReply();

            // Act
            await service.searchComplementaryTasks(request as any, reply as any);

            // Assert
            expect(ComplementaryTask.find).toHaveBeenCalledWith({
                isDeleted: false,
                status: 'Ongoing',
            });
            expect(reply.code).toHaveBeenCalledWith(200);
            expect(reply.send).toHaveBeenCalledWith({
                success: true,
                data: mockTasks,
                count: 1,
            });
        });

        it('should search tasks by category', async () => {
            // Arrange
            const categoryId = new mongoose.Types.ObjectId().toString();
            const mockTasks: any[] = [
                {
                    taskId: 'TASK-0001',
                    categoryId: categoryId,
                    isDeleted: false,
                },
            ];

            const mockPopulate = jest.fn().mockReturnThis();
            const mockSort = jest.fn().mockResolvedValue(mockTasks);
            jest.spyOn(ComplementaryTask, 'find').mockReturnValue({
                populate: mockPopulate,
                sort: mockSort,
            } as any);

            const request = createMockRequest({
                query: { categoryId: categoryId },
            });
            const reply = createMockReply();

            // Act
            await service.searchComplementaryTasks(request as any, reply as any);

            // Assert
            expect(ComplementaryTask.find).toHaveBeenCalledWith({
                isDeleted: false,
                categoryId: categoryId,
            });
            expect(reply.code).toHaveBeenCalledWith(200);
        });

        it('should return 400 for invalid vesselVisitExecutionId', async () => {
            // Arrange
            const request = createMockRequest({
                query: { vesselVisitExecutionId: 'invalid-id' },
            });
            const reply = createMockReply();

            // Act
            await service.searchComplementaryTasks(request as any, reply as any);

            // Assert
            expect(reply.code).toHaveBeenCalledWith(400);
            expect(reply.send).toHaveBeenCalledWith({
                success: false,
                error: 'Invalid vessel visit execution ID format',
            });
        });
    });

    describe('getOngoingTasks', () => {
        it('should return only ongoing tasks that suspend cargo operations', async () => {
            // Arrange
            const mockTasks: any[] = [
                {
                    taskId: 'TASK-0001',
                    status: TaskStatus.Ongoing,
                    suspendCargoOperations: true,
                    isDeleted: false,
                },
            ];

            const mockPopulate = jest.fn().mockReturnThis();
            const mockSort = jest.fn().mockResolvedValue(mockTasks);
            jest.spyOn(ComplementaryTask, 'find').mockReturnValue({
                populate: mockPopulate,
                sort: mockSort,
            } as any);

            const request = createMockRequest();
            const reply = createMockReply();

            // Act
            await service.getOngoingTasks(request as any, reply as any);

            // Assert
            expect(ComplementaryTask.find).toHaveBeenCalledWith({
                isDeleted: false,
                status: TaskStatus.Ongoing,
                suspendCargoOperations: true,
            });
            expect(reply.code).toHaveBeenCalledWith(200);
            expect(reply.send).toHaveBeenCalledWith({
                success: true,
                data: mockTasks,
                count: 1,
            });
        });
    });

    describe('createComplementaryTask', () => {
        it('should create a new complementary task with valid data', async () => {
            // Arrange
            const categoryId = new mongoose.Types.ObjectId().toString();
            const taskData = {
                categoryId: categoryId,
                description: 'Engine maintenance',
                responsibleTeam: 'Engineering',
                startTime: new Date(),
                status: TaskStatus.Ongoing,
                suspendCargoOperations: true,
            };

            const savedTask = {
                ...taskData,
                _id: new mongoose.Types.ObjectId(),
                taskId: 'TASK-0001',
                populate: jest.fn().mockResolvedValue(undefined),
            };

            // Mock ComplementaryTaskCategory model
            const mockCategoryModel = {
                findOne: jest.fn().mockResolvedValue({ _id: categoryId, isDeleted: false }),
            };
            
            jest.spyOn(mongoose, 'model').mockImplementation((modelName: string) => {
                if (modelName === 'ComplementaryTaskCategory') {
                    return mockCategoryModel as any;
                }
                return {} as any;
            });

            // Mock OperationExecution.find() for delayed operations check
            jest.spyOn(OperationExecution, 'find').mockResolvedValue([] as any);

            jest.spyOn(ComplementaryTask.prototype, 'save').mockResolvedValue(savedTask as any);
            jest.spyOn(ComplementaryTask, 'countDocuments').mockResolvedValue(0);

            const request = createMockRequest({ body: taskData });
            const reply = createMockReply();

            // Act
            await service.createComplementaryTask(request as any, reply as any);

            // Assert
            expect(reply.code).toHaveBeenCalledWith(201);
            expect(reply.send).toHaveBeenCalledWith({
                success: true,
                data: savedTask,
                message: 'Complementary task created successfully',
            });
        });

        it('should return 404 when vesselVisitExecution does not exist', async () => {
            // Arrange
            const categoryId = new mongoose.Types.ObjectId().toString();
            const vveId = new mongoose.Types.ObjectId().toString();
            const taskData = {
                categoryId: categoryId,
                vesselVisitExecutionId: vveId,
                description: 'Engine maintenance',
                responsibleTeam: 'Engineering',
                startTime: new Date(),
                status: TaskStatus.Ongoing,
                suspendCargoOperations: true,
            };

            let modelCallCount = 0;
            jest.spyOn(mongoose, 'model').mockImplementation((modelName: string) => {
                modelCallCount++;
                if (modelCallCount === 1) {
                    // First call is for ComplementaryTaskCategory
                    return {
                        findOne: jest.fn().mockResolvedValue({ _id: categoryId, isDeleted: false }),
                    } as any;
                } else {
                    // Second call is for VesselVisitExecution
                    return {
                        findById: jest.fn().mockResolvedValue(null),
                    } as any;
                }
            });

            const request = createMockRequest({ body: taskData });
            const reply = createMockReply();

            // Act
            await service.createComplementaryTask(request as any, reply as any);

            // Assert
            expect(reply.code).toHaveBeenCalledWith(404);
            expect(reply.send).toHaveBeenCalledWith({
                success: false,
                error: 'Vessel visit execution not found',
            });
        });

        it('should return 400 for invalid categoryId format', async () => {
            // Arrange
            const taskData = {
                categoryId: 'invalid-id',
                description: 'Engine maintenance',
            };

            const request = createMockRequest({ body: taskData });
            const reply = createMockReply();

            // Act
            await service.createComplementaryTask(request as any, reply as any);

            // Assert
            expect(reply.code).toHaveBeenCalledWith(400);
            expect(reply.send).toHaveBeenCalledWith({
                success: false,
                error: 'Invalid category ID format',
            });
        });
    });

    describe('updateComplementaryTask', () => {
        it('should update task with valid data', async () => {
            // Arrange
            const taskId = new mongoose.Types.ObjectId().toString();
            const updateData = {
                description: 'Updated description',
                status: TaskStatus.Completed,
            };

            const mockTask = {
                _id: taskId,
                taskId: 'TASK-0001',
                description: 'Original description',
                status: TaskStatus.Ongoing,
            };

            const mockPopulate1 = jest.fn().mockReturnThis();
            const mockPopulate2 = jest.fn().mockResolvedValue({
                _id: taskId,
                taskId: 'TASK-0001',
                ...updateData,
            } as any);

            jest.spyOn(ComplementaryTask, 'findById').mockResolvedValue(mockTask as any);
            jest.spyOn(ComplementaryTask, 'findByIdAndUpdate').mockReturnValue({
                populate: mockPopulate1.mockReturnValue({
                    populate: mockPopulate2
                }),
            } as any);

            const request = createMockRequest({
                params: { id: taskId },
                body: updateData,
            });
            const reply = createMockReply();

            // Act
            await service.updateComplementaryTask(request as any, reply as any);

            // Assert
            expect(ComplementaryTask.findById).toHaveBeenCalledWith(taskId);
            expect(reply.code).toHaveBeenCalledWith(200);
        });

        it('should return 400 for invalid task ID format', async () => {
            // Arrange
            const request = createMockRequest({
                params: { id: 'invalid-id' },
                body: { description: 'Updated' },
            });
            const reply = createMockReply();

            // Act
            await service.updateComplementaryTask(request as any, reply as any);

            // Assert
            expect(reply.code).toHaveBeenCalledWith(400);
            expect(reply.send).toHaveBeenCalledWith({
                success: false,
                error: 'Invalid complementary task ID format',
            });
        });

        it('should return 404 when task does not exist', async () => {
            // Arrange
            const taskId = new mongoose.Types.ObjectId().toString();
            jest.spyOn(ComplementaryTask, 'findById').mockResolvedValue(null);

            const request = createMockRequest({
                params: { id: taskId },
                body: { description: 'Updated' },
            });
            const reply = createMockReply();

            // Act
            await service.updateComplementaryTask(request as any, reply as any);

            // Assert
            expect(reply.code).toHaveBeenCalledWith(404);
            expect(reply.send).toHaveBeenCalledWith({
                success: false,
                error: 'Complementary task not found',
            });
        });
    });
});
