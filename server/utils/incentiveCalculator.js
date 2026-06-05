const formatSlabLabel = (slab) => {
  if (!slab) return "N/A";
  if (slab.maxCars == null) return `${slab.minCars}+`;
  return `${slab.minCars}-${slab.maxCars}`;
};

const resolveSlab = (totalCars, slabs) => {
  const ordered = [...slabs].sort((a, b) => a.minCars - b.minCars);

  return (
    ordered.find((slab) => {
      if (totalCars < slab.minCars) return false;
      if (slab.maxCars == null) return true;
      return totalCars <= slab.maxCars;
    }) || null
  );
};

const calculateIncentive = ({ totalCars, slabs }) => {
  const slab = resolveSlab(totalCars, slabs);
  const incentivePerCar = slab ? slab.incentivePerCar : 0;
  const totalIncentive = totalCars * incentivePerCar;

  return {
    slab,
    slabUsed: formatSlabLabel(slab),
    incentivePerCar,
    totalIncentive,
  };
};

module.exports = {
  calculateIncentive,
  resolveSlab,
  formatSlabLabel,
};
