import Doctor from "../models/doctor.model.js";
import Appointment from "../models/appointment.model.js";
import Bed from "../models/bed.model.js";
import Patient from "../models/patient.model.js";
export const dashboard = async (req, res, next) => {
  try {
    const user = req.user; // Authenticated user
    const patientId = user._id;

    // Fetch full patient profile
    const patientProfile = await Patient.findById(patientId)
      .select("-password -__v")
      .lean();

    // 1. Fetch appointments
    const appointments = await Appointment.find({ patientId })
      .populate("doctorId", "firstName lastName email specialization")
      .sort({ scheduledTime: -1 });
    const upcomingAppointments = appointments.filter(
      (appt) => appt.status === "scheduled" && new Date(appt.scheduledTime) > new Date()
    );
    const pastAppointments = appointments.filter(
      (appt) => appt.status !== "scheduled" || new Date(appt.scheduledTime) <= new Date()
    );

    // 2. Fetch bed history
    const beds = await Bed.find({
      $or: [
        { "currentPatient.patientId": patientId },
        { "previousPatients.patientId": patientId },
      ],
    });

    // 3. Process bed history
    const bedHistory = beds.flatMap((bed) => {
      const allAssignments = [
        ...(bed.currentPatient ? [bed.currentPatient] : []),
        ...bed.previousPatients,
      ];

      return allAssignments
        .filter((assignment) => assignment.patientId.equals(patientId))
        .map((assignment) => ({
          bedNumber: bed.bedNumber,
          status: assignment.dischargedAt ? "discharged" : "admitted",
          admitted: assignment.assignedAt,
          discharged: assignment.dischargedAt,
          notes: assignment.notes,
        }));
    });

    // 4. Send response
    res.status(200).json({
      patient: {
        id: patientProfile._id,
        firstName: patientProfile.firstName,
        lastName: patientProfile.lastName,
        email: patientProfile.email,
        nid: patientProfile.nid,
        phone: patientProfile.phone,
        age: patientProfile.age,
        gender: patientProfile.gender,
        bloodGroup: patientProfile.bloodGroup,
        diseases: patientProfile.diseases,
        allergies: patientProfile.allergies,
        criticalMeds: patientProfile.criticalMeds,
        pastHistory: patientProfile.pastHistory,
        emergencyPhone: patientProfile.emergencyPhone,
        verificationDate: patientProfile.verificationDate,
        address: patientProfile.address,
        qrData: patientProfile.qrData,
      },
      upcomingAppointments,
      pastAppointments,
      bedHistory,
    });
  } catch (err) {
    next(err);
  }
};

export const getPatientProfile = async (req, res, next) => {
  try {
    const user = req.user; // Authenticated user
    const patientId = user._id;

    // Fetch patient details
    const patient = await Patient.findById(patientId)
      .select("-password -__v") // Exclude sensitive fields
      .lean();

    res.status(200).json({
      success: true,
      patient,
    });
  } catch (err) {
    next(err);
  }
};

export const updatePatientProfile = async (req, res, next) => {
  try {
    const user = req.user; // Authenticated user
    const patientId = user._id;

    // Remove protected fields from being updated
    const { nid, firstName, lastName, bloodGroup, ...allowedUpdates } = req.body;

    // Auto-set verificationDate on profile update
    const updateData = { ...allowedUpdates, verificationDate: new Date() };

    // Update patient details
    const updatedPatient = await Patient.findByIdAndUpdate(
      patientId,
      updateData,
      { new: true }
    ).select("-password -__v");

    // Regenerate QR data with updated fields
    if (updatedPatient) {
      const qrData = JSON.stringify({
        nid: updatedPatient.nid,
        name: `${updatedPatient.firstName} ${updatedPatient.lastName}`,
        bloodGroup: updatedPatient.bloodGroup,
        allergies: updatedPatient.allergies || [],
        criticalMeds: updatedPatient.criticalMeds || [],
        pastHistory: updatedPatient.pastHistory || "",
        emergencyPhone: updatedPatient.emergencyPhone || "",
        verificationDate: updatedPatient.verificationDate,
      });
      updatedPatient.qrData = qrData;
      await updatedPatient.save();
    }

    res.status(200).json({
      success: true,
      patient: updatedPatient,
    });
  } catch (err) {
    next(err);
  }
};

