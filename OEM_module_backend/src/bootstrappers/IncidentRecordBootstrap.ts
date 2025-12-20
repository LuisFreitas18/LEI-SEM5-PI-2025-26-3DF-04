import mongoose from 'mongoose';
import { IncidentRecordSchema } from '../Schemas/IncidentRecordSchema';
import { IncidentTypeSchema } from '../Schemas/IncidentTypeSchema';

// Create model
const IncidentRecord = mongoose.model('IncidentRecord', IncidentRecordSchema);
const IncidentType = mongoose.model('IncidentType', IncidentTypeSchema);

export const bootstrapIncidentRecords = async () => {
    try {
        // Check if incident types exist first
        const existingIncidentTypes = await IncidentType.find();
        if (existingIncidentTypes.length === 0) {
            throw new Error('Incident types must be bootstrapped before bootstrapping incident records.');
        }

        const existingRecords = await IncidentRecord.find();
        if (existingRecords.length > 0) {
            console.log('⚠️ Incident records already exist. Skipping bootstrap.');
            return;
        }

        // Sample data for bootstrap
        const sampleIncidentRecords = [
            {
               incidentStatus: 'ACTIVE',
               severityLevel: 'MAJOR',
               description: 'Engine failure on vessel VV-001',
               startTime: new Date('2025-12-15T10:00:00Z'),
               responsibleSystemUser: 'system-bootstrap',
               incidentType: existingIncidentTypes[0]._id
            },
            {
                incidentStatus: 'RESOLVED',
                severityLevel: 'MINOR',
                description: 'Minor electrical issue on vessel VV-002',
                startTime: new Date('2025-12-14T09:00:00Z'),
                endTime: new Date('2025-12-14T12:00:00Z'),
                durationMinutes: 180,
                responsibleSystemUser: 'system-bootstrap',
                incidentType: existingIncidentTypes[1]._id
            },
            {
                incidentStatus: 'ACTIVE',
                severityLevel: 'CRITICAL',
                description: 'Short circuit detected on vessel VV-003',
                startTime: new Date('2025-12-16T14:30:00Z'),
                responsibleSystemUser: 'system-bootstrap',
                incidentType: existingIncidentTypes[2]._id
            }
        ];

        for (const recordData of sampleIncidentRecords) {
            const incidentRecord = new IncidentRecord(recordData);
            const savedRecord = await incidentRecord.save();
            console.log(`✅ Bootstrapped incident record with description: ${savedRecord.description}`);
        }
    } catch (error) {
        console.error('❌ Error during Incident Record bootstrap:', error);
        throw error;
    }
};