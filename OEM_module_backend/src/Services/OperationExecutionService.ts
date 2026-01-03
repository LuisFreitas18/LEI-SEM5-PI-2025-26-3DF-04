import { FastifyRequest, FastifyReply } from 'fastify';
import mongoose from 'mongoose';
import { OperationExecutionSchema } from '../Schemas/OperationExecutionSchema';
import { ComplementaryTaskSchema } from '../Schemas/ComplementaryTaskSchema';
import { TaskStatus } from '../Interfaces/ComplementaryTask';

// Create models - use existing if already registered
const OperationExecution = mongoose.models.OperationExecution || mongoose.model('OperationExecution', OperationExecutionSchema);
const ComplementaryTask = mongoose.models.ComplementaryTask || mongoose.model('ComplementaryTask', ComplementaryTaskSchema);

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
                error: 'Failed to retrieve operation executions',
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
                error: 'Failed to retrieve operation executions'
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
                error: 'Failed to retrieve soft-deleted operation executions'
            });
        }
    }

    async getOperationExecutionById(request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) {
        try {
            const { id } = request.params;

            if (!mongoose.Types.ObjectId.isValid(id)) {
                return reply.code(400).send({
                    success: false,
                    error: 'Invalid operation execution ID format'
                });
            }

            const operationExecution = await OperationExecution.findById(id)
                .populate('operationPlan');

            if (!operationExecution) {
                return reply.code(404).send({
                    success: false,
                    error: 'Operation execution not found'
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
                error: 'Failed to retrieve operation execution'
            });
        }
    }

    async createOperationExecution(request: FastifyRequest, reply: FastifyReply) {
        try {
            // ✅ US 4.1.15: Check for ongoing complementary tasks that suspend cargo operations
            const blockingTasks = await ComplementaryTask.find({
                isDeleted: false,
                status: TaskStatus.Ongoing,
                suspendCargoOperations: true
            })
                .populate('categoryId')
                .select('taskId categoryId description startTime vesselVisitExecutionId');

            request.log.info({
                message: 'Checked for blocking complementary tasks',
                blockingTasksCount: blockingTasks.length
            });

            if (blockingTasks.length > 0) {
                request.log.warn({
                    blockingTasks: blockingTasks.map(t => t.taskId),
                    message: 'Operation creation blocked by complementary tasks'
                });

                return reply.code(409).send({
                    success: false,
                    error: 'Cannot start cargo operation',
                    message: `${blockingTasks.length} complementary task(s) are currently suspending cargo operations. Please complete or cancel these tasks before starting cargo operations.`,
                    blockingTasks: blockingTasks.map(t => ({
                        taskId: t.taskId,
                        category: (t as any).category?.name || (t as any).categoryId,
                        description: t.description,
                        startTime: t.startTime,
                        vesselVisitExecutionId: t.vesselVisitExecutionId
                    }))
                });
            }

            // If no blocking tasks, proceed with operation creation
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
                error: 'Failed to create operation execution',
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
                    error: 'Invalid operation execution ID format'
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
                    error: 'Operation execution not found'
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
                error: 'Failed to update operation execution'
            });
        }
    }

    async hardDeleteOperationExecution(request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) {
        try {
            const { id } = request.params;

            if (!mongoose.Types.ObjectId.isValid(id)) {
                return reply.code(400).send({
                    success: false,
                    error: 'Invalid operation execution ID format'
                });
            }

            const deletedPlan = await OperationExecution.findByIdAndDelete(id);

            if (!deletedPlan) {
                return reply.code(404).send({
                    success: false,
                    error: 'Operation execution not found'
                });
            }

            return reply.code(200).send({
                success: true,
                message: 'Operation execution deleted successfully',
                data: deletedPlan
            });
        } catch (error) {
            request.log.error(error);
            return reply.code(500).send({
                success: false,
                error: 'Failed to delete operation execution'
            });
        }
    }

    async softDeleteOperationExecution(request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) {
            try {
                const { id } = request.params;
                if (!mongoose.Types.ObjectId.isValid(id)) {
                    return reply.code(400).send({
                        success: false,
                        error: 'Invalid operation execution ID format'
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
                        error: 'Operation execution not found'
                    });
                }
                return reply.code(200).send({
                    success: true,
                    message: 'Operation execution soft-deleted successfully',
                    data: deletedPlan
                });
            } catch (error) {
                request.log.error(error);
                return reply.code(500).send({
                    success: false,
                    error: 'Failed to soft-delete operation execution'
                });
            }  
        }
}

export default new OperationExecutionService();