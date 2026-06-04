const fs = require('fs');
const path = require('path');

const factualData = [
  // Tata
  ['Tata', 'Nexon EV', 'Empowered', 'SUV', 40.5, 465, 140, 50, 7.2],
  ['Tata', 'Nexon EV', 'Fearless', 'SUV', 40.5, 465, 140, 50, 7.2],
  ['Tata', 'Punch EV', 'Empowered', 'SUV', 35, 421, 130, 50, 7.2],
  ['Tata', 'Tiago EV', 'XT', 'Hatchback', 24, 315, 105, 25, 3.3],
  ['Tata', 'Harrier EV', 'Fearless', 'SUV', 60, 500, 160, 80, 11],
  ['Tata', 'Curvv EV', 'Accomplished', 'SUV', 55, 585, 145, 60, 7.2],
  
  // Mahindra
  ['Mahindra', 'XUV400', 'EL Pro', 'SUV', 39.4, 456, 135, 50, 7.2],
  ['Mahindra', 'XUV400', 'EC Pro', 'SUV', 34.5, 375, 135, 50, 3.3],
  ['Mahindra', 'BE 6', 'Base', 'SUV', 59, 450, 140, 175, 11],
  ['Mahindra', 'BE 6', 'Long Range', 'SUV', 79, 550, 145, 175, 11],
  ['Mahindra', 'XEV 9e', 'Base', 'SUV', 59, 430, 145, 175, 11],
  ['Mahindra', 'XEV 9e', 'Long Range', 'SUV', 79, 530, 150, 175, 11],
  ['Mahindra', 'XUV 3XO EV', 'Standard', 'SUV', 34.5, 350, 130, 50, 7.2],

  // MG
  ['MG', 'ZS EV', 'Exclusive', 'SUV', 50.3, 461, 148, 50, 7.4],
  ['MG', 'ZS EV', 'Excite', 'SUV', 50.3, 461, 148, 50, 7.4],
  ['MG', 'Comet EV', 'Plush', 'Microcar', 17.3, 230, 95, 0, 3.3],
  ['MG', 'MG4', 'Essence', 'Hatchback', 64, 435, 150, 135, 11],

  // Hyundai
  ['Hyundai', 'IONIQ 5', 'SE Standard Range', 'SUV', 58, 354, 167, 233, 11],
  ['Hyundai', 'IONIQ 5', 'Limited', 'SUV', 77.4, 418, 185, 233, 11],
  ['Hyundai', 'IONIQ 6', 'SEL', 'Sedan', 77.4, 581, 140, 233, 11],
  ['Hyundai', 'Kona Electric', 'SE', 'SUV', 48.6, 317, 145, 100, 11],
  
  // Kia
  ['Kia', 'EV6', 'GT-Line', 'SUV', 77.4, 506, 165, 233, 11],
  ['Kia', 'EV6', 'Wind', 'SUV', 77.4, 506, 165, 233, 11],
  ['Kia', 'EV9', 'Land AWD', 'SUV', 99.8, 451, 210, 210, 11],
  ['Kia', 'Niro EV', 'Wind', 'SUV', 64.8, 407, 155, 85, 11],

  // BYD
  ['BYD', 'Atto 3', 'Premium', 'SUV', 60.48, 420, 160, 80, 11],
  ['BYD', 'Seal', 'Performance', 'Sedan', 82.56, 580, 175, 150, 11],
  ['BYD', 'Dolphin', 'Design', 'Hatchback', 60.4, 427, 159, 88, 11],
  ['BYD', 'Sealion', 'Premium', 'SUV', 80.6, 610, 170, 150, 11],

  // Tesla
  ['Tesla', 'Model 3', 'Long Range AWD', 'Sedan', 75, 629, 140, 250, 11],
  ['Tesla', 'Model 3', 'Standard Range RWD', 'Sedan', 57.5, 513, 132, 170, 11],
  ['Tesla', 'Model Y', 'Performance', 'SUV', 75, 514, 173, 250, 11],
  ['Tesla', 'Model S', 'Plaid', 'Sedan', 95, 600, 187, 250, 16.5],
  ['Tesla', 'Model X', 'Dual Motor', 'SUV', 95, 576, 208, 250, 16.5],

  // BMW
  ['BMW', 'i4', 'eDrive40', 'Sedan', 80.7, 590, 160, 205, 11],
  ['BMW', 'i4', 'M50', 'Sedan', 80.7, 510, 180, 205, 11],
  ['BMW', 'iX', 'xDrive50', 'SUV', 105.2, 630, 200, 195, 11],
  ['BMW', 'i7', 'xDrive60', 'Sedan', 101.7, 625, 190, 195, 11],

  // Mercedes-Benz
  ['Mercedes-Benz', 'EQS', '450+', 'Sedan', 107.8, 770, 150, 200, 11],
  ['Mercedes-Benz', 'EQE', '350+', 'Sedan', 90.6, 645, 160, 170, 11],
  ['Mercedes-Benz', 'EQB', '300 4MATIC', 'SUV', 66.5, 419, 170, 100, 11],

  // Audi
  ['Audi', 'Q4 e-tron', '40', 'SUV', 77, 520, 170, 135, 11],
  ['Audi', 'Q4 e-tron', '50 quattro', 'SUV', 77, 488, 180, 135, 11],
  ['Audi', 'e-tron GT', 'RS', 'Sedan', 83.7, 472, 200, 270, 11],

  // Volkswagen
  ['Volkswagen', 'ID.3', 'Pro Performance', 'Hatchback', 58, 426, 150, 120, 11],
  ['Volkswagen', 'ID.4', 'Pro', 'SUV', 77, 522, 160, 135, 11],
  ['Volkswagen', 'ID.Buzz', 'Pro', 'Van', 77, 423, 190, 170, 11],

  // Volvo
  ['Volvo', 'XC40 Recharge', 'Ultimate', 'SUV', 78, 418, 180, 150, 11],
  ['Volvo', 'EX30', 'Single Motor Extended Range', 'SUV', 64, 480, 160, 153, 11],
  ['Volvo', 'EX90', 'Twin Motor', 'SUV', 107, 600, 200, 250, 11],

  // Polestar
  ['Polestar', 'Polestar 2', 'Long Range Single Motor', 'Sedan', 78, 540, 170, 150, 11],
  ['Polestar', 'Polestar 2', 'Long Range Dual Motor', 'Sedan', 78, 480, 190, 150, 11],
  ['Polestar', 'Polestar 3', 'Long Range Dual Motor', 'SUV', 107, 610, 190, 250, 11],

  // Ford
  ['Ford', 'Mustang Mach-E', 'Premium RWD', 'SUV', 91, 600, 165, 150, 11],
  ['Ford', 'Mustang Mach-E', 'GT', 'SUV', 91, 490, 190, 150, 11],
  ['Ford', 'F-150 Lightning', 'Lariat Extended Range', 'Pickup', 131, 515, 245, 155, 19.2],

  // Rivian
  ['Rivian', 'R1T', 'Adventure Large Pack', 'Pickup', 135, 527, 260, 220, 11.5],
  ['Rivian', 'R1S', 'Adventure Large Pack', 'SUV', 135, 516, 265, 220, 11.5],

  // Chevrolet
  ['Chevrolet', 'Bolt EV', 'Premier', 'Hatchback', 65, 416, 155, 55, 11.5],
  ['Chevrolet', 'Silverado EV', 'RST First Edition', 'Pickup', 200, 640, 280, 350, 19.2],

  // Lucid
  ['Lucid', 'Air', 'Pure', 'Sedan', 88, 660, 140, 250, 19.2],
  ['Lucid', 'Air', 'Grand Touring', 'Sedan', 112, 830, 150, 300, 19.2],

  // Porsche
  ['Porsche', 'Taycan', '4S', 'Sedan', 93.4, 464, 210, 270, 11],
  ['Porsche', 'Taycan', 'Turbo S', 'Sedan', 93.4, 412, 230, 270, 11],
  ['Porsche', 'Macan EV', 'Turbo', 'SUV', 95, 590, 190, 270, 11],

  // Nissan
  ['Nissan', 'Ariya', 'Evolve+', 'SUV', 87, 500, 180, 130, 7.4],
  ['Nissan', 'LEAF', 'e+', 'Hatchback', 62, 385, 160, 100, 6.6],

  // Toyota
  ['Toyota', 'bZ4X', 'Limited AWD', 'SUV', 71.4, 411, 170, 150, 6.6],

  // Honda
  ['Honda', 'e:Ny1', 'Advance', 'SUV', 68.8, 412, 165, 78, 11],
  
  // Fiat
  ['Fiat', '500e', 'La Prima', 'Hatchback', 42, 320, 130, 85, 11],
  
  // Renault
  ['Renault', 'Megane E-Tech', 'Iconic', 'Hatchback', 60, 450, 150, 130, 22],
  
  // Peugeot
  ['Peugeot', 'e-208', 'GT', 'Hatchback', 50, 362, 140, 100, 11]
];

let csvContent = 'Brand,Model,Variant,Segment,Battery Capacity (kWh),Range (km),Efficiency (Wh/km),Fast Charging Power (kW),AC Charging (kW)\n';
factualData.forEach(row => {
  csvContent += `"${row[0]}","${row[1]}","${row[2]}","${row[3]}",${row[4]},${row[5]},${row[6]},${row[7]},${row[8]}\n`;
});

fs.writeFileSync(path.join(__dirname, '../src/data/actual_ev_dataset_2025.csv'), csvContent);
console.log('Factual dataset generated at actual_ev_dataset_2025.csv');
