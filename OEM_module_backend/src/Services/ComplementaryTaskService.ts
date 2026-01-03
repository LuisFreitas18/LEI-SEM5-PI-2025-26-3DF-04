import { FastifyRequest, FastifyReply } from 'fastify';
import mongoose from 'mongoose';
import { ComplementaryTaskSchema } from '../Schemas/ComplementaryTaskSchema';
import { TaskStatus } from '../Interfaces/ComplementaryTask';
import { OperationExecutionSchema } from '../Schemas/OperationExecutionSchema';
import { ExecutionStatus } from '../Interfaces/OperationExecution';

// Create models - use existing if already registered
const ComplementaryTask = mongoose.models.ComplementaryTask || mongoose.model('ComplementaryTask', ComplementaryTaskSchema);
const OperationExecution = mongoose.models.OperationExecution || mongoose.model('OperationExecution', OperationExecutionSchema);

export class ComplementaryTaskService {

    /**
     * Generate unique Task ID
     */
    private async generateTaskId(): Promise<string> {
        const count = await ComplementaryTask.countDocuments();
        return `TASK-${String(count + 1).padStart(4, '0')}`;
    }

    /**
     * GET /complementary-tasks/all
     * Get all complementary tasks (including deleted)
     */
    async getAllComplementaryTasks(request: FastifyRequest, reply: FastifyReply) {
        try {
            const tasks = await ComplementaryTask.find()
                .populate('vesselVisitExecutionId')
                .populate('categoryId')  // US 4.1.14 & 4.1.15: Populate category
                .sort({ startTime: -1 });
            
            return reply.code(200).send({
                success: true,
                data: tasks
            });
        } catch (error) {
            request.log.error(error);
            return reply.code(500).send({
                success: false,
                error: 'Failed to retrieve complementary tasks',
                message: error instanceof Error ? error.message : 'Unknown error'
            });
        }
    }

    /**
     * GET /complementary-tasks
     * Get all non-deleted complementary tasks
     */
    async getNonDeletedComplementaryTasks(request: FastifyRequest, reply: FastifyReply) {
        try {
            const tasks = await ComplementaryTask.find({ isDeleted: false })
                .populate('vesselVisitExecutionId')
                .populate('categoryId')  // US 4.1.14 & 4.1.15: Populate category
                .sort({ startTime: -1 });

            return reply.code(200).send({
                success: true,
                data: tasks
            });
        } catch (error) {
            request.log.error(error);
            return reply.code(500).send({
                success: false,
                error: 'Failed to retrieve complementary tasks'
            });
        }  
    }

    /**
     * GET /complementary-tasks/deleted
     * Get all soft-deleted complementary tasks
     */
    async getSoftDeletedComplementaryTasks(request: FastifyRequest, reply: FastifyReply) {
        try {
            const tasks = await ComplementaryTask.find({ isDeleted: true })
                .populate('vesselVisitExecutionId')
                .populate('categoryId')  // US 4.1.14 & 4.1.15: Populate category
                .sort({ startTime: -1 });
                
            return reply.code(200).send({
                success: true,
                data: tasks
            });
        } catch (error) {
            request.log.error(error);
            return reply.code(500).send({
                success: false,
                error: 'Failed to retrieve soft-deleted complementary tasks'
            });
        }
    }

    /**
     * GET /complementary-tasks/:id
     * Get complementary task by ID
     */
    async getComplementaryTaskById(request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) {
        try {
            const { id } = request.params;
            
            if (!mongoose.Types.ObjectId.isValid(id)) {
                return reply.code(400).send({
                    success: false,
                    error: 'Invalid complementary task ID format'
                });
            }
            
            const task = await ComplementaryTask.findById(id)
                .populate('vesselVisitExecutionId')
                .populate('categoryId');  // US 4.1.14 & 4.1.15: Populate category
            
            if (!task) {
                return reply.code(404).send({
                    success: false,
                    error: 'Complementary task not found'
                });
            }
            
            return reply.code(200).send({
                success: true,
                data: task
            });
        } catch (error) {
            request.log.error(error);
            return reply.code(500).send({
                success: false,
                error: 'Failed to retrieve complementary task'
            });
        }
    }

