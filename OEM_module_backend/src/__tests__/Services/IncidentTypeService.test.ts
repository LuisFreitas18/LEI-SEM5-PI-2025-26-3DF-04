import { describe, it, expect, jest, beforeEach, afterEach } from '@jest/globals';
import mongoose from 'mongoose';
import { IncidentTypeService } from '../../Services/IncidentTypeService';
import { IncidentTypeSchema } from '../../Schemas/IncidentTypeSchema';
import { SeverityLevel } from '../../Interfaces/IncidentRecord';

// Mock Mongoose model
const IncidentType = mongoose.model('IncidentType', IncidentTypeSchema);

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
 * Testes unitários para IncidentTypeService
 * Semelhante aos testes do .NET backend e outros serviços Node.js
 * Testa o serviço com database mockado
 */
describe('IncidentTypeService', () => {
    let service: IncidentTypeService;
    
    beforeEach(() => {
        service = new IncidentTypeService();
        jest.clearAllMocks();
    });

    afterEach(() => {
        jest.restoreAllMocks();
    });

    describe('getAllIncidentTypes', () => {
        it('should return all incident types including deleted', async () => {
            // Arrange
            const mockTypes: any[] = [
                {
                    _id: new mongoose.Types.ObjectId(),
                    code: 'IT-001',
                    name: 'General Failure',
                    description: 'A general failure incident type',
                    severity: SeverityLevel.Critical,
                    isParent: true,
                    isDeleted: false,
                },
                {
                    _id: new mongoose.Types.ObjectId(),
                    code: 'IT-002',
                    name: 'Electrical Issue',
                    description: 'An electrical issue incident type',
                    severity: SeverityLevel.Major,
                    isParent: false,
                    isDeleted: true,
                },
            ];

            jest.spyOn(IncidentType, 'find').mockResolvedValue(mockTypes as any);

            const request = createMockRequest();
            const reply = createMockReply();

            // Act
            await service.getAllIncidentTypes(request as any, reply as any);

            // Assert
            expect(IncidentType.find).toHaveBeenCalledWith();
            expect(reply.code).toHaveBeenCalledWith(200);
            expect(reply.send).toHaveBeenCalledWith({
                incidentTypes: mockTypes,
            });
        });

        it('should handle errors when retrieving incident types fails', async () => {
            // Arrange
            const error = new Error('Database connection failed');
            jest.spyOn(IncidentType, 'find').mockImplementation(() => {
                throw error;
            });

            const request = createMockRequest();
            const reply = createMockReply();

            // Act
            await service.getAllIncidentTypes(request as any, reply as any);

            // Assert
            expect(reply.code).toHaveBeenCalledWith(500);
            expect(reply.send).toHaveBeenCalledWith({
                success: false,
                error: 'Failed to retrieve incident types',
                message: 'Database connection failed',
            });
        });
    });

    describe('getNonDeletedIncidentTypes', () => {
        it('should return only non-deleted incident types', async () => {
            // Arrange
            const mockTypes: any[] = [
                {
                    _id: new mongoose.Types.ObjectId(),
                    code: 'IT-001',
                    name: 'General Failure',
                    severity: SeverityLevel.Critical,
                    isParent: true,
                    isDeleted: false,
                },
                {
                    _id: new mongoose.Types.ObjectId(),
                    code: 'IT-003',
                    name: 'Mechanical Failure',
                    severity: SeverityLevel.Major,
                    isParent: false,
                    isDeleted: false,
                },
            ];

            jest.spyOn(IncidentType, 'find').mockResolvedValue(mockTypes as any);

            const request = createMockRequest();
            const reply = createMockReply();

            // Act
            await service.getNonDeletedIncidentTypes(request as any, reply as any);

            // Assert
            expect(IncidentType.find).toHaveBeenCalledWith({ isDeleted: false });
            expect(reply.code).toHaveBeenCalledWith(200);
            expect(reply.send).toHaveBeenCalledWith({
                success: true,
                data: mockTypes,
            });
        });

        it('should handle errors when retrieval fails', async () => {
            // Arrange
            const error = new Error('Database error');
            jest.spyOn(IncidentType, 'find').mockImplementation(() => {
                throw error;
            });

            const request = createMockRequest();
            const reply = createMockReply();

            // Act
            await service.getNonDeletedIncidentTypes(request as any, reply as any);

            // Assert
            expect(reply.code).toHaveBeenCalledWith(500);
            expect(reply.send).toHaveBeenCalledWith({
                success: false,
                error: 'Failed to retrieve incident types',
            });
        });
    });

    describe('getSoftDeletedIncidentTypes', () => {
        it('should return only soft-deleted incident types', async () => {
            // Arrange
            const mockTypes: any[] = [
                {
                    _id: new mongoose.Types.ObjectId(),
                    code: 'IT-002',
                    name: 'Electrical Issue',
                    severity: SeverityLevel.Major,
                    isDeleted: true,
                    deletedAt: new Date(),
                },
            ];

            jest.spyOn(IncidentType, 'find').mockResolvedValue(mockTypes as any);

            const request = createMockRequest();
            const reply = createMockReply();

            // Act
            await service.getSoftDeletedIncidentTypes(request as any, reply as any);

            // Assert
            expect(IncidentType.find).toHaveBeenCalledWith({ isDeleted: true });
            expect(reply.code).toHaveBeenCalledWith(200);
            expect(reply.send).toHaveBeenCalledWith({
                success: true,
                data: mockTypes,
            });
        });

        it('should handle errors when retrieval fails', async () => {
            // Arrange
            const error = new Error('Database error');
            jest.spyOn(IncidentType, 'find').mockImplementation(() => {
                throw error;
            });

            const request = createMockRequest();
            const reply = createMockReply();

            // Act
            await service.getSoftDeletedIncidentTypes(request as any, reply as any);

            // Assert
            expect(reply.code).toHaveBeenCalledWith(500);
            expect(reply.send).toHaveBeenCalledWith({
                success: false,
                error: 'Failed to retrieve soft-deleted incident types',
            });
        });
    });

    describe('getIncidentTypeById', () => {
        it('should return incident type when valid ID is provided', async () => {
            // Arrange
            const typeId = new mongoose.Types.ObjectId().toString();
            const mockType = {
                _id: typeId,
                code: 'IT-001',
                name: 'General Failure',
                description: 'A general failure incident type',
                severity: SeverityLevel.Critical,
                isParent: true,
            };

            jest.spyOn(IncidentType, 'findById').mockResolvedValue(mockType as any);

            const request = createMockRequest({ params: { id: typeId } });
            const reply = createMockReply();

            // Act
            await service.getIncidentTypeById(request as any, reply as any);

            // Assert
            expect(IncidentType.findById).toHaveBeenCalledWith(typeId);
            expect(reply.code).toHaveBeenCalledWith(200);
            expect(reply.send).toHaveBeenCalledWith({
                success: true,
                data: mockType,
            });
        });

        it('should return 400 when invalid ID format is provided', async () => {
            // Arrange
            const request = createMockRequest({ params: { id: 'invalid-id' } });
            const reply = createMockReply();

            // Act
            await service.getIncidentTypeById(request as any, reply as any);

            // Assert
            expect(reply.code).toHaveBeenCalledWith(400);
            expect(reply.send).toHaveBeenCalledWith({
                success: false,
                error: 'Invalid incident type ID format',
            });
        });

        it('should return 404 when incident type is not found', async () => {
            // Arrange
            const typeId = new mongoose.Types.ObjectId().toString();
            jest.spyOn(IncidentType, 'findById').mockResolvedValue(null);

            const request = createMockRequest({ params: { id: typeId } });
            const reply = createMockReply();

            // Act
            await service.getIncidentTypeById(request as any, reply as any);

            // Assert
            expect(reply.code).toHaveBeenCalledWith(404);
            expect(reply.send).toHaveBeenCalledWith({
                success: false,
                error: 'Incident type not found',
            });
        });

        it('should handle errors when retrieval fails', async () => {
            // Arrange
            const typeId = new mongoose.Types.ObjectId().toString();
            const error = new Error('Database error');
            jest.spyOn(IncidentType, 'findById').mockImplementation(() => {
                throw error;
            });

            const request = createMockRequest({ params: { id: typeId } });
            const reply = createMockReply();

            // Act
            await service.getIncidentTypeById(request as any, reply as any);

            // Assert
            expect(reply.code).toHaveBeenCalledWith(500);
            expect(reply.send).toHaveBeenCalledWith({
                success: false,
                error: 'Failed to retrieve incident type',
            });
        });
    });

    describe('createIncidentType', () => {
        it('should create a new incident type with valid data', async () => {
            // Arrange
            const typeData = {
                code: 'IT-001',
                name: 'General Failure',
                description: 'A general failure incident type',
                severity: SeverityLevel.Critical,
                isParent: true,
            };

            const savedType = {
                ...typeData,
                _id: new mongoose.Types.ObjectId(),
            };

            jest.spyOn(IncidentType.prototype, 'save').mockResolvedValue(savedType as any);

            const request = createMockRequest({ body: typeData });
            const reply = createMockReply();

            // Act
            await service.createIncidentType(request as any, reply as any);

            // Assert
            expect(reply.code).toHaveBeenCalledWith(201);
            expect(reply.send).toHaveBeenCalledWith({
                success: true,
                data: savedType,
            });
        });

        it('should create incident type with parent reference', async () => {
            // Arrange
            const parentId = new mongoose.Types.ObjectId().toString();
            const typeData = {
                code: 'IT-002',
                name: 'Electrical Issue',
                description: 'An electrical issue incident type',
                severity: SeverityLevel.Major,
                isParent: false,
                parentIncidentTypeId: parentId,
                parentIncidentTypeCode: 'IT-001',
            };

            const savedType = {
                ...typeData,
                _id: new mongoose.Types.ObjectId(),
            };

            jest.spyOn(IncidentType.prototype, 'save').mockResolvedValue(savedType as any);

            const request = createMockRequest({ body: typeData });
            const reply = createMockReply();

            // Act
            await service.createIncidentType(request as any, reply as any);

            // Assert
            expect(reply.code).toHaveBeenCalledWith(201);
            expect(reply.send).toHaveBeenCalledWith({
                success: true,
                data: savedType,
            });
        });

        it('should return 400 when creation fails due to validation error', async () => {
            // Arrange
            const typeData = {
                code: 'IT-001',
                name: '', // Invalid: empty name
            };

            const error = new Error('Validation failed');
            jest.spyOn(IncidentType.prototype, 'save').mockRejectedValue(error);

            const request = createMockRequest({ body: typeData });
            const reply = createMockReply();

            // Act
            await service.createIncidentType(request as any, reply as any);

            // Assert
            expect(reply.code).toHaveBeenCalledWith(400);
            expect(reply.send).toHaveBeenCalledWith({
                success: false,
                error: 'Failed to create incident type',
                message: 'Validation failed',
            });
        });

        it('should return 400 when duplicate code is provided', async () => {
            // Arrange
            const typeData = {
                code: 'IT-001',
                name: 'Duplicate Type',
                isParent: true,
            };

            const error = new Error('E11000 duplicate key error');
            jest.spyOn(IncidentType.prototype, 'save').mockRejectedValue(error);

            const request = createMockRequest({ body: typeData });
            const reply = createMockReply();

            // Act
            await service.createIncidentType(request as any, reply as any);

            // Assert
            expect(reply.code).toHaveBeenCalledWith(400);
            expect(reply.send).toHaveBeenCalledWith({
                success: false,
                error: 'Failed to create incident type',
                message: 'E11000 duplicate key error',
            });
        });
    });

    describe('updateIncidentType', () => {
        it('should update incident type with valid data', async () => {
            // Arrange
            const typeId = new mongoose.Types.ObjectId().toString();
            const updateData = {
                name: 'Updated Name',
                description: 'Updated description',
            };

            const updatedType = {
                _id: typeId,
                code: 'IT-001',
                ...updateData,
                severity: SeverityLevel.Critical,
                isParent: true,
            };

            jest.spyOn(IncidentType, 'findByIdAndUpdate').mockResolvedValue(updatedType as any);

            const request = createMockRequest({
                params: { id: typeId },
                body: updateData,
            });
            const reply = createMockReply();

            // Act
            await service.updateIncidentType(request as any, reply as any);

            // Assert
            expect(IncidentType.findByIdAndUpdate).toHaveBeenCalledWith(
                typeId,
                updateData,
                { new: true, runValidators: true }
            );
            expect(reply.code).toHaveBeenCalledWith(200);
            expect(reply.send).toHaveBeenCalledWith({
                success: true,
                data: updatedType,
            });
        });

        it('should return 400 for invalid incident type ID format', async () => {
            // Arrange
            const request = createMockRequest({
                params: { id: 'invalid-id' },
                body: { name: 'Updated' },
            });
            const reply = createMockReply();

            // Act
            await service.updateIncidentType(request as any, reply as any);

            // Assert
            expect(reply.code).toHaveBeenCalledWith(400);
            expect(reply.send).toHaveBeenCalledWith({
                success: false,
                error: 'Invalid incident type ID format',
            });
        });

        it('should return 404 when incident type does not exist', async () => {
            // Arrange
            const typeId = new mongoose.Types.ObjectId().toString();
            jest.spyOn(IncidentType, 'findByIdAndUpdate').mockResolvedValue(null);

            const request = createMockRequest({
                params: { id: typeId },
                body: { name: 'Updated' },
            });
            const reply = createMockReply();

            // Act
            await service.updateIncidentType(request as any, reply as any);

            // Assert
            expect(reply.code).toHaveBeenCalledWith(404);
            expect(reply.send).toHaveBeenCalledWith({
                success: false,
                error: 'Incident type not found',
            });
        });

        it('should handle errors when update fails', async () => {
            // Arrange
            const typeId = new mongoose.Types.ObjectId().toString();
            const error = new Error('Database error');
            jest.spyOn(IncidentType, 'findByIdAndUpdate').mockImplementation(() => {
                throw error;
            });

            const request = createMockRequest({
                params: { id: typeId },
                body: { name: 'Updated' },
            });
            const reply = createMockReply();

            // Act
            await service.updateIncidentType(request as any, reply as any);

            // Assert
            expect(reply.code).toHaveBeenCalledWith(400);
            expect(reply.send).toHaveBeenCalledWith({
                success: false,
                error: 'Failed to update incident type',
            });
        });
    });

    describe('softDeleteIncidentType', () => {
        it('should soft-delete incident type successfully', async () => {
            // Arrange
            const typeId = new mongoose.Types.ObjectId().toString();
            const deletedType = {
                _id: typeId,
                code: 'IT-001',
                name: 'General Failure',
                isDeleted: true,
                deletedAt: new Date(),
            };

            jest.spyOn(IncidentType, 'findByIdAndUpdate').mockResolvedValue(deletedType as any);

            const request = createMockRequest({ params: { id: typeId } });
            const reply = createMockReply();

            // Act
            await service.softDeleteIncidentType(request as any, reply as any);

            // Assert
            expect(IncidentType.findByIdAndUpdate).toHaveBeenCalledWith(
                typeId,
                expect.objectContaining({
                    isDeleted: true,
                    deletedAt: expect.any(Date),
                }),
                { new: true }
            );
            expect(reply.code).toHaveBeenCalledWith(200);
            expect(reply.send).toHaveBeenCalledWith({
                success: true,
                message: 'Incident type soft-deleted successfully',
                data: deletedType,
            });
        });

        it('should return 400 for invalid incident type ID format', async () => {
            // Arrange
            const request = createMockRequest({ params: { id: 'invalid-id' } });
            const reply = createMockReply();

            // Act
            await service.softDeleteIncidentType(request as any, reply as any);

            // Assert
            expect(reply.code).toHaveBeenCalledWith(400);
            expect(reply.send).toHaveBeenCalledWith({
                success: false,
                error: 'Invalid incident type ID format',
            });
        });

        it('should return 404 when incident type is not found', async () => {
            // Arrange
            const typeId = new mongoose.Types.ObjectId().toString();
            jest.spyOn(IncidentType, 'findByIdAndUpdate').mockResolvedValue(null);

            const request = createMockRequest({ params: { id: typeId } });
            const reply = createMockReply();

            // Act
            await service.softDeleteIncidentType(request as any, reply as any);

            // Assert
            expect(reply.code).toHaveBeenCalledWith(404);
            expect(reply.send).toHaveBeenCalledWith({
                success: false,
                error: 'Incident type not found',
            });
        });

        it('should handle errors when soft-delete fails', async () => {
            // Arrange
            const typeId = new mongoose.Types.ObjectId().toString();
            const error = new Error('Database error');
            jest.spyOn(IncidentType, 'findByIdAndUpdate').mockImplementation(() => {
                throw error;
            });

            const request = createMockRequest({ params: { id: typeId } });
            const reply = createMockReply();

            // Act
            await service.softDeleteIncidentType(request as any, reply as any);

            // Assert
            expect(reply.code).toHaveBeenCalledWith(500);
            expect(reply.send).toHaveBeenCalledWith({
                success: false,
                error: 'Failed to soft-delete incident type',
            });
        });
    });

    describe('hardDeleteIncidentType', () => {
        it('should hard-delete incident type successfully', async () => {
            // Arrange
            const typeId = new mongoose.Types.ObjectId().toString();
            const deletedType = {
                _id: typeId,
                code: 'IT-001',
                name: 'General Failure',
            };

            jest.spyOn(IncidentType, 'findByIdAndDelete').mockResolvedValue(deletedType as any);

            const request = createMockRequest({ params: { id: typeId } });
            const reply = createMockReply();

            // Act
            await service.hardDeleteIncidentType(request as any, reply as any);

            // Assert
            expect(IncidentType.findByIdAndDelete).toHaveBeenCalledWith(typeId);
            expect(reply.code).toHaveBeenCalledWith(200);
            expect(reply.send).toHaveBeenCalledWith({
                success: true,
                message: 'Incident type deleted successfully',
                data: deletedType,
            });
        });

        it('should return 400 for invalid incident type ID format', async () => {
            // Arrange
            const request = createMockRequest({ params: { id: 'invalid-id' } });
            const reply = createMockReply();

            // Act
            await service.hardDeleteIncidentType(request as any, reply as any);

            // Assert
            expect(reply.code).toHaveBeenCalledWith(400);
            expect(reply.send).toHaveBeenCalledWith({
                success: false,
                error: 'Invalid incident type ID format',
            });
        });

        it('should return 404 when incident type is not found', async () => {
            // Arrange
            const typeId = new mongoose.Types.ObjectId().toString();
            jest.spyOn(IncidentType, 'findByIdAndDelete').mockResolvedValue(null);

            const request = createMockRequest({ params: { id: typeId } });
            const reply = createMockReply();

            // Act
            await service.hardDeleteIncidentType(request as any, reply as any);

            // Assert
            expect(reply.code).toHaveBeenCalledWith(404);
            expect(reply.send).toHaveBeenCalledWith({
                success: false,
                error: 'Incident type not found',
            });
        });

        it('should handle errors when hard-delete fails', async () => {
            // Arrange
            const typeId = new mongoose.Types.ObjectId().toString();
            const error = new Error('Database error');
            jest.spyOn(IncidentType, 'findByIdAndDelete').mockImplementation(() => {
                throw error;
            });

            const request = createMockRequest({ params: { id: typeId } });
            const reply = createMockReply();

            // Act
            await service.hardDeleteIncidentType(request as any, reply as any);

            // Assert
            expect(reply.code).toHaveBeenCalledWith(500);
            expect(reply.send).toHaveBeenCalledWith({
                success: false,
                error: 'Failed to delete incident type',
            });
        });
    });
});
