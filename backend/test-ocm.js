require('dotenv').config();
const OpenChargeMapClient = require('./src/integrations/openChargeMap/index');

async function test() {
  try {
    // Polygon around Bengaluru
    const polygon = [
      "12.9716,77.5946",
      "12.9816,77.5946",
      "12.9816,77.6046",
      "12.9716,77.6046"
    ];
    console.log("Fetching stations...");
    const data = await OpenChargeMapClient.getStationsNearPolygon(polygon);
    console.log(`Success! Found ${data.length} stations.`);
    if (data.length > 0) {
      console.log(JSON.stringify(data[0], null, 2));
    }
  } catch (error) {
    console.error("Error:", error.message || error);
  }
}

test();
