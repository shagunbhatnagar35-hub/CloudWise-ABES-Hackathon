// ABES CloudWise fictional rate card. Keep all hackathon parameters here.
const HOURS_PER_MONTH = 30 * 24;

const config = {
  targetUtilisation: 0.70,
  minimumInstances: 1,
  scaleUpDelayHours: 1,
  hoursPerMonth: HOURS_PER_MONTH,
  daysPerMonth: 30,
  rates: {
    iaas: {
      small: { label: "IaaS VM Small", hourly: 4, capacity: 100 },
      medium: { label: "IaaS VM Medium", hourly: 8, capacity: 200 },
      large: { label: "IaaS VM Large", hourly: 16, capacity: 400 }
    },
    reservedDiscount: 0.40,
    paas: { label: "PaaS app instance", hourly: 6, capacity: 150 },
    saasPerUser: 150,
    onPremiseOneTime: 240000,
    onPremiseMonths: 36,
    onPremiseMonthlyUpkeep: 3000,
    storagePerGbMonth: 2,
    dataOutPerGb: 5
  }
};

module.exports = config;
