/**
 * Migration Script: Convert Old Enum-Based Categories to New Dynamic Categories
 * 
 * This script migrates existing ComplementaryTask records that use the old
 * enum-based category system to the new ComplementaryTaskCategory reference system.
 * 
 * Run this ONCE after deploying the new integration between US 4.1.14 and US 4.1.15.
 * 
 * Prerequisites:
 * 1. Create the new categories in the database first
 * 2. Ensure OEM backend is running
 * 3. Backup your database before running
 * 
 * Usage:
 *   node migrate-categories.js
 */

const mongoose = require('mongoose');
require('dotenv').config();

// Old enum values (from previous implementation)
const OLD_ENUM_VALUES = {
  Maintenance: 'Maintenance',
  Inspection: 'Inspection',
  Safety: 'Safety',
  Refueling: 'Refueling',
  Cleaning: 'Cleaning',
  Repair: 'Repair',
  Regulatory: 'Regulatory',
  Other: 'Other'
};

// Mapping of old enum values to new category codes
// Adjust these codes based on your actual categories
const CATEGORY_MAPPING = {
  'Maintenance': 'CTC010',
  'Inspection': 'CTC002',
  'Safety': 'CTC001',
  'Refueling': 'CTC030',
  'Cleaning': 'CTC020',
  'Repair': 'CTC011',
  'Regulatory': 'CTC003',
  'Other': 'CTC999'
};

// Example categories to create if they don't exist
const DEFAULT_CATEGORIES = [
  {
    code: 'CTC001',
    name: 'Security Check',
    description: 'Onboard security inspection',
    defaultDurationMinutes: 60,
    expectedImpact: 'typically 1h delay'
  },
  {
    code: 'CTC002',
    name: 'Inspection',
    description: 'General inspection activities',
    defaultDurationMinutes: 90,
    expectedImpact: 'minimal impact if planned'
  },
  {
    code: 'CTC003',
    name: 'Regulatory Compliance',
    description: 'Regulatory and customs activities',
    defaultDurationMinutes: 120,
    expectedImpact: 'may delay departure by 2h'
  },
  {
    code: 'CTC010',
    name: 'Maintenance',
    description: 'General maintenance activities',
    defaultDurationMinutes: 180,
    expectedImpact: 'suspends operations for 3h'
  },
  {
    code: 'CTC011',
    name: 'Repair',
    description: 'Repair and fix activities',
    defaultDurationMinutes: 240,
    expectedImpact: 'major impact - suspends operations'
  },
  {
    code: 'CTC020',
    name: 'Cleaning',
    description: 'Cleaning and housekeeping',
    defaultDurationMinutes: 45,
    expectedImpact: 'minimal impact'
  },
  {
    code: 'CTC030',
    name: 'Refueling',
    description: 'Vessel refueling operations',
    defaultDurationMinutes: 90,
    expectedImpact: 'runs in parallel'
  },
  {
    code: 'CTC999',
    name: 'Other',
    description: 'Other non-classified activities',
    defaultDurationMinutes: 60,
    expectedImpact: 'varies'
  }
];

// Schemas (simplified versions for migration)
const ComplementaryTaskCategorySchema = new mongoose.Schema({
  code: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  description: String,
  defaultDurationMinutes: Number,
  expectedImpact: String,
  isDeleted: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
  updatedAt: Date,
  deletedAt: Date
});

const ComplementaryTaskCategory = mongoose.model('ComplementaryTaskCategory', ComplementaryTaskCategorySchema);

// Note: We use a raw query to access old tasks that still have the 'category' field
// instead of 'categoryId'

async function connectToDatabase() {
  try {
    const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/portmanagement';
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected to MongoDB');
  } catch (error) {
    console.error('❌ Database connection error:', error);
    process.exit(1);
  }
}

async function createDefaultCategories() {
  console.log('\n📋 Creating default categories...');
  
  for (const catData of DEFAULT_CATEGORIES) {
    try {
      const existing = await ComplementaryTaskCategory.findOne({ code: catData.code });
      if (!existing) {
        await ComplementaryTaskCategory.create(catData);
        console.log(`✅ Created category: ${catData.code} - ${catData.name}`);
      } else {
        console.log(`⏭️  Category already exists: ${catData.code}`);
      }
    } catch (error) {
      console.error(`❌ Error creating category ${catData.code}:`, error.message);
    }
  }
}

