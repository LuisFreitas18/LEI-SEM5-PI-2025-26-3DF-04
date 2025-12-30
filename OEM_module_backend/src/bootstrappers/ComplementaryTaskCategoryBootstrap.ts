import { ComplementaryTaskCategoryModel } from '../Models/ComplementaryTaskCategoryModel';

export const bootstrapComplementaryTaskCategories = async () => {
    try {
        const existingCategories = await ComplementaryTaskCategoryModel.find();
        if (existingCategories.length > 0) {
            console.log('⚠️  Complementary task categories already exist. Skipping bootstrap.');
            return;
        }

        // Define example categories as per US 4.1.14
        const categories = [
            // Safety and Security
            {
                code: 'CTC001',
                name: 'Onboard Security Check',
                description: 'Comprehensive security inspection of vessel and cargo',
                defaultDurationMinutes: 60,
                expectedImpact: 'Typically 1h delay in cargo operations'
            },
            {
                code: 'CTC002',
                name: 'Customs Inspection',
                description: 'Official customs verification and documentation review',
                defaultDurationMinutes: 90,
                expectedImpact: 'May delay operations by 1-2 hours'
            },
            {
                code: 'CTC003',
                name: 'Safety Equipment Verification',
                description: 'Inspection of fire safety, life-saving equipment, and emergency procedures',
                defaultDurationMinutes: 45,
                expectedImpact: 'Minor delay, typically 45 minutes'
            },
            
            // Maintenance
            {
                code: 'CTC004',
                name: 'Hull Repair',
                description: 'Structural repairs to vessel hull',
                defaultDurationMinutes: 240,
                expectedImpact: 'Major impact - typically 4-8 hours delay'
            },
            {
                code: 'CTC005',
                name: 'Equipment Calibration',
                description: 'Calibration and testing of cargo handling equipment',
                defaultDurationMinutes: 120,
                expectedImpact: 'Moderate delay of 2 hours'
            },
            {
                code: 'CTC006',
                name: 'Engine Maintenance',
                description: 'Routine or emergency engine servicing',
                defaultDurationMinutes: 180,
                expectedImpact: 'Typically 3-4 hours delay'
            },
            
            // Cleaning and Housekeeping
            {
                code: 'CTC007',
                name: 'Deck Cleaning',
                description: 'Thorough cleaning of deck areas before/after cargo operations',
                defaultDurationMinutes: 30,
                expectedImpact: 'Minimal delay, around 30 minutes'
            },
            {
                code: 'CTC008',
                name: 'Waste Removal',
                description: 'Collection and disposal of vessel waste according to regulations',
                defaultDurationMinutes: 45,
                expectedImpact: 'Typically 45 minutes'
            },
            {
                code: 'CTC009',
                name: 'Hold Cleaning',
                description: 'Deep cleaning of cargo holds between operations',
                defaultDurationMinutes: 120,
                expectedImpact: 'Moderate delay of 2 hours'
            },
            
            // Additional Categories
            {
                code: 'CTC010',
                name: 'Bunker Fuel Supply',
                description: 'Refueling operations',
                defaultDurationMinutes: 90,
                expectedImpact: 'Typically 1.5 hours'
            },
            {
                code: 'CTC011',
                name: 'Medical Emergency Response',
                description: 'Medical attention for crew or passengers',
                defaultDurationMinutes: 60,
                expectedImpact: 'Variable delay, average 1 hour'
            },
            {
                code: 'CTC012',
                name: 'Port State Control Inspection',
                description: 'Official inspection by port authorities',
                defaultDurationMinutes: 120,
                expectedImpact: 'Significant delay of 2-3 hours'
            }
        ];

        // Create categories
        for (const categoryData of categories) {
            const category = new ComplementaryTaskCategoryModel(categoryData);
            await category.save();
            console.log(`✅ Bootstrapped complementary task category: ${category.code} - ${category.name}`);
        }

        console.log(`✅ Successfully bootstrapped ${categories.length} complementary task categories`);
    } catch (error) {
        console.error('❌ Error during Complementary Task Category bootstrap:', error);
        throw error;
    }
};
