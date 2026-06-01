const normalizeScore = (value, min, max) => {
  if (value <= min) return 100;
  if (value >= max) return 0;
  return 100 - (((value - min) / (max - min)) * 100);
};

const calculateWeightedAverage = (items, weights) => {
  let sum = 0;
  let weightSum = 0;
  
  items.forEach((item, index) => {
    sum += item * weights[index];
    weightSum += weights[index];
  });
  
  return weightSum === 0 ? 0 : sum / weightSum;
};

module.exports = {
  normalizeScore,
  calculateWeightedAverage
};