async function migrateOldTasks() {
  console.log('\n🔄 Migrating old tasks...');
  
  // Find tasks with old 'category' field (string enum)
  const collection = mongoose.connection.collection('complementarytasks');
  const oldTasks = await collection.find({ 
    category: { $exists: true, $type: 'string' }
  }).toArray();
  
  console.log(`📊 Found ${oldTasks.length} tasks to migrate`);
  
  if (oldTasks.length === 0) {
    console.log('✅ No tasks to migrate!');
    return;
  }
  
  let successCount = 0;
  let errorCount = 0;
  
  for (const task of oldTasks) {
    try {
      const oldCategory = task.category;
      const categoryCode = CATEGORY_MAPPING[oldCategory];
      
      if (!categoryCode) {
        console.warn(`⚠️  No mapping for category: ${oldCategory} (Task ID: ${task.taskId || task._id})`);
        errorCount++;
        continue;
      }
      
      // Find the new category
      const newCategory = await ComplementaryTaskCategory.findOne({ 
        code: categoryCode,
        isDeleted: false
      });
      
      if (!newCategory) {
        console.warn(`⚠️  Category not found: ${categoryCode} (Task ID: ${task.taskId || task._id})`);
        errorCount++;
        continue;
      }
      
      // Update task: add categoryId and remove old category field
      await collection.updateOne(
        { _id: task._id },
        { 
          $set: { 
            categoryId: newCategory._id,
            updatedAt: new Date()
          },
          $unset: { category: '' }
        }
      );
      
      console.log(`✅ Migrated task ${task.taskId || task._id}: ${oldCategory} → ${categoryCode}`);
      successCount++;
      
    } catch (error) {
      console.error(`❌ Error migrating task ${task.taskId || task._id}:`, error.message);
      errorCount++;
    }
  }
  
  console.log(`\n📊 Migration Summary:`);
  console.log(`   ✅ Successfully migrated: ${successCount}`);
  console.log(`   ❌ Errors: ${errorCount}`);
}

async function verifyMigration() {
  console.log('\n🔍 Verifying migration...');
  
  const collection = mongoose.connection.collection('complementarytasks');
  
  const oldFormatCount = await collection.countDocuments({ 
    category: { $exists: true, $type: 'string' }
  });
  
  const newFormatCount = await collection.countDocuments({ 
    categoryId: { $exists: true }
  });
  
  const totalCount = await collection.countDocuments();
  
  console.log(`📊 Verification Results:`);
  console.log(`   Total tasks: ${totalCount}`);
  console.log(`   Old format (enum): ${oldFormatCount}`);
  console.log(`   New format (categoryId): ${newFormatCount}`);
  
  if (oldFormatCount === 0 && newFormatCount > 0) {
    console.log(`✅ Migration successful! All tasks use new format.`);
  } else if (oldFormatCount > 0) {
    console.warn(`⚠️  Warning: ${oldFormatCount} tasks still use old format.`);
  }
}

async function main() {
  console.log('🚀 Starting migration: Old Enum Categories → New Dynamic Categories');
  console.log('=' .repeat(70));
  
  try {
    await connectToDatabase();
    await createDefaultCategories();
    await migrateOldTasks();
    await verifyMigration();
    
    console.log('\n✅ Migration completed successfully!');
    console.log('\n💡 Next Steps:');
    console.log('   1. Verify data in the database');
    console.log('   2. Test the application');
    console.log('   3. Remove this migration script (or keep for reference)');
    
  } catch (error) {
    console.error('\n❌ Migration failed:', error);
    process.exit(1);
  } finally {
    await mongoose.connection.close();
    console.log('\n👋 Database connection closed');
  }
}

// Run migration
if (require.main === module) {
  main();
}

module.exports = { main, CATEGORY_MAPPING, DEFAULT_CATEGORIES };
