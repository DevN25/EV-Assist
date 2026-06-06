const ChargingService = require('./src/services/ChargingService');
const { rankStations } = require('./src/algorithms/ChargingRecommendationAlgorithm');

// Mock OCM payload based strictly on official documentation
const mockOCMPayload = [
  {
    ID: 1001,
    UUID: "uuid-1001",
    AddressInfo: {
      Latitude: 12.9716,
      Longitude: 77.5946
    },
    Connections: [
      { PowerKW: 22 },
      { PowerKW: 50 }
    ],
    StatusType: {
      IsOperational: true,
      Title: "Operational"
    }
  },
  {
    ID: 1002,
    UUID: "uuid-1002",
    AddressInfo: {
      Latitude: 12.9720,
      Longitude: 77.5950
    },
    Connections: [
      { PowerKW: 150 }
    ],
    StatusType: {
      IsOperational: false,
      Title: "Offline"
    }
  },
  {
    ID: 1003,
    // Missing UUID to test null safety
    AddressInfo: {
      Latitude: 12.9730,
      Longitude: 77.5960
    },
    // Empty connections to test null safety
    Connections: [],
    // Missing StatusType to test null safety
  },
  {
    ID: 1004,
    AddressInfo: {
      Latitude: 12.9740,
      Longitude: 77.5970
    },
    // Null PowerKW to test null safety
    Connections: [
      { PowerKW: null }
    ],
    StatusType: {
      IsOperational: true,
      Title: "Currently In Use"
    }
  }
];

async function runValidation() {
  console.log("--- STARTING SCHEMA REPAIR VALIDATION ---");
  
  try {
    // 1. Test Normalizer
    console.log("1. Testing ChargingService.normalizeCharger...");
    const normalizedStations = mockOCMPayload.map(ChargingService.normalizeCharger);
    console.log(`Normalized ${normalizedStations.length} stations.`);
    
    // Verify properties
    normalizedStations.forEach((s, idx) => {
      console.log(`\nStation [${idx}] normalized output:`);
      console.log(`  id: ${s.id}`);
      console.log(`  uuid: ${s.uuid}`);
      console.log(`  status: ${s.status}`);
      console.log(`  max_power_kw: ${s.max_power_kw}`);
      console.log(`  connectors length: ${s.connectors.length}`);
      
      if (idx === 2 && s.max_power_kw !== 0) throw new Error("Station 1003 max power should be 0");
      if (idx === 3 && s.max_power_kw !== 0) throw new Error("Station 1004 max power should be 0");
    });
    
    console.log("\n2. Testing ChargingRecommendationAlgorithm.rankStations...");
    const ranked = rankStations(normalizedStations, true);
    
    console.log(`Ranked ${ranked.length} valid stations.`);
    ranked.forEach(r => {
      console.log(`  ID: ${r.id}, Score: ${r.heuristic_score}, Max Power: ${r.max_power_kw}, Status: ${r.status}`);
    });
    
    // Validate ranking
    if (ranked[0].id !== 1001) {
      throw new Error("Station 1001 should be ranked highest (Operational, 50kW)");
    }
    
    console.log("\n--- VALIDATION SUCCESSFUL ---");
    console.log("No TypeErrors or runtime exceptions encountered.");
    
  } catch (err) {
    console.error("\n[!] VALIDATION FAILED:");
    console.error(err);
  }
}

runValidation();
