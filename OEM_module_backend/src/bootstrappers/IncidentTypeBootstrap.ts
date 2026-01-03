import mongoose from 'mongoose';
import { IncidentTypeSchema } from '../Schemas/IncidentTypeSchema';

// Create model
const IncidentType = mongoose.model('IncidentType', IncidentTypeSchema);

export const bootstrapIncidentTypes = async () => {
    try {
        const existingIncidentTypes = await IncidentType.find();
        if (existingIncidentTypes.length > 0) {
            console.log('⚠️ Incident types already exist. Skipping bootstrap.');
            return;
        }

        // Create incidents sequentially to capture IDs
        const createdIncidents: any = {};

        // First: General Failure (no parent)
        const generalFailure = new IncidentType({
            code: 'IT-001',
            name: 'General Failure',
            description: 'A general failure incident type',
            severity: 'Critical',
            isParent: true
        });
        const savedGeneralFailure = await generalFailure.save();
        createdIncidents['IT-001'] = savedGeneralFailure._id;
        console.log(`✅ Bootstrapped incident type with code: ${savedGeneralFailure.code}`);

        // Second: Electrical Issue (parent: General Failure)
        const electricalIssue = new IncidentType({
            code: 'IT-002',
            name: 'Electrical Issue',
            description: 'An electrical issue incident type',
            severity: 'Major',
            isParent: false,
            parentIncidentTypeId: createdIncidents['IT-001'],
            parentIncidentTypeCode: 'IT-001'
        });
        const savedElectricalIssue = await electricalIssue.save();
        createdIncidents['IT-002'] = savedElectricalIssue._id;
        console.log(`✅ Bootstrapped incident type with code: ${savedElectricalIssue.code}`);

        // Third: Short Circuit Issue (parent: Electrical Issue)
        const shortCircuit = new IncidentType({
            code: 'IT-003',
            name: 'Short Circuit Issue',
            description: 'A short circuit issue incident type',
            severity: 'Minor',
            isParent: true,
        });
        const savedShortCircuit = await shortCircuit.save();
        createdIncidents['IT-003'] = savedShortCircuit._id;
        console.log(`✅ Bootstrapped incident type with code: ${savedShortCircuit.code}`);

        // Fourth: Mechanical Failure (parent: General Failure)
        const mechanicalFailure = new IncidentType({
            code: 'IT-004',
            name: 'Mechanical Failure',
            description: 'A mechanical failure incident type',
            severity: 'Major',
            isParent: false,
            parentIncidentTypeId: createdIncidents['IT-003'],
            parentIncidentTypeCode: 'IT-003'
        });
        const savedMechanicalFailure = await mechanicalFailure.save();
        createdIncidents['IT-004'] = savedMechanicalFailure._id;
        console.log(`✅ Bootstrapped incident type with code: ${savedMechanicalFailure.code}`);
    } catch (error) {
        console.error('❌ Error during Incident Type bootstrap:', error);
        throw error;
    }
};