//appointment booking
export const getAppointments = async (req, res, next) => {
  try {
    const user = req.user; // Authenticated user
    const patientId = user._id;

    // Fetch appointments for the patient and populate doctor info
    const appointments = await Appointment.find({ patientId })
      .populate("doctorId", "firstName lastName email specialization") // Only required fields
      .sort({ scheduledTime: -1 });

    res.status(200).json({
      success: true,
      appointments,
    });
  } catch (err) {
    next(err);
  }
};
export const bookAppointment = async (req, res, next) => {
  try {
    const user = req.user; // Authenticated user
    const patientId = user._id;
    const { doctorId, scheduledTime, notes } = req.body;

    const requestedTime = new Date(scheduledTime);
    const timeWindow = 30 * 60 * 1000; // 30 minutes in milliseconds

    // Fetch existing appointments for the doctor around the requested time
    // We fetch a broader range to be safe (e.g., +/- 1 hour) and then filter in JS
    const checkStart = new Date(requestedTime.getTime() - timeWindow * 2);
    const checkEnd = new Date(requestedTime.getTime() + timeWindow * 2);

    const existingAppointments = await Appointment.find({
        doctorId: doctorId,
        status: { $ne: 'cancelled' },
        scheduledTime: { $gte: checkStart, $lte: checkEnd }
    });

    const isConflict = existingAppointments.some(appt => {
        const apptTime = new Date(appt.scheduledTime).getTime();
        const diff = Math.abs(apptTime - requestedTime.getTime());
        return diff < timeWindow;
    });

    if (isConflict) {
        return res.status(400).json({
            success: false,
            message: "Doctor is unavailable at this time. Please select a different slot (30 min gaps required)."
        });
    }

    const appointment = new Appointment({
      patientId,
      doctorId,
      scheduledTime,
      notes,
    });
    await appointment.save();
    res.status(201).json({
      success: true,
      message: "Appointment booked successfully",
      appointment,
    });
  } catch (err) {
    next(err);
  }
};

//appointment update
export const updateAppointment = async (req, res, next) => {
  try {
    const { appointmentId } = req.params;
    const { status, notes, scheduledTime } = req.body;
    const userId = req.user._id; // From auth middleware

    const appointment = await Appointment.findById(appointmentId);
    if (!appointment) {
      return res.status(404).json({ message: "Appointment not found" });
    }

    // Authorization check - ensure user owns the appointment
    if (!appointment.patientId.equals(userId)) {
      return res
        .status(403)
        .json({ message: "Unauthorized to update this appointment" });
    }

    // Prevent updating past appointments
    if (new Date(appointment.scheduledTime) <= new Date()) {
      return res
        .status(400)
        .json({ message: "Cannot update past appointments" });
    }

    // Prepare update object
    const updates = {};
    if (status !== undefined) updates.status = status;
    if (notes !== undefined) updates.notes = notes;
    if (scheduledTime !== undefined)
      updates.scheduledTime = new Date(scheduledTime);

    // Find and update appointment atomically
    const updatedAppointment = await Appointment.findByIdAndUpdate(
      appointmentId,
      { $set: updates },
      { new: true, runValidators: true }
    );

    res.status(200).json({
      success: true,
      message: "Appointment updated successfully",
      appointment: updatedAppointment,
    });
  } catch (err) {
    next(err);
  }
};

export const getAppointmentById = async (req, res, next) => {
  try {
    const { appointmentId } = req.params;
    const appointment = await Appointment.findById(appointmentId);
    if (!appointment) {
      return res.status(404).json({ message: "Appointment not found" });
    }
    res.status(200).json({
      success: true,
      appointment,
    });
  } catch (err) {
    next(err);
  }
};
export const getAvailableDoctors = async (req, res, next) => {
  try {
    const doctors = await Doctor.find();
    res.status(200).json({
      success: true,
      doctors,
    });
  } catch (err) {
    next(err);
  }
};

export const getAllBedsForPatient = async (req, res, next) => {
  try {
    // Fetch all beds, only include bedNumber and status
    const beds = await Bed.find().select("bedNumber status");

    res.status(200).json({
      success: true,
      beds,
    });
  } catch (err) {
    next(err);
  }
};

