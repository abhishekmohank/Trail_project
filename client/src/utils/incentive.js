export const calculateLiveIncentive = (items, slabs) => {
  const totalCars = items.reduce((sum, item) => sum + Number(item.quantity || 0), 0);

  const slab = [...(slabs || [])]
    .sort((a, b) => a.minCars - b.minCars)
    .find((s) => {
      if (totalCars < s.minCars) return false;
      if (s.maxCars == null) return true;
      return totalCars <= s.maxCars;
    });

  const incentivePerCar = slab ? slab.incentivePerCar : 0;
  const totalIncentive = totalCars * incentivePerCar;
  const slabUsed = slab ? (slab.maxCars == null ? `${slab.minCars}+` : `${slab.minCars}-${slab.maxCars}`) : "N/A";

  return { totalCars, slabUsed, incentivePerCar, totalIncentive };
};
