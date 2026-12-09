require("dotenv").config();
const bcrypt = require("bcryptjs");
const connectDatabase = require("./config/database");
const User = require("./models/user");
const Department = require("./models/Department");
const ComplaintCategory = require("./models/ComplaintCategory");

const seedDatabase = async () => {
  try {
    await connectDatabase();
    console.log("Connected to MongoDB for seeding...");

    // Seed Departments
    const departments = [
      { name: "Solid Waste Management", description: "Garbage collection, dumps, sanitation issues", contactEmail: "waste@nmc.gov.in" },
      { name: "Roads & Traffic", description: "Potholes, broken roads, street signals, traffic barriers", contactEmail: "roads@nmc.gov.in" },
      { name: "Water Supply", description: "Water leakages, contaminated water, supply interruptions", contactEmail: "water@nmc.gov.in" },
      { name: "Street Lighting", description: "Broken streetlights, dark zones, exposed electrical wires", contactEmail: "lighting@nmc.gov.in" },
      { name: "Health & Sanitation", description: "Public health hazards, pest control, open drains", contactEmail: "health@nmc.gov.in" }
    ];

    const deptMap = {};
    for (const dept of departments) {
      let existing = await Department.findOne({ name: dept.name });
      if (!existing) {
        existing = await Department.create(dept);
        console.log(`Created department: ${dept.name}`);
      }
      deptMap[dept.name] = existing._id;
    }

    // Seed Categories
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
      const existing = await ComplaintCategory.findOne({ name: cat.name });
      if (!existing) {
        await ComplaintCategory.create(cat);
        console.log(`Created category: ${cat.name}`);
      }
    }

    // Seed Users
    const defaultPassword = await bcrypt.hash("Password@123", 12);
    const users = [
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
    ];

    for (const u of users) {
      const existing = await User.findOne({ email: u.email });
      if (!existing) {
        await User.create(u);
        console.log(`Created test user: ${u.email} (${u.role})`);
      }
    }

    console.log("\nDatabase seeded successfully!");
    console.log("Default credentials for testing:");
    console.log("- Admin:   admin@nmc.gov.in   / Password@123");
    console.log("- Staff:   staff@nmc.gov.in   / Password@123");
    console.log("- Citizen: citizen@example.com / Password@123\n");

    process.exit(0);
  } catch (error) {
    console.error("Seeding failed:", error);
    process.exit(1);
  }
};

seedDatabase();
