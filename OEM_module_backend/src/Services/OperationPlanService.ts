import { FastifyRequest, FastifyReply } from 'fastify';
import mongoose from 'mongoose';
import { OperationPlanSchema } from '../Schemas/OperationPlanSchema';

// Create model
const OperationPlan = mongoose.model('OperationPlan', OperationPlanSchema);

export class OperationPlanService {

    async getAllOperationPlans(request: FastifyRequest, reply: FastifyReply) {
        try {
            const operationPlans = await OperationPlan.find();

            return reply.code(200).send({
                operationPlans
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

    async getNonDeletedOperationPlans(request: FastifyRequest, reply: FastifyReply) {
        try {
            const operationPlans = await OperationPlan.find({ isDeleted: false });
            return reply.code(200).send({
                success: true,
                data: operationPlans
            });
        } catch (error) {
            request.log.error(error);
            return reply.code(500).send({
                success: false,
                error: 'Failed to retrieve operation plans'
            });
        }
    }

    async getSoftDeletedOperationPlans(request: FastifyRequest, reply: FastifyReply) {
        try {
            const operationPlans = await OperationPlan.find({ isDeleted: true });
            return reply.code(200).send({
                success: true,
                data: operationPlans
            });
        } catch (error) {
            request.log.error(error);
            return reply.code(500).send({
                success: false,
                error: 'Failed to retrieve soft-deleted operation plans'
            });
        }
    }

    async getOperationPlanById(request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) {
        try {
            const { id } = request.params;

            if (!mongoose.Types.ObjectId.isValid(id)) {
                return reply.code(400).send({
                    success: false,
                    error: 'Invalid operation plan ID format'
                });
            }

            const operationPlan = await OperationPlan.findById(id);

            if (!operationPlan) {
                return reply.code(404).send({
                    success: false,
                    error: 'Operation plan not found'
                });
            }

            return reply.code(200).send({
                success: true,
                data: operationPlan
            });
        } catch (error) {
            request.log.error(error);
            return reply.code(500).send({
                success: false,
                error: 'Failed to retrieve operation plan'
            });
        }
    }

    async createOperationPlan(request: FastifyRequest, reply: FastifyReply) {
        try {
            const operationPlan = new OperationPlan(request.body);
            const savedPlan = await operationPlan.save();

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

    async updateOperationPlan(request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) {
        try {
            const { id } = request.params;

            if (!mongoose.Types.ObjectId.isValid(id)) {
                return reply.code(400).send({
                    success: false,
                    error: 'Invalid operation plan ID format'
                });
            }

            const updatedPlan = await OperationPlan.findByIdAndUpdate(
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

    async hardDeleteOperationPlan(request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) {
        try {
            const { id } = request.params;

            if (!mongoose.Types.ObjectId.isValid(id)) {
                return reply.code(400).send({
                    success: false,
                    error: 'Invalid operation plan ID format'
                });
            }

            const deletedPlan = await OperationPlan.findByIdAndDelete(id);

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

    async softDeleteOperationPlan(request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) {
            try {
                const { id } = request.params;
                if (!mongoose.Types.ObjectId.isValid(id)) {
                    return reply.code(400).send({
                        success: false,
                        error: 'Invalid operation plan ID format'
                    });
                }
                const deletedPlan = await OperationPlan.findByIdAndUpdate(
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

export default new OperationPlanService();