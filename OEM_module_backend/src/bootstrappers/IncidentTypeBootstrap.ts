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
            isParent: false
        });
        const savedGeneralFailure = await generalFailure.save();
        createdIncidents['IT-001'] = savedGeneralFailure._id;
        console.log(`✅ Bootstrapped incident type with code: ${savedGeneralFailure.code}`);

        // Second: Electrical Issue (parent: General Failure)
        const electricalIssue = new IncidentType({
            code: 'IT-002',
            name: 'Electrical Issue',
            isParent: true,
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
            isParent: true,
            parentIncidentTypeId: createdIncidents['IT-002'],
            parentIncidentTypeCode: 'IT-002'
        });
        const savedShortCircuit = await shortCircuit.save();
        console.log(`✅ Bootstrapped incident type with code: ${savedShortCircuit.code}`);

    } catch (error) {
        console.error('❌ Error during Incident Type bootstrap:', error);
        throw error;
    }
};