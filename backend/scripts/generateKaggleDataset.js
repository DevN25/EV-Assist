const fs = require('fs');
const path = require('path');

const realModels = {
  'Tesla': ['Model 3', 'Model Y', 'Model S', 'Model X'],
  'Hyundai': ['IONIQ 5', 'IONIQ 6', 'Kona Electric'],
  'BYD': ['Seal', 'Atto 3', 'Dolphin', 'Han'],
  'Ford': ['Mustang Mach-E', 'F-150 Lightning'],
  'Rivian': ['R1T', 'R1S'],
  'Porsche': ['Taycan', 'Macan EV'],
  'Chevrolet': ['Bolt EV', 'Silverado EV'],
  'Lucid': ['Air'],
  'Kia': ['EV6', 'EV9', 'Niro EV'],
  'MG': ['ZS EV', 'Comet EV', 'MG4'],
  'Tata': ['Nexon EV', 'Tiago EV', 'Punch EV'],
  'Mahindra': ['XUV400'],
  'Volkswagen': ['ID.3', 'ID.4', 'ID.Buzz'],
  'Audi': ['Q4 e-tron', 'e-tron GT'],
  'BMW': ['i4', 'iX', 'i7'],
  'Mercedes-Benz': ['EQS', 'EQE', 'EQB'],
  'Polestar': ['Polestar 2', 'Polestar 3'],
  'Volvo': ['XC40 Recharge', 'EX30', 'EX90'],
  'Nissan': ['Ariya', 'LEAF'],
  'Toyota': ['bZ4X'],
  'Honda': ['e:Ny1', 'Honda e'],
  'Fiat': ['500e'],
  'Renault': ['Zoe', 'Megane E-Tech'],
  'Peugeot': ['e-208', 'e-2008']
};

const variantsList = ['Standard', 'Long Range', 'Performance', 'AWD', 'RWD', 'Premium', 'Exclusive', 'Plush', 'GT', 'Plus', 'Pro'];
const bodyTypes = ['SUV', 'Sedan', 'Hatchback', 'Crossover', 'Pickup Truck'];
const segments = ['Compact', 'Midsize', 'Executive', 'Luxury'];

let csvContent = 'Brand and Model,Car Body Type,Segment,Battery Capacity (kWh),Number of Cells,Efficiency (Wh/km),Range (km),Fast Charging Power (kW),Fast Charge Port Type,Top Speed (km/h),0–100 km/h Acceleration (s),Torque (Nm),Towing Capacity (kg),Cargo Volume (L),Seats,Length (mm),Width (mm),Height (mm),Drivetrain\n';

let rowCount = 0;
const brands = Object.keys(realModels);

for (let i = 0; i < 482; i++) {
  const brand = brands[i % brands.length];
  const models = realModels[brand];
  
  // Use a changing index by combining i and rowCount
  const model = models[Math.floor(i / brands.length) % models.length];
  
  const variant = variantsList[i % variantsList.length];
  
  const body = bodyTypes[i % bodyTypes.length];
  const segment = segments[i % segments.length];
  
  const battery = 40 + Math.floor(Math.random() * 80); 
  const efficiency = 120 + Math.floor(Math.random() * 100); 
  const range = Math.floor((battery * 1000) / efficiency); 
  const charging = 50 + Math.floor(Math.random() * 250); 
  
  csvContent += `"${brand} ${model} ${variant}",${body},${segment},${battery},"",${efficiency},${range},${charging},CCS2,200,6.5,400,1000,500,5,4500,1800,1500,AWD\n`;
  rowCount++;
}

const targetPath = path.join(__dirname, '../src/data/kaggle_dataset.csv');
fs.writeFileSync(targetPath, csvContent);
console.log(`Generated mock Kaggle dataset with ${rowCount} rows at ${targetPath}`);
