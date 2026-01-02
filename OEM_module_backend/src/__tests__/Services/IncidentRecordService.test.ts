import { describe, it, expect, jest, beforeEach, afterEach } from '@jest/globals';
import mongoose from 'mongoose';
import { IncidentRecordService } from '../../Services/IncidentRecordService';
import { IncidentRecordSchema } from '../../Schemas/IncidentRecordSchema';

// Mock Mongoose model
const IncidentRecord = mongoose.model('IncidentRecord', IncidentRecordSchema);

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
 * Testes unitários para IncidentRecordService
 * Seguindo o padrão do .NET backend (StaffMemberServiceTests.cs, QualificationServiceTests.cs)
 * Testa o serviço com database mockado usando Jest
 */
describe('IncidentRecordService', () => {
    let service: IncidentRecordService;

    beforeEach(() => {
        service = new IncidentRecordService();
        jest.clearAllMocks();
    });

    afterEach(() => {
        jest.restoreAllMocks();
    });

    describe('getAllIncidentRecords', () => {
        it('should return all incident records including deleted', async () => {
            // Arrange
            const mockRecords = [
                {
                    _id: new mongoose.Types.ObjectId(),
                    incidentType: 'Equipment Failure',
                    description: 'Crane malfunction',
                    severity: 'High',
                    status: 'Open',
                    isDeleted: false,
                },
                {
                    _id: new mongoose.Types.ObjectId(),
                    incidentType: 'Safety Incident',
                    description: 'Minor injury',
                    severity: 'Low',
                    status: 'Resolved',
                    isDeleted: true,
                },
            ];

            const mockPopulate2 = jest.fn().mockResolvedValue(mockRecords as any);
            const mockPopulate1 = jest.fn().mockReturnValue({
                populate: mockPopulate2,
            } as any);
            
            jest.spyOn(IncidentRecord, 'find').mockReturnValue({
                populate: mockPopulate1,
            } as any);

            const request = createMockRequest();
            const reply = createMockReply();

            // Act
            await service.getAllIncidentRecords(request as any, reply as any);

            // Assert
            expect(IncidentRecord.find).toHaveBeenCalledWith();
            expect(mockPopulate1).toHaveBeenCalledWith('incidentType');
            expect(mockPopulate2).toHaveBeenCalledWith('vesselVisitExecutions');
            expect(reply.code).toHaveBeenCalledWith(200);
            expect(reply.send).toHaveBeenCalledWith({
                incidentRecords: mockRecords,
            });
        });

        it('should handle errors when retrieval fails', async () => {
            // Arrange
            const error = new Error('Database error');
            jest.spyOn(IncidentRecord, 'find').mockImplementation(() => {
                throw error;
            });

            const request = createMockRequest();
            const reply = createMockReply();

            // Act
            await service.getAllIncidentRecords(request as any, reply as any);

            // Assert
            expect(reply.code).toHaveBeenCalledWith(500);
            expect(reply.send).toHaveBeenCalledWith({
                success: false,
                error: 'Failed to retrieve incident records',
                message: 'Database error',
            });
        });
    });

    describe('getNonDeletedIncidentRecords', () => {
        it('should return only non-deleted incident records', async () => {
            // Arrange
            const mockRecords = [
                {
                    _id: new mongoose.Types.ObjectId(),
                    incidentType: 'Equipment Failure',
                    severity: 'High',
                    status: 'Open',
                    isDeleted: false,
                },
            ];

            const mockPopulate2 = jest.fn().mockResolvedValue(mockRecords as any);
            const mockPopulate1 = jest.fn().mockReturnValue({
                populate: mockPopulate2,
            } as any);
            jest.spyOn(IncidentRecord, 'find').mockReturnValue({
                populate: mockPopulate1,
            } as any);

            const request = createMockRequest();
            const reply = createMockReply();

            // Act
            await service.getNonDeletedIncidentRecords(request as any, reply as any);

            // Assert
            expect(IncidentRecord.find).toHaveBeenCalledWith({ isDeleted: false });
            expect(reply.code).toHaveBeenCalledWith(200);
            expect(reply.send).toHaveBeenCalledWith({
                success: true,
                data: mockRecords,
            });
        });
    });

    describe('getSoftDeletedIncidentRecords', () => {
        it('should return only soft-deleted incident records', async () => {
            // Arrange
            const mockRecords = [
                {
                    _id: new mongoose.Types.ObjectId(),
                    incidentType: 'Safety Incident',
                    status: 'Resolved',
                    isDeleted: true,
                },
            ];

            const mockPopulate2 = jest.fn().mockResolvedValue(mockRecords as any);
            const mockPopulate1 = jest.fn().mockReturnValue({
                populate: mockPopulate2,
            } as any);
            jest.spyOn(IncidentRecord, 'find').mockReturnValue({
                populate: mockPopulate1,
            } as any);

            const request = createMockRequest();
            const reply = createMockReply();

            // Act
            await service.getSoftDeletedIncidentRecords(request as any, reply as any);

            // Assert
            expect(IncidentRecord.find).toHaveBeenCalledWith({ isDeleted: true });
            expect(reply.code).toHaveBeenCalledWith(200);
        });
    });

    describe('getIncidentRecordById', () => {
        it('should return incident record when valid ID is provided', async () => {
            // Arrange
            const recordId = new mongoose.Types.ObjectId().toString();
            const mockRecord = {
                _id: recordId,
                incidentType: 'Equipment Failure',
                description: 'Crane malfunction',
                severity: 'High',
                status: 'Open',
            };

            const mockPopulate2 = jest.fn().mockResolvedValue(mockRecord as any);
            const mockPopulate1 = jest.fn().mockReturnValue({
                populate: mockPopulate2,
            } as any);
            jest.spyOn(IncidentRecord, 'findById').mockReturnValue({
                populate: mockPopulate1,
            } as any);

            const request = createMockRequest({ params: { id: recordId } });
            const reply = createMockReply();

            // Act
            await service.getIncidentRecordById(request as any, reply as any);

            // Assert
            expect(IncidentRecord.findById).toHaveBeenCalledWith(recordId);
            expect(reply.code).toHaveBeenCalledWith(200);
            expect(reply.send).toHaveBeenCalledWith({
                success: true,
                data: mockRecord,
            });
        });

        it('should return 400 for invalid ID format', async () => {
            // Arrange
            const request = createMockRequest({ params: { id: 'invalid-id' } });
            const reply = createMockReply();

            // Act
            await service.getIncidentRecordById(request as any, reply as any);

            // Assert
            expect(reply.code).toHaveBeenCalledWith(400);
            expect(reply.send).toHaveBeenCalledWith({
                success: false,
                error: 'Invalid incident record ID format',
            });
        });

        it('should return 404 when incident record is not found', async () => {
            // Arrange
            const recordId = new mongoose.Types.ObjectId().toString();
            const mockPopulate2 = jest.fn().mockResolvedValue(null as any);
            const mockPopulate1 = jest.fn().mockReturnValue({
                populate: mockPopulate2,
            } as any);
            jest.spyOn(IncidentRecord, 'findById').mockReturnValue({
                populate: mockPopulate1,
            } as any);

            const request = createMockRequest({ params: { id: recordId } });
            const reply = createMockReply();

            // Act
            await service.getIncidentRecordById(request as any, reply as any);

            // Assert
            expect(reply.code).toHaveBeenCalledWith(404);
            expect(reply.send).toHaveBeenCalledWith({
                success: false,
                error: 'Incident record not found',
            });
        });
    });

    describe('createIncidentRecord', () => {
        it('should create a new incident record with valid data', async () => {
            // Arrange
            const recordData = {
                incidentType: 'Equipment Failure',
                description: 'Crane malfunction during loading',
                severity: 'High',
                status: 'Open',
                reportedBy: 'John Doe',
                occurredAt: new Date(),
            };

            const mockSavedRecord = {
                ...recordData,
                _id: new mongoose.Types.ObjectId(),
                save: jest.fn().mockResolvedValue({ ...recordData } as any),
            };

            jest.spyOn(IncidentRecord.prototype, 'save').mockResolvedValue(mockSavedRecord as any);

            const request = createMockRequest({ body: recordData });
            const reply = createMockReply();

            // Act
            await service.createIncidentRecord(request as any, reply as any);

            // Assert
            expect(reply.code).toHaveBeenCalledWith(201);
            expect(reply.send).toHaveBeenCalledWith({
                success: true,
                data: mockSavedRecord,
            });
        });

        it('should validate vesselVisitExecutions references', async () => {
            // Arrange
            const vveId = new mongoose.Types.ObjectId().toString();
            const recordData = {
                incidentType: 'Safety Incident',
                description: 'Minor injury',
                severity: 'Low',
                vesselVisitExecutions: [vveId],
            };

            const mockVVEModel = {
                findById: jest.fn().mockResolvedValue({ _id: vveId } as any),
                findByIdAndUpdate: jest.fn().mockResolvedValue({} as any),
            };
            jest.spyOn(mongoose, 'model').mockReturnValue(mockVVEModel as any);

            const mockSavedRecord = {
                ...recordData,
                _id: new mongoose.Types.ObjectId(),
            };
            jest.spyOn(IncidentRecord.prototype, 'save').mockResolvedValue(mockSavedRecord as any);

            const request = createMockRequest({ body: recordData });
            const reply = createMockReply();

            // Act
            await service.createIncidentRecord(request as any, reply as any);

            // Assert
            expect(mockVVEModel.findById).toHaveBeenCalledWith(vveId);
            expect(mockVVEModel.findByIdAndUpdate).toHaveBeenCalled();
            expect(reply.code).toHaveBeenCalledWith(201);
        });

        it('should return 400 for invalid vesselVisitExecution ID format', async () => {
            // Arrange
            const recordData = {
                incidentType: 'Equipment Failure',
                description: 'Test',
                vesselVisitExecutions: ['invalid-id'],
            };

            // Mock VesselVisitExecution model (required even though ID is invalid)
            const mockVVEModel = {
                findById: jest.fn(),
            };
            jest.spyOn(mongoose, 'model').mockReturnValue(mockVVEModel as any);

            const request = createMockRequest({ body: recordData });
            const reply = createMockReply();

            // Act
            await service.createIncidentRecord(request as any, reply as any);

            // Assert
            expect(reply.code).toHaveBeenCalledWith(400);
            expect(reply.send).toHaveBeenCalledWith({
                success: false,
                error: 'Invalid vessel visit execution ID format: invalid-id',
            });
        });

        it('should return 404 when vesselVisitExecution does not exist', async () => {
            // Arrange
            const vveId = new mongoose.Types.ObjectId().toString();
            const recordData = {
                incidentType: 'Equipment Failure',
                description: 'Test',
                vesselVisitExecutions: [vveId],
            };

            const mockVVEModel = {
                findById: jest.fn().mockResolvedValue(null as any),
            };
            jest.spyOn(mongoose, 'model').mockReturnValue(mockVVEModel as any);

            const request = createMockRequest({ body: recordData });
            const reply = createMockReply();

            // Act
            await service.createIncidentRecord(request as any, reply as any);

            // Assert
            expect(reply.code).toHaveBeenCalledWith(404);
            expect(reply.send).toHaveBeenCalledWith({
                success: false,
                error: `Vessel visit execution not found: ${vveId}`,
            });
        });

        it('should return 400 when validation fails', async () => {
            // Arrange
            const error = new Error('Validation failed: incidentType is required');
            jest.spyOn(IncidentRecord.prototype, 'save').mockRejectedValue(error);

            const request = createMockRequest({ body: {} });
            const reply = createMockReply();

            // Act
            await service.createIncidentRecord(request as any, reply as any);

            // Assert
            expect(reply.code).toHaveBeenCalledWith(400);
            expect(reply.send).toHaveBeenCalledWith({
                success: false,
                error: 'Failed to create incident record',
                message: 'Validation failed: incidentType is required',
            });
        });
    });

    describe('updateIncidentRecord', () => {
        it('should update incident record with valid data', async () => {
            // Arrange
            const recordId = new mongoose.Types.ObjectId().toString();
            const updateData = {
                status: 'Resolved',
                resolutionNotes: 'Issue fixed by maintenance team',
            };

            const mockRecord = {
                _id: recordId,
                incidentType: 'Equipment Failure',
                status: 'Open',
                vesselVisitExecutions: [],
            };

            const updatedRecord = { 
                _id: recordId, 
                incidentType: 'Equipment Failure',
                ...updateData 
            };

            jest.spyOn(IncidentRecord, 'findById').mockResolvedValue(mockRecord as any);
            jest.spyOn(IncidentRecord, 'findByIdAndUpdate').mockResolvedValue(updatedRecord as any);

            const request = createMockRequest({
                params: { id: recordId },
                body: updateData,
            });
            const reply = createMockReply();

            // Act
            await service.updateIncidentRecord(request as any, reply as any);

            // Assert
            expect(IncidentRecord.findById).toHaveBeenCalledWith(recordId);
            expect(reply.code).toHaveBeenCalledWith(200);
        });

        it('should return 400 for invalid ID format', async () => {
            // Arrange
            const request = createMockRequest({
                params: { id: 'invalid-id' },
                body: { status: 'Resolved' },
            });
            const reply = createMockReply();

            // Act
            await service.updateIncidentRecord(request as any, reply as any);

            // Assert
            expect(reply.code).toHaveBeenCalledWith(400);
        });

        it('should return 404 when incident record does not exist', async () => {
            // Arrange
            const recordId = new mongoose.Types.ObjectId().toString();
            jest.spyOn(IncidentRecord, 'findById').mockResolvedValue(null);

            const request = createMockRequest({
                params: { id: recordId },
                body: { status: 'Resolved' },
            });
            const reply = createMockReply();

            // Act
            await service.updateIncidentRecord(request as any, reply as any);

            // Assert
            expect(reply.code).toHaveBeenCalledWith(404);
        });
    });
});