    /**
     * GET /complementary-tasks/search
     * Search complementary tasks with filters
     */
    async searchComplementaryTasks(request: FastifyRequest<{ 
        Querystring: { 
            vesselVisitExecutionId?: string;
            status?: string;
            categoryId?: string;  // US 4.1.14 & 4.1.15: Search by category ID
            startDate?: string;
            endDate?: string;
            suspendCargoOperations?: string;
        } 
    }>, reply: FastifyReply) {
        try {
            const { vesselVisitExecutionId, status, categoryId, startDate, endDate, suspendCargoOperations } = request.query;
            
            const filter: any = { isDeleted: false };
            
            if (vesselVisitExecutionId) {
                if (!mongoose.Types.ObjectId.isValid(vesselVisitExecutionId)) {
                    return reply.code(400).send({
                        success: false,
                        error: 'Invalid vessel visit execution ID format'
                    });
                }
                filter.vesselVisitExecutionId = vesselVisitExecutionId;
            }
            
            if (status) {
                filter.status = status;
            }
            
            // US 4.1.14 & 4.1.15: Filter by category ID
            if (categoryId) {
                if (!mongoose.Types.ObjectId.isValid(categoryId)) {
                    return reply.code(400).send({
                        success: false,
                        error: 'Invalid category ID format'
                    });
                }
                filter.categoryId = categoryId;
            }
            
            if (startDate || endDate) {
                filter.startTime = {};
                if (startDate) {
                    filter.startTime.$gte = new Date(startDate);
                }
                if (endDate) {
                    filter.startTime.$lte = new Date(endDate);
                }
            }
            
            if (suspendCargoOperations !== undefined) {
                filter.suspendCargoOperations = suspendCargoOperations === 'true';
            }
            
            const tasks = await ComplementaryTask.find(filter)
                .populate('vesselVisitExecutionId')
                .populate('categoryId')  // US 4.1.14 & 4.1.15: Populate category
                .sort({ startTime: -1 });
            
            return reply.code(200).send({
                success: true,
                data: tasks,
                count: tasks.length
            });
        } catch (error) {
            request.log.error(error);
            return reply.code(500).send({
                success: false,
                error: 'Failed to search complementary tasks'
            });
        }
    }

    /**
     * GET /complementary-tasks/ongoing
     * Get ongoing tasks that are currently impacting operations
     */
    async getOngoingTasks(request: FastifyRequest, reply: FastifyReply) {
        try {
            const tasks = await ComplementaryTask.find({
                isDeleted: false,
                status: TaskStatus.Ongoing,
                suspendCargoOperations: true
            })
                .populate('vesselVisitExecutionId')
                .populate('categoryId')  // US 4.1.14 & 4.1.15: Populate category
                .sort({ startTime: -1 });
            
            return reply.code(200).send({
                success: true,
                data: tasks,
                count: tasks.length
            });
        } catch (error) {
            request.log.error(error);
            return reply.code(500).send({
                success: false,
                error: 'Failed to retrieve ongoing tasks'
            });
        }
    }

    /**
     * POST /complementary-tasks
     * Create a new complementary task
     */
    async createComplementaryTask(request: FastifyRequest, reply: FastifyReply) {
        try {
            const bodyData = request.body as any;
            
            // US 4.1.14 & 4.1.15: Validate category exists
            if (!bodyData.categoryId) {
                return reply.code(400).send({
                    success: false,
                    error: 'Category ID is required'
                });
            }
            
            if (!mongoose.Types.ObjectId.isValid(bodyData.categoryId)) {
                return reply.code(400).send({
                    success: false,
                    error: 'Invalid category ID format'
                });
            }
            
            const ComplementaryTaskCategory = mongoose.model('ComplementaryTaskCategory');
            const categoryExists = await ComplementaryTaskCategory.findOne({
                _id: bodyData.categoryId,
                isDeleted: false
            });
            
            if (!categoryExists) {
                return reply.code(404).send({
                    success: false,
                    error: 'Complementary task category not found or is deleted'
                });
            }
            
            // Validate vessel visit execution exists (ONLY IF PROVIDED)
            if (bodyData.vesselVisitExecutionId && bodyData.vesselVisitExecutionId.trim() !== '') {
                if (!mongoose.Types.ObjectId.isValid(bodyData.vesselVisitExecutionId)) {
                    return reply.code(400).send({
                        success: false,
                        error: 'Invalid vessel visit execution ID format'
                    });
                }
                
                const VesselVisitExecution = mongoose.model('VesselVisitExecution');
                const vveExists = await VesselVisitExecution.findById(bodyData.vesselVisitExecutionId);
                if (!vveExists) {
                    return reply.code(404).send({
                        success: false,
                        error: 'Vessel visit execution not found'
                    });
                }
            } else {
                // If not provided or empty, remove it from bodyData
                delete bodyData.vesselVisitExecutionId;
            }
            
            // Generate unique task ID if not provided
            if (!bodyData.taskId) {
                bodyData.taskId = await this.generateTaskId();
            }
            
            const task = new ComplementaryTask(bodyData);
            const savedTask = await task.save();
            
            // Populate category before returning
            await savedTask.populate('categoryId');
            await savedTask.populate('vesselVisitExecutionId');
            
            // ✅ US 4.1.15: If task suspends cargo operations, mark ongoing operations as delayed
            let delayedOperations = 0;
            if (savedTask.suspendCargoOperations && savedTask.status === TaskStatus.Ongoing) {
                request.log.info({
                    message: 'Task suspends cargo operations, checking for ongoing operations...',
                    taskId: savedTask.taskId,
                    suspendCargoOperations: savedTask.suspendCargoOperations,
                    status: savedTask.status
                });

                const ongoingOperations = await OperationExecution.find({
                    executionStatus: { $in: [ExecutionStatus.Started, ExecutionStatus.InProgress, 'Started', 'InProgress'] },
                    isDeleted: false,
                    actualEndTime: { $exists: false }  // Still in progress
                });
                
                request.log.info({
                    message: 'Found ongoing operations',
                    count: ongoingOperations.length,
                    operations: ongoingOperations.map(op => ({ 
                        id: op._id, 
                        status: op.executionStatus,
                        actualStartTime: op.actualStartTime,
                        actualEndTime: op.actualEndTime 
                    }))
                });
                
                if (ongoingOperations.length > 0) {
                    // Mark all ongoing operations as delayed
                    for (const operation of ongoingOperations) {
                        operation.executionStatus = ExecutionStatus.Delayed;
                        
                        // Add change log
                        if (!operation.changeLogs) {
                            operation.changeLogs = [];
                        }
                        operation.changeLogs.push({
                            changedAt: new Date(),
                            changedBy: 'System',
                            changeReason: `Operation delayed due to complementary task ${savedTask.taskId} (${(savedTask as any).category?.name || 'Unknown Category'}) suspending cargo operations`
                        });
                        
                        await operation.save();
                        delayedOperations++;
                    }
                    
                    request.log.info({
                        taskId: savedTask.taskId,
                        delayedOperations,
                        message: 'Ongoing operations marked as delayed due to blocking complementary task'
                    });
                }
            }
            
            return reply.code(201).send({
                success: true,
                data: savedTask,
                message: 'Complementary task created successfully',
                warning: delayedOperations > 0 ? `${delayedOperations} ongoing operation(s) have been marked as delayed due to this task suspending cargo operations` : undefined
            });
        } catch (error) {
            request.log.error(error);
            return reply.code(400).send({
                success: false,
                error: 'Failed to create complementary task',
                message: error instanceof Error ? error.message : 'Unknown error'
            });
        }
    }

