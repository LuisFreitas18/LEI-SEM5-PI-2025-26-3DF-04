import { describe, it, expect, jest, beforeEach, afterEach } from '@jest/globals';
import mongoose from 'mongoose';
import { OperationExecutionService } from '../../Services/OperationExecutionService';
import { OperationExecutionSchema } from '../../Schemas/OperationExecutionSchema';
import { ComplementaryTaskSchema } from '../../Schemas/ComplementaryTaskSchema';
import { ExecutionStatus } from '../../Interfaces/OperationExecution';
import { TaskStatus } from '../../Interfaces/ComplementaryTask';

// Mock Mongoose models
const OperationExecution = mongoose.models.OperationExecution || mongoose.model('OperationExecution', OperationExecutionSchema);
const ComplementaryTask = mongoose.models.ComplementaryTask || mongoose.model('ComplementaryTask', ComplementaryTaskSchema);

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
 * Testes unitários para OperationExecutionService
 * Semelhante aos testes do .NET backend e outros serviços Node.js
 * Testa o serviço com database mockado
 */
describe('OperationExecutionService', () => {
    let service: OperationExecutionService;
    
    beforeEach(() => {
        service = new OperationExecutionService();
        jest.clearAllMocks();
    });

    afterEach(() => {
        jest.restoreAllMocks();
    });

    describe('getAllOperationExecutions', () => {
        it('should return all operation executions including deleted', async () => {
            // Arrange
            const mockExecutions: any[] = [
                {
                    _id: new mongoose.Types.ObjectId(),
                    executionStatus: ExecutionStatus.Started,
                    operationType: 'Loading',
                    containerCount: 45,
                    actualStartTime: new Date('2025-12-15T11:00:00Z'),
                    operationPlan: new mongoose.Types.ObjectId(),
                    isDeleted: false,
                },
                {
                    _id: new mongoose.Types.ObjectId(),
                    executionStatus: ExecutionStatus.Completed,
                    operationType: 'Unloading',
                    containerCount: 120,
                    actualStartTime: new Date('2025-11-20T09:00:00Z'),
                    actualEndTime: new Date('2025-11-20T12:30:00Z'),
                    operationPlan: new mongoose.Types.ObjectId(),
                    isDeleted: true,
                },
            ];

            const mockPopulate = jest.fn().mockResolvedValue(mockExecutions as any);
            jest.spyOn(OperationExecution, 'find').mockReturnValue({
                populate: mockPopulate,
            } as any);

            const request = createMockRequest();
            const reply = createMockReply();

            // Act
            await service.getAllOperationExecutions(request as any, reply as any);

            // Assert
            expect(OperationExecution.find).toHaveBeenCalledWith();
            expect(mockPopulate).toHaveBeenCalledWith('operationPlan');
            expect(reply.code).toHaveBeenCalledWith(200);
            expect(reply.send).toHaveBeenCalledWith({
                operationExecutions: mockExecutions,
            });
        });

        it('should handle errors when retrieving operation executions fails', async () => {
            // Arrange
            const error = new Error('Database connection failed');
            jest.spyOn(OperationExecution, 'find').mockImplementation(() => {
                throw error;
            });

            const request = createMockRequest();
            const reply = createMockReply();

            // Act
            await service.getAllOperationExecutions(request as any, reply as any);

            // Assert
            expect(reply.code).toHaveBeenCalledWith(500);
            expect(reply.send).toHaveBeenCalledWith({
                success: false,
                error: 'Failed to retrieve operation executions',
                message: 'Database connection failed',
            });
        });
    });

    describe('getNonDeletedOperationExecutions', () => {
        it('should return only non-deleted operation executions', async () => {
            // Arrange
            const mockExecutions: any[] = [
                {
                    _id: new mongoose.Types.ObjectId(),
                    executionStatus: ExecutionStatus.Started,
                    operationType: 'Loading',
                    actualStartTime: new Date('2025-12-15T11:00:00Z'),
                    operationPlan: new mongoose.Types.ObjectId(),
                    isDeleted: false,
                },
                {
                    _id: new mongoose.Types.ObjectId(),
                    executionStatus: ExecutionStatus.InProgress,
                    operationType: 'Unloading',
                    actualStartTime: new Date('2025-12-15T10:00:00Z'),
                    operationPlan: new mongoose.Types.ObjectId(),
                    isDeleted: false,
                },
            ];

            const mockPopulate = jest.fn().mockResolvedValue(mockExecutions as any);
            jest.spyOn(OperationExecution, 'find').mockReturnValue({
                populate: mockPopulate,
            } as any);

            const request = createMockRequest();
            const reply = createMockReply();

            // Act
            await service.getNonDeletedOperationExecutions(request as any, reply as any);

            // Assert
            expect(OperationExecution.find).toHaveBeenCalledWith({ isDeleted: false });
            expect(reply.code).toHaveBeenCalledWith(200);
            expect(reply.send).toHaveBeenCalledWith({
                success: true,
                data: mockExecutions,
            });
        });

        it('should handle errors when retrieval fails', async () => {
            // Arrange
            const error = new Error('Database error');
            jest.spyOn(OperationExecution, 'find').mockImplementation(() => {
                throw error;
            });

            const request = createMockRequest();
            const reply = createMockReply();

            // Act
            await service.getNonDeletedOperationExecutions(request as any, reply as any);

            // Assert
            expect(reply.code).toHaveBeenCalledWith(500);
            expect(reply.send).toHaveBeenCalledWith({
                success: false,
                error: 'Failed to retrieve operation executions',
            });
        });
    });

    describe('getSoftDeletedOperationExecutions', () => {
        it('should return only soft-deleted operation executions', async () => {
            // Arrange
            const mockExecutions: any[] = [
                {
                    _id: new mongoose.Types.ObjectId(),
                    executionStatus: ExecutionStatus.Cancelled,
                    operationType: 'Loading',
                    actualStartTime: new Date('2025-11-20T09:00:00Z'),
                    operationPlan: new mongoose.Types.ObjectId(),
                    isDeleted: true,
                    deletedAt: new Date(),
                },
            ];

            const mockPopulate = jest.fn().mockResolvedValue(mockExecutions as any);
            jest.spyOn(OperationExecution, 'find').mockReturnValue({
                populate: mockPopulate,
            } as any);

            const request = createMockRequest();
            const reply = createMockReply();

            // Act
            await service.getSoftDeletedOperationExecutions(request as any, reply as any);

            // Assert
            expect(OperationExecution.find).toHaveBeenCalledWith({ isDeleted: true });
            expect(reply.code).toHaveBeenCalledWith(200);
            expect(reply.send).toHaveBeenCalledWith({
                success: true,
                data: mockExecutions,
            });
        });

        it('should handle errors when retrieval fails', async () => {
            // Arrange
            const error = new Error('Database error');
            jest.spyOn(OperationExecution, 'find').mockImplementation(() => {
                throw error;
            });

            const request = createMockRequest();
            const reply = createMockReply();

            // Act
            await service.getSoftDeletedOperationExecutions(request as any, reply as any);

            // Assert
            expect(reply.code).toHaveBeenCalledWith(500);
            expect(reply.send).toHaveBeenCalledWith({
                success: false,
                error: 'Failed to retrieve soft-deleted operation executions',
            });
        });
    });

    describe('getOperationExecutionById', () => {
        it('should return operation execution when valid ID is provided', async () => {
            // Arrange
            const executionId = new mongoose.Types.ObjectId().toString();
            const mockExecution = {
                _id: executionId,
                executionStatus: ExecutionStatus.Started,
                operationType: 'Loading',
                containerCount: 45,
                actualStartTime: new Date('2025-12-15T11:00:00Z'),
                operationPlan: new mongoose.Types.ObjectId(),
            };

            const mockPopulate = jest.fn().mockResolvedValue(mockExecution as any);
            jest.spyOn(OperationExecution, 'findById').mockReturnValue({
                populate: mockPopulate,
            } as any);

            const request = createMockRequest({ params: { id: executionId } });
            const reply = createMockReply();

            // Act
            await service.getOperationExecutionById(request as any, reply as any);

            // Assert
            expect(OperationExecution.findById).toHaveBeenCalledWith(executionId);
            expect(mockPopulate).toHaveBeenCalledWith('operationPlan');
            expect(reply.code).toHaveBeenCalledWith(200);
            expect(reply.send).toHaveBeenCalledWith({
                success: true,
                data: mockExecution,
            });
        });

        it('should return 400 when invalid ID format is provided', async () => {
            // Arrange
            const request = createMockRequest({ params: { id: 'invalid-id' } });
            const reply = createMockReply();

            // Act
            await service.getOperationExecutionById(request as any, reply as any);

            // Assert
            expect(reply.code).toHaveBeenCalledWith(400);
            expect(reply.send).toHaveBeenCalledWith({
                success: false,
                error: 'Invalid operation execution ID format',
            });
        });

        it('should return 404 when operation execution is not found', async () => {
            // Arrange
            const executionId = new mongoose.Types.ObjectId().toString();
            const mockPopulate = jest.fn().mockResolvedValue(null);
            jest.spyOn(OperationExecution, 'findById').mockReturnValue({
                populate: mockPopulate,
            } as any);

            const request = createMockRequest({ params: { id: executionId } });
            const reply = createMockReply();

            // Act
            await service.getOperationExecutionById(request as any, reply as any);

            // Assert
            expect(reply.code).toHaveBeenCalledWith(404);
            expect(reply.send).toHaveBeenCalledWith({
                success: false,
                error: 'Operation execution not found',
            });
        });

        it('should handle errors when retrieval fails', async () => {
            // Arrange
            const executionId = new mongoose.Types.ObjectId().toString();
            const error = new Error('Database error');
            jest.spyOn(OperationExecution, 'findById').mockImplementation(() => {
                throw error;
            });

            const request = createMockRequest({ params: { id: executionId } });
            const reply = createMockReply();

            // Act
            await service.getOperationExecutionById(request as any, reply as any);

            // Assert
            expect(reply.code).toHaveBeenCalledWith(500);
            expect(reply.send).toHaveBeenCalledWith({
                success: false,
                error: 'Failed to retrieve operation execution',
            });
        });
    });

    describe('createOperationExecution', () => {
        it('should create a new operation execution when no blocking tasks exist', async () => {
            // Arrange
            const executionData = {
                executionStatus: ExecutionStatus.Started,
                operationType: 'Loading',
                containerCount: 45,
                actualStartTime: new Date('2025-12-15T11:00:00Z'),
                operationPlan: new mongoose.Types.ObjectId(),
            };

            const savedExecution = {
                ...executionData,
                _id: new mongoose.Types.ObjectId(),
            };

            // Mock ComplementaryTask.find() to return no blocking tasks
            const mockPopulate = jest.fn().mockReturnThis();
            const mockSelect = jest.fn().mockResolvedValue([]);
            jest.spyOn(ComplementaryTask, 'find').mockReturnValue({
                populate: mockPopulate,
                select: mockSelect,
            } as any);

            jest.spyOn(OperationExecution.prototype, 'save').mockResolvedValue(savedExecution as any);

            const request = createMockRequest({ body: executionData });
            const reply = createMockReply();

            // Act
            await service.createOperationExecution(request as any, reply as any);

            // Assert
            expect(ComplementaryTask.find).toHaveBeenCalledWith({
                isDeleted: false,
                status: TaskStatus.Ongoing,
                suspendCargoOperations: true,
            });
            expect(reply.code).toHaveBeenCalledWith(201);
            expect(reply.send).toHaveBeenCalledWith({
                success: true,
                data: savedExecution,
            });
        });

        it('should return 409 when blocking complementary tasks exist', async () => {
            // Arrange
            const executionData = {
                executionStatus: ExecutionStatus.Started,
                operationType: 'Loading',
                containerCount: 45,
                actualStartTime: new Date('2025-12-15T11:00:00Z'),
                operationPlan: new mongoose.Types.ObjectId(),
            };

            const blockingTasks = [
                {
                    _id: new mongoose.Types.ObjectId(),
                    taskId: 'TASK-0001',
                    description: 'Engine maintenance',
                    status: TaskStatus.Ongoing,
                    suspendCargoOperations: true,
                    startTime: new Date(),
                    categoryId: new mongoose.Types.ObjectId(),
                    category: { name: 'Maintenance' },
                },
            ];

            const mockPopulate = jest.fn().mockReturnThis();
            const mockSelect = jest.fn().mockResolvedValue(blockingTasks);
            jest.spyOn(ComplementaryTask, 'find').mockReturnValue({
                populate: mockPopulate,
                select: mockSelect,
            } as any);

            const request = createMockRequest({ body: executionData });
            const reply = createMockReply();

            // Act
            await service.createOperationExecution(request as any, reply as any);

            // Assert
            expect(ComplementaryTask.find).toHaveBeenCalledWith({
                isDeleted: false,
                status: TaskStatus.Ongoing,
                suspendCargoOperations: true,
            });
            expect(reply.code).toHaveBeenCalledWith(409);
            expect(reply.send).toHaveBeenCalledWith({
                success: false,
                error: 'Cannot start cargo operation',
                message: expect.stringContaining('1 complementary task(s) are currently suspending cargo operations'),
                blockingTasks: expect.arrayContaining([
                    expect.objectContaining({
                        taskId: 'TASK-0001',
                        description: 'Engine maintenance',
                    }),
                ]),
            });
        });

        it('should return 409 when multiple blocking tasks exist', async () => {
            // Arrange
            const executionData = {
                executionStatus: ExecutionStatus.Started,
                operationType: 'Loading',
                operationPlan: new mongoose.Types.ObjectId(),
            };

            const blockingTasks = [
                {
                    taskId: 'TASK-0001',
                    description: 'Engine maintenance',
                    status: TaskStatus.Ongoing,
                    suspendCargoOperations: true,
                    categoryId: new mongoose.Types.ObjectId(),
                },
                {
                    taskId: 'TASK-0002',
                    description: 'Safety inspection',
                    status: TaskStatus.Ongoing,
                    suspendCargoOperations: true,
                    categoryId: new mongoose.Types.ObjectId(),
                },
            ];

            const mockPopulate = jest.fn().mockReturnThis();
            const mockSelect = jest.fn().mockResolvedValue(blockingTasks);
            jest.spyOn(ComplementaryTask, 'find').mockReturnValue({
                populate: mockPopulate,
                select: mockSelect,
            } as any);

            const request = createMockRequest({ body: executionData });
            const reply = createMockReply();

            // Act
            await service.createOperationExecution(request as any, reply as any);

            // Assert
            expect(reply.code).toHaveBeenCalledWith(409);
            expect(reply.send).toHaveBeenCalledWith(
                expect.objectContaining({
                    success: false,
                    error: 'Cannot start cargo operation',
                    message: expect.stringContaining('2 complementary task(s)'),
                })
            );
        });

        it('should return 400 when creation fails due to validation error', async () => {
            // Arrange
            const executionData = {
                executionStatus: ExecutionStatus.Started,
                actualStartTime: new Date('2025-12-15T11:00:00Z'),
                actualEndTime: new Date('2025-12-15T10:00:00Z'), // Invalid: end before start
                operationPlan: new mongoose.Types.ObjectId(),
            };

            const mockPopulate = jest.fn().mockReturnThis();
            const mockSelect = jest.fn().mockResolvedValue([]);
            jest.spyOn(ComplementaryTask, 'find').mockReturnValue({
                populate: mockPopulate,
                select: mockSelect,
            } as any);

            const error = new Error('actualEndTime cannot be before actualStartTime');
            jest.spyOn(OperationExecution.prototype, 'save').mockRejectedValue(error);

            const request = createMockRequest({ body: executionData });
            const reply = createMockReply();

            // Act
            await service.createOperationExecution(request as any, reply as any);

            // Assert
            expect(reply.code).toHaveBeenCalledWith(400);
            expect(reply.send).toHaveBeenCalledWith({
                success: false,
                error: 'Failed to create operation execution',
                message: 'actualEndTime cannot be before actualStartTime',
            });
        });
    });

    describe('updateOperationExecution', () => {
        it('should update operation execution with valid data', async () => {
            // Arrange
            const executionId = new mongoose.Types.ObjectId().toString();
            const updateData = {
                executionStatus: ExecutionStatus.Completed,
                actualEndTime: new Date('2025-12-15T13:00:00Z'),
            };

            const updatedExecution = {
                _id: executionId,
                executionStatus: ExecutionStatus.Completed,
                operationType: 'Loading',
                actualStartTime: new Date('2025-12-15T11:00:00Z'),
                actualEndTime: new Date('2025-12-15T13:00:00Z'),
                operationPlan: new mongoose.Types.ObjectId(),
            };

            jest.spyOn(OperationExecution, 'findByIdAndUpdate').mockResolvedValue(updatedExecution as any);

            const request = createMockRequest({
                params: { id: executionId },
                body: updateData,
            });
            const reply = createMockReply();

            // Act
            await service.updateOperationExecution(request as any, reply as any);

            // Assert
            expect(OperationExecution.findByIdAndUpdate).toHaveBeenCalledWith(
                executionId,
                updateData,
                { new: true, runValidators: true }
            );
            expect(reply.code).toHaveBeenCalledWith(200);
            expect(reply.send).toHaveBeenCalledWith({
                success: true,
                data: updatedExecution,
            });
        });

        it('should return 400 for invalid operation execution ID format', async () => {
            // Arrange
            const request = createMockRequest({
                params: { id: 'invalid-id' },
                body: { executionStatus: ExecutionStatus.Completed },
            });
            const reply = createMockReply();

            // Act
            await service.updateOperationExecution(request as any, reply as any);

            // Assert
            expect(reply.code).toHaveBeenCalledWith(400);
            expect(reply.send).toHaveBeenCalledWith({
                success: false,
                error: 'Invalid operation execution ID format',
            });
        });

        it('should return 404 when operation execution does not exist', async () => {
            // Arrange
            const executionId = new mongoose.Types.ObjectId().toString();
            jest.spyOn(OperationExecution, 'findByIdAndUpdate').mockResolvedValue(null);

            const request = createMockRequest({
                params: { id: executionId },
                body: { executionStatus: ExecutionStatus.Completed },
            });
            const reply = createMockReply();

            // Act
            await service.updateOperationExecution(request as any, reply as any);

            // Assert
            expect(reply.code).toHaveBeenCalledWith(404);
            expect(reply.send).toHaveBeenCalledWith({
                success: false,
                error: 'Operation execution not found',
            });
        });

        it('should handle errors when update fails', async () => {
            // Arrange
            const executionId = new mongoose.Types.ObjectId().toString();
            const error = new Error('Database error');
            jest.spyOn(OperationExecution, 'findByIdAndUpdate').mockImplementation(() => {
                throw error;
            });

            const request = createMockRequest({
                params: { id: executionId },
                body: { executionStatus: ExecutionStatus.Completed },
            });
            const reply = createMockReply();

            // Act
            await service.updateOperationExecution(request as any, reply as any);

            // Assert
            expect(reply.code).toHaveBeenCalledWith(400);
            expect(reply.send).toHaveBeenCalledWith({
                success: false,
                error: 'Failed to update operation execution',
            });
        });
    });

    describe('softDeleteOperationExecution', () => {
        it('should soft-delete operation execution successfully', async () => {
            // Arrange
            const executionId = new mongoose.Types.ObjectId().toString();
            const deletedExecution = {
                _id: executionId,
                executionStatus: ExecutionStatus.Cancelled,
                operationType: 'Loading',
                isDeleted: true,
                deletedAt: new Date(),
            };

            jest.spyOn(OperationExecution, 'findByIdAndUpdate').mockResolvedValue(deletedExecution as any);

            const request = createMockRequest({ params: { id: executionId } });
            const reply = createMockReply();

            // Act
            await service.softDeleteOperationExecution(request as any, reply as any);

            // Assert
            expect(OperationExecution.findByIdAndUpdate).toHaveBeenCalledWith(
                executionId,
                expect.objectContaining({
                    isDeleted: true,
                    deletedAt: expect.any(Date),
                }),
                { new: true }
            );
            expect(reply.code).toHaveBeenCalledWith(200);
            expect(reply.send).toHaveBeenCalledWith({
                success: true,
                message: 'Operation execution soft-deleted successfully',
                data: deletedExecution,
            });
        });

        it('should return 400 for invalid operation execution ID format', async () => {
            // Arrange
            const request = createMockRequest({ params: { id: 'invalid-id' } });
            const reply = createMockReply();

            // Act
            await service.softDeleteOperationExecution(request as any, reply as any);

            // Assert
            expect(reply.code).toHaveBeenCalledWith(400);
            expect(reply.send).toHaveBeenCalledWith({
                success: false,
                error: 'Invalid operation execution ID format',
            });
        });

        it('should return 404 when operation execution is not found', async () => {
            // Arrange
            const executionId = new mongoose.Types.ObjectId().toString();
            jest.spyOn(OperationExecution, 'findByIdAndUpdate').mockResolvedValue(null);

            const request = createMockRequest({ params: { id: executionId } });
            const reply = createMockReply();

            // Act
            await service.softDeleteOperationExecution(request as any, reply as any);

            // Assert
            expect(reply.code).toHaveBeenCalledWith(404);
            expect(reply.send).toHaveBeenCalledWith({
                success: false,
                error: 'Operation execution not found',
            });
        });

        it('should handle errors when soft-delete fails', async () => {
            // Arrange
            const executionId = new mongoose.Types.ObjectId().toString();
            const error = new Error('Database error');
            jest.spyOn(OperationExecution, 'findByIdAndUpdate').mockImplementation(() => {
                throw error;
            });

            const request = createMockRequest({ params: { id: executionId } });
            const reply = createMockReply();

            // Act
            await service.softDeleteOperationExecution(request as any, reply as any);

            // Assert
            expect(reply.code).toHaveBeenCalledWith(500);
            expect(reply.send).toHaveBeenCalledWith({
                success: false,
                error: 'Failed to soft-delete operation execution',
            });
        });
    });

    describe('hardDeleteOperationExecution', () => {
        it('should hard-delete operation execution successfully', async () => {
            // Arrange
            const executionId = new mongoose.Types.ObjectId().toString();
            const deletedExecution = {
                _id: executionId,
                executionStatus: ExecutionStatus.Started,
                operationType: 'Loading',
                actualStartTime: new Date(),
            };

            jest.spyOn(OperationExecution, 'findByIdAndDelete').mockResolvedValue(deletedExecution as any);

            const request = createMockRequest({ params: { id: executionId } });
            const reply = createMockReply();

            // Act
            await service.hardDeleteOperationExecution(request as any, reply as any);

            // Assert
            expect(OperationExecution.findByIdAndDelete).toHaveBeenCalledWith(executionId);
            expect(reply.code).toHaveBeenCalledWith(200);
            expect(reply.send).toHaveBeenCalledWith({
                success: true,
                message: 'Operation execution deleted successfully',
                data: deletedExecution,
            });
        });

        it('should return 400 for invalid operation execution ID format', async () => {
            // Arrange
            const request = createMockRequest({ params: { id: 'invalid-id' } });
            const reply = createMockReply();

            // Act
            await service.hardDeleteOperationExecution(request as any, reply as any);

            // Assert
            expect(reply.code).toHaveBeenCalledWith(400);
            expect(reply.send).toHaveBeenCalledWith({
                success: false,
                error: 'Invalid operation execution ID format',
            });
        });

        it('should return 404 when operation execution is not found', async () => {
            // Arrange
            const executionId = new mongoose.Types.ObjectId().toString();
            jest.spyOn(OperationExecution, 'findByIdAndDelete').mockResolvedValue(null);

            const request = createMockRequest({ params: { id: executionId } });
            const reply = createMockReply();

            // Act
            await service.hardDeleteOperationExecution(request as any, reply as any);

            // Assert
            expect(reply.code).toHaveBeenCalledWith(404);
            expect(reply.send).toHaveBeenCalledWith({
                success: false,
                error: 'Operation execution not found',
            });
        });

        it('should handle errors when hard-delete fails', async () => {
            // Arrange
            const executionId = new mongoose.Types.ObjectId().toString();
            const error = new Error('Database error');
            jest.spyOn(OperationExecution, 'findByIdAndDelete').mockImplementation(() => {
                throw error;
            });

            const request = createMockRequest({ params: { id: executionId } });
            const reply = createMockReply();

            // Act
            await service.hardDeleteOperationExecution(request as any, reply as any);

            // Assert
            expect(reply.code).toHaveBeenCalledWith(500);
            expect(reply.send).toHaveBeenCalledWith({
                success: false,
                error: 'Failed to delete operation execution',
            });
        });
    });
});
