require('dotenv').config();
const mongoose = require('mongoose');
const EVMetadata = require('../src/models/EVMetadata');
const evData = require('../src/data/ev_database_import.json');

const importData = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/evassist');
    console.log('MongoDB Connected for EV Data Import...');

    await EVMetadata.deleteMany();
    console.log('Cleared existing EV metadata...');

    await EVMetadata.insertMany(evData);
    console.log(`Successfully imported ${evData.length} EV models!`);

    process.exit();
  } catch (error) {
    console.error('Error importing EV data:', error);
    process.exit(1);
  }
};

importData();
