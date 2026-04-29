import mongoose from 'mongoose';
const { Schema } = mongoose;

const bedAssignmentSchema = new Schema({
  patientId: { 
    type: Schema.Types.ObjectId, 
    ref: 'Patient', 
    required: true 
  },
  assignedAt: { 
    type: Date, 
    default: Date.now 
  },
  dischargedAt: Date,
  notes: String
});

const bedSchema = new Schema({
  bedNumber: { 
    type: String, 
    required: true, 
    unique: true 
  },
  status: { 
    type: String, 
    enum: ['available', 'occupied', 'requested'], 
    default: 'available' 
  },
  currentPatient: bedAssignmentSchema,
  previousPatients: [bedAssignmentSchema] // History of previous assignments
});

export default mongoose.model('Bed', bedSchema);
