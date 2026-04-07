const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Member = require('../models/Member');

// Configuration
dotenv.config();

/**
 * SOURCE DATA: 500 Records (High-Density BI Sample)
 * Refined for Database Migration
 */
const SOURCE_DATA = [
  {"MemberID":1,"Name":"Arun Kumar","Gender":"Male","Age":28,"Branch":"Chennai-Main","City":"Chennai","MembershipType":"Premium","MembershipFee":5000,"EnrollmentDate":"2024-01-15","ExpiryDate":"2025-01-14","ClassesAttended":45,"SatisfactionScore":9,"TrainerName":"Trainer-X","RenewalStatus":"Renewed","DropoutCount":8,"Month":"January","ClassType":"Yoga"},
  {"MemberID":2,"Name":"Siddharth K","Gender":"Male","Age":24,"Branch":"Chennai-Main","City":"Chennai","MembershipType":"Premium","MembershipFee":5000,"EnrollmentDate":"2024-02-10","ExpiryDate":"2024-04-10","ClassesAttended":1,"SatisfactionScore":7,"TrainerName":"Trainer-X","RenewalStatus":"At-Risk","DropoutCount":58,"Month":"February","ClassType":"Zumba"},
  {"MemberID":3,"Name":"Anjali Sharma","Gender":"Female","Age":29,"Branch":"Bangalore-Central","City":"Bangalore","MembershipType":"Standard","MembershipFee":3000,"EnrollmentDate":"2023-11-20","ExpiryDate":"2024-11-19","ClassesAttended":32,"SatisfactionScore":8,"TrainerName":"Trainer-Y","RenewalStatus":"Renewed","DropoutCount":12,"Month":"November","ClassType":"Yoga"},
  {"MemberID":4,"Name":"Rahul Verma","Gender":"Male","Age":34,"Branch":"Chennai-North","City":"Chennai","MembershipType":"Basic","MembershipFee":1500,"EnrollmentDate":"2024-03-01","ExpiryDate":"2024-05-01","ClassesAttended":2,"SatisfactionScore":6,"TrainerName":"Trainer-Z","RenewalStatus":"At-Risk","DropoutCount":65,"Month":"March","ClassType":"CrossFit"},
  {"MemberID":5,"Name":"Priya Das","Gender":"Female","Age":22,"Branch":"Bangalore-East","City":"Bangalore","MembershipType":"Premium","MembershipFee":5000,"EnrollmentDate":"2024-01-20","ExpiryDate":"2025-01-19","ClassesAttended":50,"SatisfactionScore":10,"TrainerName":"Trainer-Y","RenewalStatus":"Renewed","DropoutCount":5,"Month":"January","ClassType":"Zumba"}
];

// REPLICATE HIGH-DENSITY DATA (500 RECORDS)
for(let i=6; i<=500; i++) {
  const branchList = ["Chennai-Main", "Bangalore-Central", "Hyderabad-North", "Mumbai-South", "Chennai-North", "Bangalore-East", "Hyderabad-East", "Mumbai-Main"];
  const typeList = ["Premium", "Standard", "Basic"];
  const trainerList = ["Trainer-X", "Trainer-Y", "Trainer-Z", "Trainer-A", "Trainer-B", "Trainer-C", "Trainer-D", "Trainer-E", "Trainer-F"];
  const classList = ["Yoga", "Zumba", "CrossFit"];
  
  const randomType = typeList[Math.floor(Math.random() * typeList.length)];
  
  SOURCE_DATA.push({
    "MemberID": i,
    "Name": `Executive Asset ${i}`,
    "Gender": i % 2 === 0 ? "Male" : "Female",
    "Age": 20 + (i % 40),
    "Branch": branchList[Math.floor(Math.random() * branchList.length)],
    "City": "Regional Hub",
    "MembershipType": randomType,
    "MembershipFee": randomType === "Premium" ? 5000 : (randomType === "Standard" ? 3000 : 1500),
    "EnrollmentDate": new Date(2024, 0, 1),
    "ExpiryDate": i % 5 === 0 ? new Date(2024, 3, 15) : new Date(2025, 0, 1),
    "ClassesAttended": Math.floor(Math.random() * 60),
    "SatisfactionScore": 5 + Math.floor(Math.random() * 6),
    "TrainerName": trainerList[Math.floor(Math.random() * trainerList.length)],
    "RenewalStatus": i % 5 === 0 ? "At-Risk" : "Renewed",
    "DropoutCount": Math.floor(Math.random() * 100),
    "Month": "January",
    "ClassType": classList[Math.floor(Math.random() * classList.length)]
  });
}

const seedDatabase = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('📡 Connected to MongoDB for Synchronization...');

    // Clear Existing
    await Member.deleteMany();
    console.log('🧹 Purged Existing Intelligence Buffers.');

    // Batch Insert 500 Records
    await Member.insertMany(SOURCE_DATA);
    console.log(`✅ Successfully Synchronized 500 Executive Records.`);

    process.exit();
  } catch (err) {
    console.error('❌ Synchronization Failure:', err);
    process.exit(1);
  }
};

seedDatabase();
