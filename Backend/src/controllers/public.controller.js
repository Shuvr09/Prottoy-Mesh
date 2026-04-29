import Patient from "../models/patient.model.js";
import Doctor from "../models/doctor.model.js";
import Bed from "../models/bed.model.js";
import Medicine from "../models/medicine.model.js";
import Pharmacist from "../models/pharmacist.model.js";

export const getPublicStats = async (req, res, next) => {
  try {
    const patientCount = await Patient.countDocuments();
    const doctorCount = await Doctor.countDocuments({ status: "approved" });
    const pharmacistCount = await Pharmacist.countDocuments({ status: "approved" });
    const bedCount = await Bed.countDocuments();
    const medicineCount = await Medicine.countDocuments();

    res.status(200).json({
      success: true,
      stats: {
        patients: patientCount,
        doctors: doctorCount,
        pharmacists: pharmacistCount,
        beds: bedCount,
        medicines: medicineCount,
      },
    });
  } catch (error) {
    next(error);
  }
};

// Get patient QR data by NID (for QR scan verification)
export const getPatientQRData = async (req, res, next) => {
  try {
    const { nid } = req.params;
    const patient = await Patient.findOne({ nid }).select(
      "firstName lastName nid age bloodGroup diseases"
    );
    if (!patient) {
      return res.status(404).json({ success: false, message: "Patient not found" });
    }
    res.status(200).json({
      success: true,
      patient: {
        name: `${patient.firstName} ${patient.lastName}`,
        nid: patient.nid,
        age: patient.age,
        bloodGroup: patient.bloodGroup,
        diseases: patient.diseases,
      },
    });
  } catch (error) {
    next(error);
  }
};
