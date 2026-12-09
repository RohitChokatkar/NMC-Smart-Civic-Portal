const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

let mongod = null;

const seedInitialData = async () => {
  try {
    const User = require("../models/user");
    const Department = require("../models/Department");
    const ComplaintCategory = require("../models/ComplaintCategory");

    const deptCount = await Department.countDocuments();
    if (deptCount === 0) {
      console.log("Seeding default departments and categories...");
      const departments = [
        { name: "Solid Waste Management", description: "Garbage collection, dumps, sanitation issues", contactEmail: "waste@nmc.gov.in" },
        { name: "Roads & Traffic", description: "Potholes, broken roads, street signals, traffic barriers", contactEmail: "roads@nmc.gov.in" },
        { name: "Water Supply", description: "Water leakages, contaminated water, supply interruptions", contactEmail: "water@nmc.gov.in" },
        { name: "Street Lighting", description: "Broken streetlights, dark zones, exposed electrical wires", contactEmail: "lighting@nmc.gov.in" },
        { name: "Health & Sanitation", description: "Public health hazards, pest control, open drains", contactEmail: "health@nmc.gov.in" }
      ];

      const deptMap = {};
      for (const dept of departments) {
        const created = await Department.create(dept);
        deptMap[dept.name] = created._id;
      }

      const categories = [
        { name: "Garbage Pile / Dump", defaultDepartment: deptMap["Solid Waste Management"] },
        { name: "Uncleaned Dustbin", defaultDepartment: deptMap["Solid Waste Management"] },
        { name: "Pothole on Main Road", defaultDepartment: deptMap["Roads & Traffic"] },
        { name: "Damaged Footpath", defaultDepartment: deptMap["Roads & Traffic"] },
        { name: "Water Pipeline Leakage", defaultDepartment: deptMap["Water Supply"] },
        { name: "No Water Supply", defaultDepartment: deptMap["Water Supply"] },
        { name: "Streetlight Not Working", defaultDepartment: deptMap["Street Lighting"] },
        { name: "Open Drain / Drainage Overflow", defaultDepartment: deptMap["Health & Sanitation"] }
      ];

      for (const cat of categories) {
        await ComplaintCategory.create(cat);
      }

      const defaultPassword = await bcrypt.hash("Password@123", 12);
      await User.create([
        {
          name: "Admin Officer",
          email: "admin@nmc.gov.in",
          phone: "9876543210",
          password: defaultPassword,
          role: "admin"
        },
        {
          name: "Municipal Staff",
          email: "staff@nmc.gov.in",
          phone: "9876543211",
          password: defaultPassword,
          role: "staff",
          department: deptMap["Solid Waste Management"]
        },
        {
          name: "Citizen User",
          email: "citizen@example.com",
          phone: "9876543212",
          password: defaultPassword,
          role: "citizen"
        }
      ]);

      console.log("Seeding complete! Default accounts ready:");
      console.log("  - Admin:   admin@nmc.gov.in   / Password@123");
      console.log("  - Staff:   staff@nmc.gov.in   / Password@123");
      console.log("  - Citizen: citizen@example.com / Password@123");
    }
  } catch (err) {
    console.error("Auto-seed error (non-fatal):", err.message);
  }
};

const connectDatabase = async () => {
  const uri = process.env.MONGODB_URI;
  const isProduction = process.env.NODE_ENV === "production";
  const isUriConfigured =
    uri &&
    (uri.startsWith("mongodb://") || uri.startsWith("mongodb+srv://")) &&
    !uri.includes("PASTE_YOUR_MONGODB_URI_HERE") &&
    !uri.includes("your_mongodb_atlas_connection_string");

  if (isUriConfigured) {
    try {
      console.log("Connecting to configured MongoDB...");
      await mongoose.connect(uri);
      console.log(`MongoDB connected: ${mongoose.connection.host}`);
      await seedInitialData();
      return;
    } catch (error) {
      if (isProduction) {
        throw new Error(`MongoDB connection failed in production: ${error.message}`);
      }
      console.warn(`Connection to configured MongoDB failed (${error.message}). Falling back to In-Memory MongoDB...`);
    }
  } else if (isProduction) {
    throw new Error("MONGODB_URI must be set to a valid MongoDB connection string in production.");
  }

  // Fallback to In-Memory MongoDB so development and testing works out-of-the-box
  try {
    const { MongoMemoryServer } = require("mongodb-memory-server");
    console.log("Starting In-Memory MongoDB server for instant local development...");
    mongod = await MongoMemoryServer.create();
    const memUri = mongod.getUri();
    await mongoose.connect(memUri);
    console.log(`In-Memory MongoDB connected: ${memUri}`);
    await seedInitialData();
  } catch (err) {
    console.error("Failed to start in-memory database:", err.message);
    throw err;
  }
};

process.on("SIGINT", async () => {
  if (mongod) await mongod.stop();
  process.exit(0);
});

module.exports = connectDatabase;