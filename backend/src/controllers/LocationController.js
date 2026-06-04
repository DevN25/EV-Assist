const LocationOrchestrator = require('../orchestrators/LocationOrchestrator');

exports.searchLocations = async (req, res) => {
  try {
    const { q } = req.query;
    if (!q) {
      return res.status(400).json({ success: false, message: 'Query parameter "q" is required' });
    }
    const results = await LocationOrchestrator.searchLocations(q);
    res.json({ success: true, data: results });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to search locations' });
  }
};
