import { describe, it, expect, jest, beforeEach, afterEach } from '@jest/globals';
import mongoose from 'mongoose';
import { VesselVisitExecutionService } from '../../Services/VesselVisitExecutionService';
import { VesselVisitExecutionSchema } from '../../Schemas/VesselVisitExecutionSchema';

// Mock Mongoose model
const VesselVisitExecution = mongoose.model('VesselVisitExecution', VesselVisitExecutionSchema);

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
 * Testes unitários para VesselVisitExecutionService
 * Seguindo o padrão do .NET backend com mocks
 * Testa o serviço com database mockado
 */
describe('VesselVisitExecutionService', () => {
    let service: VesselVisitExecutionService;

    beforeEach(() => {
        service = new VesselVisitExecutionService();
        jest.clearAllMocks();
        // Mock console.log para evitar poluir output dos testes
        jest.spyOn(console, 'log').mockImplementation(() => {});
    });

    afterEach(() => {
        jest.restoreAllMocks();
    });

    describe('getAllVesselVisitExecutions', () => {
        it('should return all vessel visit executions', async () => {
            // Arrange
            const mockExecutions = [
                {
                    _id: new mongoose.Types.ObjectId(),
                    vesselVisitNumber: 'VVN-001',
                    vesselId: 'VESSEL-123',
                    actualArrivalTime: new Date(),
                    executionStatus: 'InProgress',
                    isDeleted: false,
                },
                {
                    _id: new mongoose.Types.ObjectId(),
                    vesselVisitNumber: 'VVN-002',
                    vesselId: 'VESSEL-456',
                    actualArrivalTime: new Date(),
                    executionStatus: 'Completed',
                    isDeleted: false,
                },
            ];

            const mockPopulate2 = jest.fn().mockResolvedValue(mockExecutions as any);
            const mockPopulate1 = jest.fn().mockReturnValue({
                populate: mockPopulate2,
            } as any);
            jest.spyOn(VesselVisitExecution, 'find').mockReturnValue({
                populate: mockPopulate1,
            } as any);

            const request = createMockRequest();
            const reply = createMockReply();

            // Act
            await service.getAllVesselVisitExecutions(request as any, reply as any);

            // Assert
            expect(VesselVisitExecution.find).toHaveBeenCalledWith();
            expect(mockPopulate1).toHaveBeenCalledWith('operationExecutions');
            expect(mockPopulate2).toHaveBeenCalledWith('incidentRecords');
            expect(reply.code).toHaveBeenCalledWith(200);
            expect(reply.send).toHaveBeenCalledWith({
                vesselVisitExecutions: mockExecutions,
            });
        });

        it('should handle errors when retrieval fails', async () => {
            // Arrange
            const error = new Error('Database connection error');
            jest.spyOn(VesselVisitExecution, 'find').mockImplementation(() => {
                throw error;
            });

            const request = createMockRequest();
            const reply = createMockReply();

            // Act
            await service.getAllVesselVisitExecutions(request as any, reply as any);

            // Assert
            expect(reply.code).toHaveBeenCalledWith(500);
            expect(reply.send).toHaveBeenCalledWith({
                success: false,
                error: 'Failed to retrieve vessel visit executions',
                message: 'Database connection error',
            });
        });
    });

    describe('getNonDeletedVesselVisitExecutions', () => {
        it('should filter by vessel name', async () => {
            // Arrange
            const mockExecutions = [
                {
                    _id: new mongoose.Types.ObjectId(),
                    vesselVisitNumber: 'VVN-001',
                    vesselId: 'Test Vessel',
                    isDeleted: false,
                },
            ];

            const mockPopulate2 = jest.fn().mockResolvedValue(mockExecutions as any);
            const mockPopulate1 = jest.fn().mockReturnValue({
                populate: mockPopulate2,
            } as any);
            jest.spyOn(VesselVisitExecution, 'find').mockReturnValue({
                populate: mockPopulate1,
            } as any);

            const request = createMockRequest({
                query: { vesselName: 'Test' },
            });
            const reply = createMockReply();

            // Act
            await service.getNonDeletedVesselVisitExecutions(request as any, reply as any);

            // Assert
            expect(VesselVisitExecution.find).toHaveBeenCalledWith({
                isDeleted: false,
                vesselId: { $regex: 'Test', $options: 'i' },
            });
        });

        it('should filter by status', async () => {
            // Arrange
            const mockExecutions = [
                {
                    _id: new mongoose.Types.ObjectId(),
                    vesselVisitNumber: 'VVN-001',
                    executionStatus: 'Completed',
                    isDeleted: false,
                },
            ];

            const mockPopulate2 = jest.fn().mockResolvedValue(mockExecutions as any);
            const mockPopulate1 = jest.fn().mockReturnValue({
                populate: mockPopulate2,
            } as any);
            jest.spyOn(VesselVisitExecution, 'find').mockReturnValue({
                populate: mockPopulate1,
            } as any);

            const request = createMockRequest({
                query: { status: 'Completed' },
            });
            const reply = createMockReply();

            // Act
            await service.getNonDeletedVesselVisitExecutions(request as any, reply as any);

            // Assert
            expect(VesselVisitExecution.find).toHaveBeenCalledWith({
                isDeleted: false,
                executionStatus: 'Completed',
            });
        });

        it('should filter by date range', async () => {
            // Arrange
            const startDate = '2025-01-01';
            const endDate = '2025-01-31';
            const mockExecutions = [];

            const mockPopulate2 = jest.fn().mockResolvedValue(mockExecutions as any);
            const mockPopulate1 = jest.fn().mockReturnValue({
                populate: mockPopulate2,
            } as any);
            jest.spyOn(VesselVisitExecution, 'find').mockReturnValue({
                populate: mockPopulate1,
            } as any);

            const request = createMockRequest({
                query: { startDate, endDate },
            });
            const reply = createMockReply();

            // Act
            await service.getNonDeletedVesselVisitExecutions(request as any, reply as any);

            // Assert
            expect(VesselVisitExecution.find).toHaveBeenCalledWith({
                isDeleted: false,
                actualArrivalTime: {
                    $gte: new Date(startDate),
                    $lte: new Date(endDate),
                },
            });
        });
    });

    describe('getVesselVisitExecutionById', () => {
        it('should return 400 for invalid ID format', async () => {
            // Arrange
            const request = createMockRequest({ params: { id: 'invalid-id' } });
            const reply = createMockReply();

            // Act
            await service.getVesselVisitExecutionById(request as any, reply as any);

            // Assert
            expect(reply.code).toHaveBeenCalledWith(400);
            expect(reply.send).toHaveBeenCalledWith({
                success: false,
                error: 'Invalid vessel visit execution ID format',
            });
        });

        it('should return 404 when execution is not found', async () => {
            // Arrange
            const executionId = new mongoose.Types.ObjectId().toString();
            const mockPopulate2 = jest.fn().mockResolvedValue(null as any);
            const mockPopulate1 = jest.fn().mockReturnValue({
                populate: mockPopulate2,
            } as any);
            jest.spyOn(VesselVisitExecution, 'findById').mockReturnValue({
                populate: mockPopulate1,
            } as any);

            const request = createMockRequest({ params: { id: executionId } });
            const reply = createMockReply();

            // Act
            await service.getVesselVisitExecutionById(request as any, reply as any);

            // Assert
            expect(reply.code).toHaveBeenCalledWith(404);
            expect(reply.send).toHaveBeenCalledWith({
                success: false,
                error: 'Vessel visit execution not found',
            });
        });
    });

    describe('createVesselVisitExecution', () => {
        it('should return 400 when validation fails', async () => {
            // Arrange
            const request = createMockRequest({ body: {} });
            const reply = createMockReply();

            // Act
            await service.createVesselVisitExecution(request as any, reply as any);

            // Assert
            expect(reply.code).toHaveBeenCalledWith(400);
            expect(reply.send).toHaveBeenCalledWith({
                success: false,
                error: 'vesselVisitId (VVN) is required',
            });
        });
    });

    describe('updateVesselVisitExecution', () => {
        it('should update execution with valid data', async () => {
            // Arrange
            const executionId = new mongoose.Types.ObjectId().toString();
            const updateData = {
                actualDeparture: new Date(),
                executionStatus: 'Completed',
            };

            const mockExecution = {
                _id: executionId,
                vesselVisitNumber: 'VVN-001',
                executionStatus: 'InProgress',
                incidentRecords: [],
            };

            const updatedExecution = { 
                _id: executionId, 
                vesselVisitNumber: 'VVN-001',
                ...updateData 
            };

            jest.spyOn(VesselVisitExecution, 'findById').mockResolvedValue(mockExecution as any);
            jest.spyOn(VesselVisitExecution, 'findByIdAndUpdate').mockResolvedValue(updatedExecution as any);

            const request = createMockRequest({
                params: { id: executionId },
                body: updateData,
            });
            const reply = createMockReply();

            // Act
            await service.updateVesselVisitExecution(request as any, reply as any);

            // Assert
            expect(VesselVisitExecution.findById).toHaveBeenCalledWith(executionId);
            expect(reply.code).toHaveBeenCalledWith(200);
        });

        it('should return 400 for invalid ID format', async () => {
            // Arrange
            const request = createMockRequest({
                params: { id: 'invalid-id' },
                body: { executionStatus: 'Completed' },
            });
            const reply = createMockReply();

            // Act
            await service.updateVesselVisitExecution(request as any, reply as any);

            // Assert
            expect(reply.code).toHaveBeenCalledWith(400);
        });

        it('should return 404 when execution does not exist', async () => {
            // Arrange
            const executionId = new mongoose.Types.ObjectId().toString();
            jest.spyOn(VesselVisitExecution, 'findById').mockResolvedValue(null);

            const request = createMockRequest({
                params: { id: executionId },
                body: { executionStatus: 'Completed' },
            });
            const reply = createMockReply();

            // Act
            await service.updateVesselVisitExecution(request as any, reply as any);

            // Assert
            expect(reply.code).toHaveBeenCalledWith(404);
        });
    });
});
