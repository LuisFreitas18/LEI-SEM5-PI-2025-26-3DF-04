import { FastifyRequest, FastifyReply } from 'fastify';
import mongoose from 'mongoose';
import { OperationExecutionSchema } from '../Schemas/OperationExecutionSchema';

// Create model
const OperationExecution = mongoose.model('OperationExecution', OperationExecutionSchema);

export class OperationExecutionService {

    async getAllOperationExecutions(request: FastifyRequest, reply: FastifyReply) {
        try {
            const operationExecutions = await OperationExecution.find()
                .populate('operationPlan');

            return reply.code(200).send({
                operationExecutions
            });
        } catch (error) {
            request.log.error(error);
            return reply.code(500).send({
                success: false,
                error: 'Failed to retrieve operation plans',
                message: error instanceof Error ? error.message : 'Unknown error'
            });
        }
    }

    async getNonDeletedOperationExecutions(request: FastifyRequest, reply: FastifyReply) {
        try {
            const operationExecutions = await OperationExecution.find({ isDeleted: false })
                .populate('operationPlan');
            return reply.code(200).send({
                success: true,
                data: operationExecutions
            });
        } catch (error) {
            request.log.error(error);
            return reply.code(500).send({
                success: false,
                error: 'Failed to retrieve operation plans'
            });
        }
    }

    async getSoftDeletedOperationExecutions(request: FastifyRequest, reply: FastifyReply) {
        try {
            const operationExecutions = await OperationExecution.find({ isDeleted: true })
                .populate('operationPlan');
            return reply.code(200).send({
                success: true,
                data: operationExecutions
            });
        } catch (error) {
            request.log.error(error);
            return reply.code(500).send({
                success: false,
                error: 'Failed to retrieve soft-deleted operation plans'
            });
        }
    }

    async getOperationExecutionById(request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) {
        try {
            const { id } = request.params;

            if (!mongoose.Types.ObjectId.isValid(id)) {
                return reply.code(400).send({
                    success: false,
                    error: 'Invalid operation plan ID format'
                });
            }

            const operationExecution = await OperationExecution.findById(id)
                .populate('operationPlan');

            if (!operationExecution) {
                return reply.code(404).send({
                    success: false,
                    error: 'Operation plan not found'
                });
            }

            return reply.code(200).send({
                success: true,
                data: operationExecution
            });
        } catch (error) {
            request.log.error(error);
            return reply.code(500).send({
                success: false,
                error: 'Failed to retrieve operation plan'
            });
        }
    }

    async createOperationExecution(request: FastifyRequest, reply: FastifyReply) {
        try {
            const operationExecution = new OperationExecution(request.body);
            const savedPlan = await operationExecution.save();

            return reply.code(201).send({
                success: true,
                data: savedPlan
            });
        } catch (error) {
            request.log.error(error);
            return reply.code(400).send({
                success: false,
                error: 'Failed to create operation plan',
                message: error instanceof Error ? error.message : 'Unknown error'
            });
        }
    }

    async updateOperationExecution(request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) {
        try {
            const { id } = request.params;

            if (!mongoose.Types.ObjectId.isValid(id)) {
                return reply.code(400).send({
                    success: false,
                    error: 'Invalid operation plan ID format'
                });
            }

            const updatedPlan = await OperationExecution.findByIdAndUpdate(
                id,
                request.body as any,
                { new: true, runValidators: true }
            );

            if (!updatedPlan) {
                return reply.code(404).send({
                    success: false,
                    error: 'Operation plan not found'
                });
            }

            return reply.code(200).send({
                success: true,
                data: updatedPlan
            });
        } catch (error) {
            request.log.error(error);
            return reply.code(400).send({
                success: false,
                error: 'Failed to update operation plan'
            });
        }
    }

    async hardDeleteOperationExecution(request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) {
        try {
            const { id } = request.params;

            if (!mongoose.Types.ObjectId.isValid(id)) {
                return reply.code(400).send({
                    success: false,
                    error: 'Invalid operation plan ID format'
                });
            }

            const deletedPlan = await OperationExecution.findByIdAndDelete(id);

            if (!deletedPlan) {
                return reply.code(404).send({
                    success: false,
                    error: 'Operation plan not found'
                });
            }

            return reply.code(200).send({
                success: true,
                message: 'Operation plan deleted successfully',
                data: deletedPlan
            });
        } catch (error) {
            request.log.error(error);
            return reply.code(500).send({
                success: false,
                error: 'Failed to delete operation plan'
            });
        }
    }

    async softDeleteOperationExecution(request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) {
            try {
                const { id } = request.params;
                if (!mongoose.Types.ObjectId.isValid(id)) {
                    return reply.code(400).send({
                        success: false,
                        error: 'Invalid operation plan ID format'
                    });
                }
                const deletedPlan = await OperationExecution.findByIdAndUpdate(
                    id,
                    { isDeleted: true, deletedAt: new Date() },
                    { new: true }
                );
                if (!deletedPlan) {
                    return reply.code(404).send({
                        success: false,
                        error: 'Operation plan not found'
                    });
                }
                return reply.code(200).send({
                    success: true,
                    message: 'Operation plan soft-deleted successfully',
                    data: deletedPlan
                });
            } catch (error) {
                request.log.error(error);
                return reply.code(500).send({
                    success: false,
                    error: 'Failed to soft-delete operation plan'
                });
            }  
        }
}

export default new OperationExecutionService();