    /**
     * PUT /complementary-tasks/:id
     * Update an existing complementary task
     */
    async updateComplementaryTask(request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) {
        try {
            const { id } = request.params;
            const updateData = request.body as any;
            
            if (!mongoose.Types.ObjectId.isValid(id)) {
                return reply.code(400).send({
                    success: false,
                    error: 'Invalid complementary task ID format'
                });
            }
            
            const task = await ComplementaryTask.findById(id);
            if (!task) {
                return reply.code(404).send({
                    success: false,
                    error: 'Complementary task not found'
                });
            }
            
            // Don't allow updating taskId once created
            if (updateData.taskId && updateData.taskId !== task.taskId) {
                return reply.code(400).send({
                    success: false,
                    error: 'Cannot modify task ID after creation'
                });
            }
            
            const updatedTask = await ComplementaryTask.findByIdAndUpdate(
                id,
                { $set: updateData },
                { new: true, runValidators: true }
            )
                .populate('vesselVisitExecutionId')
                .populate('categoryId');  // US 4.1.14 & 4.1.15: Populate category
            
            return reply.code(200).send({
                success: true,
                data: updatedTask,
                message: 'Complementary task updated successfully'
            });
        } catch (error) {
            request.log.error(error);
            return reply.code(400).send({
                success: false,
                error: 'Failed to update complementary task',
                message: error instanceof Error ? error.message : 'Unknown error'
            });
        }
    }

    /**
     * PUT /complementary-tasks/:id/complete
     * Mark task as completed
     */
    async completeComplementaryTask(request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) {
        try {
            const { id } = request.params;
            
            if (!mongoose.Types.ObjectId.isValid(id)) {
                return reply.code(400).send({
                    success: false,
                    error: 'Invalid complementary task ID format'
                });
            }
            
            const task = await ComplementaryTask.findById(id);
            if (!task) {
                return reply.code(404).send({
                    success: false,
                    error: 'Complementary task not found'
                });
            }
            
            const updatedTask = await ComplementaryTask.findByIdAndUpdate(
                id,
                { 
                    $set: { 
                        status: TaskStatus.Completed,
                        endTime: new Date()
                    } 
                },
                { new: true, runValidators: true }
            )
                .populate('vesselVisitExecutionId')
                .populate('categoryId');  // US 4.1.14 & 4.1.15: Populate category
            
            return reply.code(200).send({
                success: true,
                data: updatedTask,
                message: 'Complementary task completed successfully'
            });
        } catch (error) {
            request.log.error(error);
            return reply.code(400).send({
                success: false,
                error: 'Failed to complete complementary task'
            });
        }
    }