//update
export const requestBed = async (req, res, next) => {
  try {
    const { bedId, notes } = req.body;
    const patientId = req.user._id;

    // Find the bed
    const bed = await Bed.findById(bedId);
    if (!bed) {
      return res.status(404).json({ message: "Bed not found" });
    }

    // Check if bed is available
    if (bed.status !== "available") {
      return res.status(400).json({ message: "Bed is not available" });
    }

    // Set currentPatient for the request (this matches what getBedRequests expects)
    bed.currentPatient = {
      patientId,
      assignedAt: new Date(),
      notes,
    };
    bed.status = "requested";

    await bed.save();

    res.status(201).json({
      success: true,
      message: "Bed request submitted",
      bed,
    });
  } catch (err) {
    next(err);
  }
};

//order meds

// export const orderMedicines = async (req, res, next) => {
//   try {
//   } catch (err) {
//     next(err);
//   }
// };

//view meds
import Medicine from "../models/medicine.model.js";

export const getAvailableMedicines = async (req, res, next) => {
  try {
    // Show only medicines where quantity > 0 and (optionally) expiryDate is in future or not set
    const today = new Date();
    const medicines = await Medicine.find({
      quantity: { $gt: 0 },
      $or: [
        { expiryDate: { $gte: today } },
        { expiryDate: { $exists: false } },
      ],
    }).select("name expiryDate quantity unitPrice");

    res.status(200).json({
      success: true,
      medicines,
    });
  } catch (err) {
    next(err);
  }
};

//import Medicine from '../models/medicine.model.js';
import Order from "../models/order.model.js";

export const orderMedicines = async (req, res, next) => {
  try {
    const patientId = req.user._id;
    const itemsInput = req.body.items; // array of { medicineId, quantity }

    if (!itemsInput || !Array.isArray(itemsInput) || itemsInput.length === 0) {
      return res.status(400).json({ message: "Order items are required." });
    }

    // 1. Fetch all requested medicines at once
    const medicineIds = itemsInput.map((i) => i.medicineId);
    const medicines = await Medicine.find({ _id: { $in: medicineIds } });

    // 2. Build items and check stock
    let totalAmount = 0;
    const orderItems = [];
    for (const item of itemsInput) {
      const medicine = medicines.find(
        (med) => med._id.toString() === item.medicineId
      );
      if (!medicine) {
        return res
          .status(404)
          .json({ message: `Medicine with ID ${item.medicineId} not found.` });
      }
      if (medicine.quantity < item.quantity) {
        return res
          .status(400)
          .json({ message: `Not enough stock for ${medicine.name}.` });
      }
      const itemTotal = medicine.unitPrice * item.quantity;
      totalAmount += itemTotal;
      orderItems.push({
        medicineName: medicine.name,
        quantity: item.quantity,
        unitPrice: medicine.unitPrice,
      });
    }

    // 3. Create order (don't reduce stock until admin approves!)
    const order = new Order({
      patientId,
      items: orderItems,
      totalAmount,
      status: "pending",
      orderDate: new Date(),
    });

    await order.save();

    res.status(201).json({
      success: true,
      message: "Order placed successfully",
      order,
    });
  } catch (err) {
    next(err);
  }
};

// Search patient by NID (for doctors and pharmacists)
export const searchPatientByNid = async (req, res, next) => {
  try {
    const { nid } = req.query;

    if (!nid || !nid.trim()) {
      return res.status(400).json({
        success: false,
        message: "NID is required for search.",
      });
    }

    const patient = await Patient.findOne({ nid: nid.trim() })
      .select(
        "firstName lastName nid age gender bloodGroup allergies criticalMeds pastHistory emergencyPhone verificationDate diseases phone email"
      )
      .lean();

    if (!patient) {
      return res.status(404).json({
        success: false,
        message: "No patient found with this NID.",
      });
    }

    res.status(200).json({
      success: true,
      patient: {
        name: `${patient.firstName} ${patient.lastName}`,
        age: patient.age,
        gender: patient.gender,
        bloodGroup: patient.bloodGroup,
        allergies: patient.allergies || [],
        criticalMeds: patient.criticalMeds || [],
        pastHistory: patient.pastHistory || "",
        emergencyPhone: patient.emergencyPhone || "",
        verificationDate: patient.verificationDate,
        diseases: patient.diseases || [],
        phone: patient.phone,
        email: patient.email,
        nid: patient.nid,
      },
    });
  } catch (err) {
    next(err);
  }
};
