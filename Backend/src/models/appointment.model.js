import mongoose from 'mongoose';
import { Schema } from 'mongoose';
const appointmentSchema = Schema({
  patientId: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient', required: true },
  doctorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor', required: true },
  scheduledTime: { type: Date, required: true },
  status: { type: String, enum: ['scheduled', 'completed', 'cancelled'], default: 'scheduled' },
  notes: { type: String },
  diagnosis: { type: String },
  prescription: {
    medicines: [
      {
        name: String,
        dosage: String,
        frequency: String,
        duration: String
      }
    ],
    instructions: String
  }
});

export default mongoose.model('Appointment', appointmentSchema);