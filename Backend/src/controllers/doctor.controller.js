import Doctor from '../models/doctor.model.js';
import Appointment from '../models/appointment.model.js';
import Patient from '../models/patient.model.js';


export const getDoctorProfile = async (req, res, next) => {
    try {
        const doctorId = req.user._id; // Assuming the user is authenticated and their ID is available
        const doctor = await Doctor.findById(doctorId)
            .select('-password') // Exclude password from the response
            .lean();

        if (!doctor) {
            const error = new Error("Doctor not found");
            error.statusCode = 404;
            return next(error);
        }

        res.status(200).json({
            success: true,
            doctor
        });
    } catch (err) {
        next(err);
    }
}

export const updateDoctorProfile = async (req, res, next) => {
    try {
        const doctorId = req.user._id; // Assuming the user is authenticated and their ID is available
        const updatedDoctor = await Doctor.findByIdAndUpdate(doctorId, req.body, { new: true });
        if (!updatedDoctor) {
            const error = new Error("Doctor not found");
            error.statusCode = 404;
            return next(error);
        }
        res.status(200).json({
            success: true,
            doctor: updatedDoctor
        });
    } catch (err) {
        next(err);
    }
}




export const getDoctorAppointments = async (req, res, next) => {
  try {
    const doctorId = req.user._id; // Assumes doctor is authenticated
    const appointments = await Appointment.find({ doctorId })
      .populate('patientId', 'firstName lastName email age gender')
      .sort({ scheduledTime: -1 });

    res.status(200).json({
      success: true,
      appointments
    });
  } catch (err) {
    next(err);
  }
};

export const getPendingAppointments = async (req, res, next) => {
  try {
    const doctorId = req.user._id;
    const appointments = await Appointment.find({ doctorId, status: 'scheduled' })
      .populate('patientId', 'firstName lastName email age gender')
      .sort({ scheduledTime: 1 });

    res.status(200).json({
      success: true,
      appointments
    });
  } catch (err) {
    next(err);
  }
};


export const addPrescription = async (req, res, next) => {
  try {
    const { appointmentId } = req.params;
    const { medicines, instructions } = req.body;
    const doctorId = req.user._id;

    // Find appointment and ensure doctor owns it
    const appointment = await Appointment.findById(appointmentId);
    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }
    if (!appointment.doctorId.equals(doctorId)) {
      return res.status(403).json({ message: 'Unauthorized' });
    }
    if (appointment.status !== 'scheduled') {
      return res.status(400).json({ message: 'Cannot prescribe for completed/cancelled appointment' });
    }

    // Update prescription and mark as completed
    appointment.prescription = { medicines, instructions };
    appointment.status = 'completed';
    await appointment.save();

    res.status(200).json({
      success: true,
      message: 'Prescription added and appointment completed',
      appointment
    });
  } catch (err) {
    next(err);
  }
};

export const getAppointmentById = async (req, res, next) => {
  try {
    const { appointmentId } = req.params;
    const doctorId = req.user._id;

    const appointment = await Appointment.findById(appointmentId)
      .populate('patientId', 'firstName lastName email age gender');

    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }
    if (!appointment.doctorId.equals(doctorId)) {
      return res.status(403).json({ message: 'Unauthorized' });
    }

    res.status(200).json({
      success: true,
      appointment
    });
  } catch (err) {
    next(err);
  }
};



export const getAllPatients = async (req, res, next) => {
  try {
    const patients = await Patient.find({})
      .select('firstName lastName email phone age gender avatar')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      patients
    });
  } catch (err) {
    next(err);
  }
};

export const getPatientDetails = async (req, res, next) => {
  try {
    const { patientId } = req.params;

    const patient = await Patient.findById(patientId).lean();
    if (!patient) {
      return res.status(404).json({ message: 'Patient not found' });
    }

    // Get appointment history for this patient
    const appointmentHistory = await Appointment.find({ patientId })
      .populate('doctorId', 'firstName lastName speciality')
      .sort({ scheduledTime: -1 });

    res.status(200).json({
      success: true,
      patient,
      appointmentHistory
    });
  } catch (err) {
    next(err);
  }
};
