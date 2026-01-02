import { describe, it, expect, jest, beforeEach, afterEach } from '@jest/globals';
import mongoose from 'mongoose';
import { OperationPlanService } from '../../Services/OperationPlanService';
import { OperationPlanSchema } from '../../Schemas/OperationPlanSchema';

// Mock Mongoose model
const OperationPlan = mongoose.model('OperationPlan', OperationPlanSchema);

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
 * Testes unitários para OperationPlanService
 * Seguindo o padrão do .NET backend (QualificationServiceTests.cs)
 * Testa o serviço com database mockado usando Jest
 */
describe('OperationPlanService', () => {
    let service: OperationPlanService;

    beforeEach(() => {
        service = new OperationPlanService();
        jest.clearAllMocks();
    });

    afterEach(() => {
        jest.restoreAllMocks();
    });

    describe('getAllOperationPlans', () => {
        it('should return all operation plans', async () => {
            // Arrange
            const mockPlans = [
                {
                    _id: new mongoose.Types.ObjectId(),
                    vesselVisitNumber: 'VVN-001',
                    isApproved: false,
                    isDeleted: false,
                },
                {
                    _id: new mongoose.Types.ObjectId(),
                    vesselVisitNumber: 'VVN-002',
                    isApproved: true,
                    isDeleted: true,
                },
            ];

            jest.spyOn(OperationPlan, 'find').mockResolvedValue(mockPlans as any);

            const request = createMockRequest();
            const reply = createMockReply();

            // Act
            await service.getAllOperationPlans(request as any, reply as any);

            // Assert
            expect(OperationPlan.find).toHaveBeenCalledWith();
            expect(reply.code).toHaveBeenCalledWith(200);
            expect(reply.send).toHaveBeenCalledWith({
                operationPlans: mockPlans,
            });
        });

        it('should handle errors when retrieval fails', async () => {
            // Arrange
            const error = new Error('Database error');
            jest.spyOn(OperationPlan, 'find').mockRejectedValue(error);

            const request = createMockRequest();
            const reply = createMockReply();

            // Act
            await service.getAllOperationPlans(request as any, reply as any);

            // Assert
            expect(reply.code).toHaveBeenCalledWith(500);
            expect(reply.send).toHaveBeenCalledWith({
                success: false,
                error: 'Failed to retrieve operation plans',
                message: 'Database error',
            });
        });
    });

    describe('getNonDeletedOperationPlans', () => {
        it('should return only non-deleted operation plans', async () => {
            // Arrange
            const mockPlans = [
                {
                    _id: new mongoose.Types.ObjectId(),
                    vesselVisitNumber: 'VVN-001',
                    isApproved: false,
                    isDeleted: false,
                },
                {
                    _id: new mongoose.Types.ObjectId(),
                    vesselVisitNumber: 'VVN-003',
                    isApproved: true,
                    isDeleted: false,
                },
            ];

            jest.spyOn(OperationPlan, 'find').mockResolvedValue(mockPlans as any);

            const request = createMockRequest();
            const reply = createMockReply();

            // Act
            await service.getNonDeletedOperationPlans(request as any, reply as any);

            // Assert
            expect(OperationPlan.find).toHaveBeenCalledWith({ isDeleted: false });
            expect(reply.code).toHaveBeenCalledWith(200);
            expect(reply.send).toHaveBeenCalledWith({
                success: true,
                data: mockPlans,
            });
        });
    });

    describe('getSoftDeletedOperationPlans', () => {
        it('should return only soft-deleted operation plans', async () => {
            // Arrange
            const mockPlans = [
                {
                    _id: new mongoose.Types.ObjectId(),
                    vesselVisitNumber: 'VVN-002',
                    isApproved: true,
                    isDeleted: true,
                },
            ];

            jest.spyOn(OperationPlan, 'find').mockResolvedValue(mockPlans as any);

            const request = createMockRequest();
            const reply = createMockReply();

            // Act
            await service.getSoftDeletedOperationPlans(request as any, reply as any);

            // Assert
            expect(OperationPlan.find).toHaveBeenCalledWith({ isDeleted: true });
            expect(reply.code).toHaveBeenCalledWith(200);
        });
    });

    describe('getOperationPlanById', () => {
        it('should return operation plan when valid ID is provided', async () => {
            // Arrange
            const planId = new mongoose.Types.ObjectId().toString();
            const mockPlan = {
                _id: planId,
                vesselVisitNumber: 'VVN-001',
                isApproved: false,
                cargoManifest: [],
            };

            jest.spyOn(OperationPlan, 'findById').mockResolvedValue(mockPlan as any);

            const request = createMockRequest({ params: { id: planId } });
            const reply = createMockReply();

            // Act
            await service.getOperationPlanById(request as any, reply as any);

            // Assert
            expect(OperationPlan.findById).toHaveBeenCalledWith(planId);
            expect(reply.code).toHaveBeenCalledWith(200);
            expect(reply.send).toHaveBeenCalledWith({
                success: true,
                data: mockPlan,
            });
        });

        it('should return 400 when invalid ID format is provided', async () => {
            // Arrange
            const request = createMockRequest({ params: { id: 'invalid-id' } });
            const reply = createMockReply();

            // Act
            await service.getOperationPlanById(request as any, reply as any);

            // Assert
            expect(reply.code).toHaveBeenCalledWith(400);
            expect(reply.send).toHaveBeenCalledWith({
                success: false,
                error: 'Invalid operation plan ID format',
            });
        });

        it('should return 404 when operation plan is not found', async () => {
            // Arrange
            const planId = new mongoose.Types.ObjectId().toString();
            jest.spyOn(OperationPlan, 'findById').mockResolvedValue(null);

            const request = createMockRequest({ params: { id: planId } });
            const reply = createMockReply();

            // Act
            await service.getOperationPlanById(request as any, reply as any);

            // Assert
            expect(reply.code).toHaveBeenCalledWith(404);
            expect(reply.send).toHaveBeenCalledWith({
                success: false,
                error: 'Operation plan not found',
            });
        });
    });

    describe('createOperationPlan', () => {
        it('should create a new operation plan with valid data', async () => {
            // Arrange
            const planData = {
                vesselVisitNumber: 'VVN-001',
                vesselName: 'Test Vessel',
                isApproved: false,
                cargoManifest: [],
            };

            const mockSavedPlan = {
                ...planData,
                _id: new mongoose.Types.ObjectId(),
                save: jest.fn().mockResolvedValue({ ...planData } as any),
            };

            jest.spyOn(OperationPlan.prototype, 'save').mockResolvedValue(mockSavedPlan as any);

            const request = createMockRequest({ body: planData });
            const reply = createMockReply();

            // Act
            await service.createOperationPlan(request as any, reply as any);

            // Assert
            expect(reply.code).toHaveBeenCalledWith(201);
            expect(reply.send).toHaveBeenCalledWith({
                success: true,
                data: mockSavedPlan,
            });
        });

        it('should return 400 when creation fails due to validation error', async () => {
            // Arrange
            const error = new Error('Validation failed: vesselVisitNumber is required');
            jest.spyOn(OperationPlan.prototype, 'save').mockRejectedValue(error);

            const request = createMockRequest({ body: {} });
            const reply = createMockReply();

            // Act
            await service.createOperationPlan(request as any, reply as any);

            // Assert
            expect(reply.code).toHaveBeenCalledWith(400);
            expect(reply.send).toHaveBeenCalledWith({
                success: false,
                error: 'Failed to create operation plan',
                message: 'Validation failed: vesselVisitNumber is required',
            });
        });
    });

    describe('updateOperationPlan', () => {
        it('should update operation plan with valid data', async () => {
            // Arrange
            const planId = new mongoose.Types.ObjectId().toString();
            const updateData = {
                isApproved: true,
                approvedBy: 'Admin',
            };

            const updatedPlan = { 
                _id: planId, 
                vesselVisitNumber: 'VVN-001', 
                metadata: { algorithmUsed: 'manual' },
                ...updateData 
            };
            const mockPlan = {
                _id: planId,
                vesselVisitNumber: 'VVN-001',
                isApproved: false,
                metadata: { algorithmUsed: 'manual' },
                timeWindowLoading: { start: new Date(), end: new Date() },
                timeWindowUnloading: { start: new Date(), end: new Date() },
            };

            jest.spyOn(OperationPlan, 'findById').mockResolvedValue(mockPlan as any);
            jest.spyOn(OperationPlan, 'find').mockResolvedValue([] as any);
            jest.spyOn(OperationPlan, 'findByIdAndUpdate').mockResolvedValue(updatedPlan as any);

            const request = createMockRequest({
                params: { id: planId },
                body: updateData,
            });
            const reply = createMockReply();

            // Act
            await service.updateOperationPlan(request as any, reply as any);

            // Assert
            expect(OperationPlan.findById).toHaveBeenCalledWith(planId);
            expect(reply.code).toHaveBeenCalledWith(200);
        });

        it('should return 400 for invalid plan ID format', async () => {
            // Arrange
            const request = createMockRequest({
                params: { id: 'invalid-id' },
                body: { isApproved: true },
            });
            const reply = createMockReply();

            // Act
            await service.updateOperationPlan(request as any, reply as any);

            // Assert
            expect(reply.code).toHaveBeenCalledWith(400);
            expect(reply.send).toHaveBeenCalledWith({
                success: false,
                error: 'Invalid operation plan ID format',
            });
        });

        it('should return 404 when operation plan does not exist', async () => {
            // Arrange
            const planId = new mongoose.Types.ObjectId().toString();
            jest.spyOn(OperationPlan, 'findById').mockResolvedValue(null);

            const request = createMockRequest({
                params: { id: planId },
                body: { isApproved: true },
            });
            const reply = createMockReply();

            // Act
            await service.updateOperationPlan(request as any, reply as any);

            // Assert
            expect(reply.code).toHaveBeenCalledWith(404);
            expect(reply.send).toHaveBeenCalledWith({
                success: false,
                error: 'Operation plan not found',
            });
        });

        it('should validate time windows correctly', async () => {
            // Arrange
            const planId = new mongoose.Types.ObjectId().toString();
            const invalidUpdateData = {
                timeWindowLoading: {
                    start: '2025-01-01T08:00:00Z',
                    end: '2025-01-01T14:00:00Z',
                },
                timeWindowUnloading: {
                    start: '2025-01-01T12:00:00Z', // Starts before loading ends
                    end: '2025-01-01T18:00:00Z',
                },
            };

            const mockPlan = {
                _id: planId,
                vesselVisitNumber: 'VVN-001',
            };

            jest.spyOn(OperationPlan, 'findById').mockResolvedValue(mockPlan as any);

            const request = createMockRequest({
                params: { id: planId },
                body: invalidUpdateData,
            });
            const reply = createMockReply();

            // Act
            await service.updateOperationPlan(request as any, reply as any);

            // Assert
            expect(reply.code).toHaveBeenCalledWith(400);
            expect(reply.send).toHaveBeenCalledWith({
                success: false,
                error: 'Loading time window must end before unloading starts',
            });
        });
    });
});
