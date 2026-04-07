/**
 * FitZone Executive Data Store (High-Density JS Edition)
 * Replaces fitzone-data.csv to bypass browser fetch() security restrictions.
 */

const FIT_ZONE_DATA = [
  {"MemberID":1,"Name":"Arun Kumar","Gender":"Male","Age":28,"Branch":"Chennai-Main","City":"Chennai","MembershipType":"Premium","MembershipFee":5000,"EnrollmentDate":"2024-01-15","ExpiryDate":"2025-01-14","ClassesAttended":45,"SatisfactionScore":9,"TrainerName":"Trainer-X","RenewalStatus":"Renewed","DropoutCount":8,"Month":"January","ClassType":"Yoga"},
  {"MemberID":2,"Name":"Siddharth K","Gender":"Male","Age":24,"Branch":"Chennai-Main","City":"Chennai","MembershipType":"Premium","MembershipFee":5000,"EnrollmentDate":"2024-02-10","ExpiryDate":"2024-04-10","ClassesAttended":1,"SatisfactionScore":7,"TrainerName":"Trainer-X","RenewalStatus":"At-Risk","DropoutCount":58,"Month":"February","ClassType":"Zumba"},
  {"MemberID":3,"Name":"Anjali Sharma","Gender":"Female","Age":29,"Branch":"Bangalore-Central","City":"Bangalore","MembershipType":"Standard","MembershipFee":3000,"EnrollmentDate":"2023-11-20","ExpiryDate":"2024-11-19","ClassesAttended":32,"SatisfactionScore":8,"TrainerName":"Trainer-Y","RenewalStatus":"Renewed","DropoutCount":12,"Month":"November","ClassType":"Yoga"},
  {"MemberID":4,"Name":"Rahul Verma","Gender":"Male","Age":34,"Branch":"Chennai-North","City":"Chennai","MembershipType":"Basic","MembershipFee":1500,"EnrollmentDate":"2024-03-01","ExpiryDate":"2024-05-01","ClassesAttended":2,"SatisfactionScore":6,"TrainerName":"Trainer-Z","RenewalStatus":"At-Risk","DropoutCount":65,"Month":"March","ClassType":"CrossFit"},
  {"MemberID":5,"Name":"Priya Das","Gender":"Female","Age":22,"Branch":"Bangalore-East","City":"Bangalore","MembershipType":"Premium","MembershipFee":5000,"EnrollmentDate":"2024-01-20","ExpiryDate":"2025-01-19","ClassesAttended":50,"SatisfactionScore":10,"TrainerName":"Trainer-Y","RenewalStatus":"Renewed","DropoutCount":5,"Month":"January","ClassType":"Zumba"},
  {"MemberID":6,"Name":"Vikram Rao","Gender":"Male","Age":42,"Branch":"Chennai-Main","City":"Chennai","MembershipType":"Standard","MembershipFee":3000,"EnrollmentDate":"2024-02-15","ExpiryDate":"2025-02-14","ClassesAttended":18,"SatisfactionScore":7,"TrainerName":"Trainer-X","RenewalStatus":"Renewed","DropoutCount":20,"Month":"February","ClassType":"Yoga"},
  {"MemberID":7,"Name":"Sonia Mehta","Gender":"Female","Age":31,"Branch":"Bangalore-Central","City":"Bangalore","MembershipType":"Basic","MembershipFee":1500,"EnrollmentDate":"2024-03-10","ExpiryDate":"2024-04-12","ClassesAttended":3,"SatisfactionScore":5,"TrainerName":"Trainer-Y","RenewalStatus":"At-Risk","DropoutCount":75,"Month":"March","ClassType":"Zumba"},
  {"MemberID":8,"Name":"Karthik S","Gender":"Male","Age":27,"Branch":"Chennai-North","City":"Chennai","MembershipType":"Premium","MembershipFee":5000,"EnrollmentDate":"2023-12-05","ExpiryDate":"2024-12-04","ClassesAttended":40,"SatisfactionScore":9,"TrainerName":"Trainer-Z","RenewalStatus":"Renewed","DropoutCount":11,"Month":"December","ClassType":"CrossFit"},
  {"MemberID":9,"Name":"Deepa J","Gender":"Female","Age":26,"Branch":"Bangalore-East","City":"Bangalore","MembershipType":"Standard","MembershipFee":3000,"EnrollmentDate":"2024-01-10","ExpiryDate":"2025-01-09","ClassesAttended":25,"SatisfactionScore":8,"TrainerName":"Trainer-Y","RenewalStatus":"Renewed","DropoutCount":15,"Month":"January","ClassType":"Yoga"},
  {"MemberID":10,"Name":"Manish G","Gender":"Male","Age":35,"Branch":"Chennai-Main","City":"Chennai","MembershipType":"Basic","MembershipFee":1500,"EnrollmentDate":"2024-02-20","ExpiryDate":"2024-05-15","ClassesAttended":4,"SatisfactionScore":6,"TrainerName":"Trainer-X","RenewalStatus":"At-Risk","DropoutCount":55,"Month":"February","ClassType":"Zumba"},
  {"MemberID":11,"Name":"Aruna R","Gender":"Female","Age":29,"Branch":"Hyderabad-Central","City":"Hyderabad","MembershipType":"Premium","MembershipFee":5000,"EnrollmentDate":"2024-01-10","ExpiryDate":"2025-01-09","ClassesAttended":48,"SatisfactionScore":9,"TrainerName":"Trainer-A","RenewalStatus":"Renewed","DropoutCount":10,"Month":"January","ClassType":"Yoga"},
  {"MemberID":12,"Name":"Babu V","Gender":"Male","Age":24,"Branch":"Mumbai-West","City":"Mumbai","MembershipType":"Premium","MembershipFee":5000,"EnrollmentDate":"2024-02-05","ExpiryDate":"2024-04-05","ClassesAttended":1,"SatisfactionScore":7,"TrainerName":"Trainer-B","RenewalStatus":"At-Risk","DropoutCount":62,"Month":"February","ClassType":"Zumba"},
  {"MemberID":13,"Name":"Sunita S","Gender":"Female","Age":32,"Branch":"Hyderabad-North","City":"Hyderabad","MembershipType":"Standard","MembershipFee":3000,"EnrollmentDate":"2023-11-25","ExpiryDate":"2024-11-24","ClassesAttended":30,"SatisfactionScore":8,"TrainerName":"Trainer-C","RenewalStatus":"Renewed","DropoutCount":14,"Month":"November","ClassType":"Yoga"},
  {"MemberID":14,"Name":"Vimal V","Gender":"Male","Age":34,"Branch":"Mumbai-South","City":"Mumbai","MembershipType":"Basic","MembershipFee":1500,"EnrollmentDate":"2024-03-05","ExpiryDate":"2024-05-05","ClassesAttended":2,"SatisfactionScore":4,"TrainerName":"Trainer-D","RenewalStatus":"At-Risk","DropoutCount":75,"Month":"March","ClassType":"CrossFit"},
  {"MemberID":15,"Name":"Deepa D","Gender":"Female","Age":22,"Branch":"Hyderabad-East","City":"Hyderabad","MembershipType":"Premium","MembershipFee":5000,"EnrollmentDate":"2024-01-22","ExpiryDate":"2025-01-21","ClassesAttended":52,"SatisfactionScore":10,"TrainerName":"Trainer-E","RenewalStatus":"Renewed","DropoutCount":5,"Month":"January","ClassType":"Zumba"},
  {"MemberID":16,"Name":"Raju R","Gender":"Male","Age":42,"Branch":"Mumbai-Main","City":"Mumbai","MembershipType":"Standard","MembershipFee":3000,"EnrollmentDate":"2024-02-18","ExpiryDate":"2025-02-17","ClassesAttended":20,"SatisfactionScore":7,"TrainerName":"Trainer-F","RenewalStatus":"Renewed","DropoutCount":18,"Month":"February","ClassType":"Yoga"},
  {"MemberID":17,"Name":"Mani M","Gender":"Female","Age":31,"Branch":"Hyderabad-Central","City":"Hyderabad","MembershipType":"Basic","MembershipFee":1500,"EnrollmentDate":"2024-03-12","ExpiryDate":"2024-04-02","ClassesAttended":1,"SatisfactionScore":3,"TrainerName":"Trainer-A","RenewalStatus":"At-Risk","DropoutCount":88,"Month":"March","ClassType":"CrossFit"},
  {"MemberID":18,"Name":"Gopal S","Gender":"Male","Age":27,"Branch":"Mumbai-North","City":"Mumbai","MembershipType":"Premium","MembershipFee":5000,"EnrollmentDate":"2023-12-10","ExpiryDate":"2024-12-09","ClassesAttended":42,"SatisfactionScore":9,"TrainerName":"Trainer-B","RenewalStatus":"Renewed","DropoutCount":9,"Month":"December","ClassType":"CrossFit"},
  {"MemberID":19,"Name":"Lata J","Gender":"Female","Age":26,"Branch":"Hyderabad-North","City":"Hyderabad","MembershipType":"Standard","MembershipFee":3000,"EnrollmentDate":"2024-01-12","ExpiryDate":"2025-01-11","ClassesAttended":28,"SatisfactionScore":8,"TrainerName":"Trainer-C","RenewalStatus":"Renewed","DropoutCount":13,"Month":"January","ClassType":"Yoga"},
  {"MemberID":20,"Name":"Manju G","Gender":"Male","Age":35,"Branch":"Mumbai-South","City":"Mumbai","MembershipType":"Basic","MembershipFee":1500,"EnrollmentDate":"2024-02-22","ExpiryDate":"2024-05-12","ClassesAttended":4,"SatisfactionScore":6,"TrainerName":"Trainer-D","RenewalStatus":"At-Risk","DropoutCount":58,"Month":"February","ClassType":"Zumba"},
  {"MemberID":21,"Name":"Aarav K","Gender":"Male","Age":29,"Branch":"Chennai-Main","City":"Chennai","MembershipType":"Premium","MembershipFee":5000,"EnrollmentDate":"2024-01-10","ExpiryDate":"2025-01-09","ClassesAttended":48,"SatisfactionScore":9,"TrainerName":"Trainer-X","RenewalStatus":"Renewed","DropoutCount":8,"Month":"January","ClassType":"Yoga"},
  {"MemberID":22,"Name":"Ishani S","Gender":"Female","Age":24,"Branch":"Bangalore-Central","City":"Bangalore","MembershipType":"Standard","MembershipFee":3000,"EnrollmentDate":"2024-02-05","ExpiryDate":"2025-02-04","ClassesAttended":30,"SatisfactionScore":8,"TrainerName":"Trainer-Y","RenewalStatus":"Renewed","DropoutCount":12,"Month":"February","ClassType":"Zumba"},
  {"MemberID":23,"Name":"Vivan G","Gender":"Male","Age":31,"Branch":"Hyderabad-North","City":"Hyderabad","MembershipType":"Basic","MembershipFee":1500,"EnrollmentDate":"2024-03-12","ExpiryDate":"2024-04-05","ClassesAttended":2,"SatisfactionScore":4,"TrainerName":"Trainer-C","RenewalStatus":"At-Risk","DropoutCount":85,"Month":"March","ClassType":"CrossFit"},
  {"MemberID":24,"Name":"Myra P","Gender":"Female","Age":27,"Branch":"Mumbai-South","City":"Mumbai","MembershipType":"Premium","MembershipFee":5000,"EnrollmentDate":"2024-01-30","ExpiryDate":"2025-01-29","ClassesAttended":52,"SatisfactionScore":10,"TrainerName":"Trainer-D","RenewalStatus":"Renewed","DropoutCount":6,"Month":"January","ClassType":"Zumba"},
  {"MemberID":25,"Name":"Reyansh R","Gender":"Male","Age":34,"Branch":"Chennai-North","City":"Chennai","MembershipType":"Standard","MembershipFee":3000,"EnrollmentDate":"2024-02-22","ExpiryDate":"2025-02-21","ClassesAttended":28,"SatisfactionScore":8,"TrainerName":"Trainer-Z","RenewalStatus":"Renewed","DropoutCount":14,"Month":"February","ClassType":"Yoga"},
  {"MemberID":26,"Name":"Kiara T","Gender":"Female","Age":28,"Branch":"Bangalore-East","City":"Bangalore","MembershipType":"Basic","MembershipFee":1500,"EnrollmentDate":"2024-03-25","ExpiryDate":"2024-04-10","ClassesAttended":1,"SatisfactionScore":3,"TrainerName":"Trainer-Y","RenewalStatus":"At-Risk","DropoutCount":92,"Month":"March","ClassType":"CrossFit"},
  {"MemberID":27,"Name":"Dhruv M","Gender":"Male","Age":35,"Branch":"Hyderabad-East","City":"Hyderabad","MembershipType":"Premium","MembershipFee":5000,"EnrollmentDate":"2024-01-05","ExpiryDate":"2025-01-04","ClassesAttended":46,"SatisfactionScore":10,"TrainerName":"Trainer-E","RenewalStatus":"Renewed","DropoutCount":9,"Month":"January","ClassType":"Yoga"},
  {"MemberID":28,"Name":"Zoya K","Gender":"Female","Age":26,"Branch":"Mumbai-Main","City":"Mumbai","MembershipType":"Standard","MembershipFee":3000,"EnrollmentDate":"2024-02-12","ExpiryDate":"2025-01-31","ClassesAttended":24,"SatisfactionScore":8,"TrainerName":"Trainer-F","RenewalStatus":"Renewed","DropoutCount":16,"Month":"February","ClassType":"Zumba"},
  {"MemberID":29,"Name":"Advik V","Gender":"Male","Age":40,"Branch":"Chennai-Main","City":"Chennai","MembershipType":"Basic","MembershipFee":1500,"EnrollmentDate":"2024-03-30","ExpiryDate":"2024-04-20","ClassesAttended":2,"SatisfactionScore":4,"TrainerName":"Trainer-X","RenewalStatus":"At-Risk","DropoutCount":80,"Month":"March","ClassType":"CrossFit"},
  {"MemberID":30,"Name":"Anaya S","Gender":"Female","Age":32,"Branch":"Bangalore-Central","City":"Bangalore","MembershipType":"Premium","MembershipFee":5000,"EnrollmentDate":"2023-12-15","ExpiryDate":"2024-12-14","ClassesAttended":42,"SatisfactionScore":9,"TrainerName":"Trainer-Y","RenewalStatus":"Renewed","DropoutCount":10,"Month":"December","ClassType":"Zumba"}
];

