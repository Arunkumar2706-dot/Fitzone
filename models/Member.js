const mongoose = require('mongoose');

const MemberSchema = new mongoose.Schema({
  MemberID: { type: Number, required: true, unique: true },
  Name: { type: String, required: true },
  Gender: { type: String, enum: ['Male', 'Female', 'Non-Binary', 'Other'], default: 'Other' },
  Age: { type: Number, required: true },
  Branch: { type: String, required: true },
  City: { type: String, required: true },
  MembershipType: { type: String, enum: ['Premium', 'Standard', 'Basic'], required: true },
  MembershipFee: { type: Number, required: true },
  EnrollmentDate: { type: Date, required: true },
  ExpiryDate: { type: Date, required: true },
  ClassesAttended: { type: Number, default: 0 },
  SatisfactionScore: { type: Number, min: 1, max: 10, default: 8 },
  TrainerName: { type: String, required: true },
  RenewalStatus: { type: String, enum: ['Renewed', 'At-Risk', 'Churned'], default: 'At-Risk' },
  DropoutCount: { type: Number, default: 0 },
  Month: { type: String, required: true },
  ClassType: { type: String, enum: ['Yoga', 'Zumba', 'CrossFit', 'Functional'], required: true },
  CreatedAt: { type: Date, default: Date.now },
  UpdatedAt: { type: Date, default: Date.now }
});

// Middleware to update the UpdatedAt timestamp
MemberSchema.pre('save', function(next) {
  this.UpdatedAt = Date.now();
  next();
});

module.exports = mongoose.model('Member', MemberSchema);
