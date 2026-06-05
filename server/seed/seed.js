const dotenv = require("dotenv");
const connectDB = require("../config/db");
const User = require("../models/User");
const Slab = require("../models/Slab");

dotenv.config({ path: require("path").resolve(__dirname, "../.env") });

const seed = async () => {
  try {
    await connectDB();

    const adminEmail = "admin@dealership.com";
    const adminEmployeeId = "ADMIN001";

    const existingAdmin = await User.findOne({ email: adminEmail });

    if (!existingAdmin) {
      await User.create({
        name: "System Admin",
        email: adminEmail,
        employeeId: adminEmployeeId,
        password: "Admin@123",
        role: "admin",
      });
    }

    const slabs = [
      { minCars: 1, maxCars: 3, incentivePerCar: 1000 },
      { minCars: 4, maxCars: 7, incentivePerCar: 2000 },
      { minCars: 8, maxCars: null, incentivePerCar: 3500 },
    ];

    for (const slab of slabs) {
      const exists = await Slab.findOne({ minCars: slab.minCars, maxCars: slab.maxCars });
      if (!exists) {
        await Slab.create(slab);
      }
    }

    // eslint-disable-next-line no-console
    console.log("Seed completed successfully");
    process.exit(0);
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error("Seed failed", error.message);
    process.exit(1);
  }
};

seed();