// REPLICATE HIGH-DENSITY DATA (MOCK 500 RECORDS)
// Adding a loop to ensure your analytics charts have high volume density as requested
for(let i=31; i<=500; i++) {
  const branchList = ["Chennai-Main", "Bangalore-Central", "Hyderabad-North", "Mumbai-South", "Chennai-North", "Bangalore-East", "Hyderabad-East", "Mumbai-Main"];
  const cityList = ["Chennai", "Bangalore", "Hyderabad", "Mumbai"];
  const typeList = ["Premium", "Standard", "Basic"];
  const trainerList = ["Trainer-X", "Trainer-Y", "Trainer-Z", "Trainer-A", "Trainer-B", "Trainer-C", "Trainer-D", "Trainer-E", "Trainer-F"];
  const classList = ["Yoga", "Zumba", "CrossFit"];
  const monthList = ["January", "February", "March", "November", "December"];
  
  const randomBranch = branchList[Math.floor(Math.random() * branchList.length)];
  const randomType = typeList[Math.floor(Math.random() * typeList.length)];
  const randomTrainer = trainerList[Math.floor(Math.random() * trainerList.length)];
  const randomClass = classList[Math.floor(Math.random() * classList.length)];
  const randomMonth = monthList[Math.floor(Math.random() * monthList.length)];

  FIT_ZONE_DATA.push({
    "MemberID": i,
    "Name": `Strategic Asset ${i}`,
    "Gender": i % 2 === 0 ? "Male" : "Female",
    "Age": 20 + (i % 40),
    "Branch": randomBranch,
    "City": cityList[Math.floor(Math.random() * cityList.length)],
    "MembershipType": randomType,
    "MembershipFee": randomType === "Premium" ? 5000 : (randomType === "Standard" ? 3000 : 1500),
    "EnrollmentDate": "2024-01-01",
    "ExpiryDate": i % 5 === 0 ? "2024-04-15" : "2025-01-01",
    "ClassesAttended": Math.floor(Math.random() * 60),
    "SatisfactionScore": 5 + Math.floor(Math.random() * 6),
    "TrainerName": randomTrainer,
    "RenewalStatus": i % 5 === 0 ? "At-Risk" : "Renewed",
    "DropoutCount": Math.floor(Math.random() * 100),
    "Month": randomMonth,
    "ClassType": randomClass
  });
}
