const config = require("../config/cloudRates");

function number(value, fallback = 0) {
  const n = Number(value);
  return Number.isFinite(n) && n >= 0 ? n : fallback;
}

function normalizeWorkload(input = {}) {
  const users = Math.max(1, Math.round(number(input.users, 100)));
  const storageGB = number(input.storageGB, 50);
  const dataOutGB = number(input.dataOutGB, 20);
  const osControl = Boolean(input.osControl);
  const campusData = Boolean(input.campusData);
  let traffic = Array.isArray(input.traffic)
    ? input.traffic.slice(0, 24).map(v => number(v, 0))
    : [];
  while (traffic.length < 24) traffic.push(0);
  if (traffic.every(v => v === 0)) {
    const templates = {
      "college ERP": [20,18,15,12,10,12,25,60,90,120,140,130,110,100,120,150,170,130,90,60,40,30,25,20],
      "food delivery": [15,10,8,5,5,10,25,40,55,50,45,60,80,90,100,110,130,180,220,250,210,140,70,30],
      "e-commerce": [10,8,6,5,8,15,30,45,60,80,100,120,110,100,120,150,180,220,260,240,180,100,50,20]
    };
    traffic = templates[input.template] || templates["college ERP"];
  }
  return { users, storageGB, dataOutGB, osControl, campusData, traffic, template: input.template || "custom" };
}

function ceilInstances(rps, capacity) {
  return Math.max(config.minimumInstances, Math.ceil(rps / (capacity * config.targetUtilisation)));
}

function chooseIaasSize(peak) {
  const options = Object.entries(config.rates.iaas);
  return options.find(([, item]) => peak <= item.capacity * config.targetUtilisation)?.[0] || "large";
}

function fixedPeakInstancesForSize(peak, vm) {
  return Math.max(
    config.minimumInstances,
    Math.ceil(peak / (vm.capacity * config.targetUtilisation))
  );
}

function estimate(input = {}) {
  const w = normalizeWorkload(input);
  const peak = Math.max(...w.traffic);
  const size = chooseIaasSize(peak);
  const vm = config.rates.iaas[size];
  const iaasInstances = w.traffic.map(rps => ceilInstances(rps, vm.capacity));
  const paasInstances = w.traffic.map(rps => ceilInstances(rps, config.rates.paas.capacity));

  const iaasCompute = iaasInstances.reduce((a, n) => a + n * vm.hourly, 0) * 30;
  const reservedCompute = fixedPeakInstancesForSize(peak, vm) * vm.hourly * config.hoursPerMonth * (1 - config.rates.reservedDiscount);
  const paasCompute = paasInstances.reduce((a, n) => a + n * config.rates.paas.hourly, 0) * 30;
  const storage = w.storageGB * config.rates.storagePerGbMonth;
  const transfer = w.dataOutGB * config.rates.dataOutPerGb;
  const saas = w.users * config.rates.saasPerUser + storage + transfer;
  const onPremise = config.rates.onPremiseOneTime / config.rates.onPremiseMonths + config.rates.onPremiseMonthlyUpkeep + storage + transfer;

  const costs = [
    { name: "On-demand IaaS", compute: iaasCompute, storage, transfer, total: iaasCompute + storage + transfer },
    { name: "Reserved IaaS", compute: reservedCompute, storage, transfer, total: reservedCompute + storage + transfer },
    { name: "PaaS", compute: paasCompute, storage, transfer, total: paasCompute + storage + transfer },
    { name: "SaaS", compute: saas - storage - transfer, storage, transfer, total: saas },
    { name: "On-premise", compute: config.rates.onPremiseOneTime / config.rates.onPremiseMonths + config.rates.onPremiseMonthlyUpkeep, storage, transfer, total: onPremise }
  ];

  const serviceModel = w.osControl ? "IaaS" : (w.users >= 500 ? "SaaS" : "PaaS");
  const deploymentModel = w.campusData ? "Private Cloud" : (w.users >= 500 ? "Public Cloud" : "Public Cloud");
  const reasons = [];
  reasons.push(w.osControl ? "OS-level control is required, so IaaS provides virtual-machine control." : "OS-level control is not required, so a managed platform reduces infrastructure work.");
  reasons.push(w.campusData ? "Data must stay on campus, so a private-cloud deployment is recommended." : "No campus-only data restriction was selected, so public cloud is suitable.");
  if (w.users >= 500) reasons.push("The workload has a large user base; a managed or subscription model can simplify operations.");

  const fixedPeakInstances = Math.max(...iaasInstances);
  const fixedMonthlyCompute = fixedPeakInstances * vm.hourly * 24 * 30;
  const elasticMonthlyCompute = iaasCompute;
  const wastePercent = fixedMonthlyCompute === 0 ? 0 : Math.max(0, ((fixedMonthlyCompute - elasticMonthlyCompute) / fixedMonthlyCompute) * 100);

  // A one-hour scale-up delay means new capacity requested in hour h is usable in h+1.
  // Evaluate traffic against capacity available from the previous hour; retain the minimum.
  let available = config.minimumInstances;
  const scaling = w.traffic.map((rps, hour) => {
    const needed = ceilInstances(rps, vm.capacity);
    const servedCapacity = available * vm.capacity * config.targetUtilisation;
    const breach = rps > servedCapacity;
    const row = { hour, requestsPerSecond: rps, neededInstances: needed, availableInstances: available, breach };
    available = Math.max(config.minimumInstances, needed);
    return row;
  });
  const fixedProvisioning = w.traffic.map((rps, hour) => ({
    hour, requestsPerSecond: rps, neededInstances: fixedPeakInstances, availableInstances: fixedPeakInstances, breach: false
  }));
  const breaches = scaling.filter(x => x.breach).map(x => x.hour);

  return {
    workload: w,
    recommendation: { serviceModel, deploymentModel, reasons },
    selectedIaasSize: size,
    costs,
    simulator: {
      scaling, fixedProvisioning, fixedPeakInstances, wastePercent,
      monthlyFixedCompute: fixedMonthlyCompute,
      monthlyElasticCompute: elasticMonthlyCompute,
      moneySaved: Math.max(0, fixedMonthlyCompute - elasticMonthlyCompute),
      slaBreachHours: breaches
    },
    assumptions: {
      targetUtilisation: config.targetUtilisation,
      minimumInstances: config.minimumInstances,
      scaleUpDelayHours: config.scaleUpDelayHours,
      hoursPerMonth: config.hoursPerMonth
    }
  };
}

module.exports = { estimate, normalizeWorkload };