    /**
     * PUT /complementary-tasks/:id/cancel
     * Cancel a task
     */
    async cancelComplementaryTask(request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) {
        try {
            const { id } = request.params;
            
            if (!mongoose.Types.ObjectId.isValid(id)) {
                return reply.code(400).send({
                    success: false,
                    error: 'Invalid complementary task ID format'
                });
            }
            
            const task = await ComplementaryTask.findById(id);
            if (!task) {
                return reply.code(404).send({
                    success: false,
                    error: 'Complementary task not found'
                });
            }
            
            const updatedTask = await ComplementaryTask.findByIdAndUpdate(
                id,
                { 
                    $set: { 
                        status: TaskStatus.Cancelled,
                        endTime: new Date()
                    } 
                },
                { new: true, runValidators: true }
            )
                .populate('vesselVisitExecutionId')
                .populate('categoryId');  // US 4.1.14 & 4.1.15: Populate category
            
            return reply.code(200).send({
                success: true,
                data: updatedTask,
                message: 'Complementary task cancelled successfully'
            });
        } catch (error) {
            request.log.error(error);
            return reply.code(400).send({
                success: false,
                error: 'Failed to cancel complementary task'
            });
        }
    }

    /**
     * DELETE /complementary-tasks/soft/:id
     * Soft delete a complementary task
     */
    async softDeleteComplementaryTask(request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) {
        try {
            const { id } = request.params;
            
            if (!mongoose.Types.ObjectId.isValid(id)) {
                return reply.code(400).send({
                    success: false,
                    error: 'Invalid complementary task ID format'
                });
            }
            
            const task = await ComplementaryTask.findById(id);
            if (!task) {
                return reply.code(404).send({
                    success: false,
                    error: 'Complementary task not found'
                });
            }
            
            if (task.isDeleted) {
                return reply.code(400).send({
                    success: false,
                    error: 'Complementary task is already deleted'
                });
            }
            
            const updatedTask = await ComplementaryTask.findByIdAndUpdate(
                id,
                { 
                    $set: { 
                        isDeleted: true, 
                        deletedAt: new Date() 
                    } 
                },
                { new: true }
            );
            
            return reply.code(200).send({
                success: true,
                data: updatedTask,
                message: 'Complementary task soft deleted successfully'
            });
        } catch (error) {
            request.log.error(error);
            return reply.code(500).send({
                success: false,
                error: 'Failed to soft delete complementary task'
            });
        }
    }

    /**
     * DELETE /complementary-tasks/:id
     * Permanently delete a complementary task
     */
    async hardDeleteComplementaryTask(request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) {
        try {
            const { id } = request.params;
            
            if (!mongoose.Types.ObjectId.isValid(id)) {
                return reply.code(400).send({
                    success: false,
                    error: 'Invalid complementary task ID format'
                });
            }
            
            const task = await ComplementaryTask.findById(id);
            if (!task) {
                return reply.code(404).send({
                    success: false,
                    error: 'Complementary task not found'
                });
            }
            
            await ComplementaryTask.findByIdAndDelete(id);
            
            return reply.code(200).send({
                success: true,
                message: 'Complementary task permanently deleted'
            });
        } catch (error) {
            request.log.error(error);
            return reply.code(500).send({
                success: false,
                error: 'Failed to hard delete complementary task'
            });
        }
    }

    /**
     * PUT /complementary-tasks/:id/restore
     * Restore a soft-deleted complementary task
     */
    async restoreComplementaryTask(request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) {
        try {
            const { id } = request.params;
            
            if (!mongoose.Types.ObjectId.isValid(id)) {
                return reply.code(400).send({
                    success: false,
                    error: 'Invalid complementary task ID format'
                });
            }
            
            const task = await ComplementaryTask.findById(id);
            if (!task) {
                return reply.code(404).send({
                    success: false,
                    error: 'Complementary task not found'
                });
            }
            
            if (!task.isDeleted) {
                return reply.code(400).send({
                    success: false,
                    error: 'Complementary task is not deleted'
                });
            }
            
            const updatedTask = await ComplementaryTask.findByIdAndUpdate(
                id,
                { 
                    $set: { isDeleted: false },
                    $unset: { deletedAt: 1 }
                },
                { new: true }
            )
                .populate('vesselVisitExecutionId')
                .populate('categoryId');  // US 4.1.14 & 4.1.15: Populate category
            
            return reply.code(200).send({
                success: true,
                data: updatedTask,
                message: 'Complementary task restored successfully'
            });
        } catch (error) {
            request.log.error(error);
            return reply.code(500).send({
                success: false,
                error: 'Failed to restore complementary task'
            });
        }
    }
}
