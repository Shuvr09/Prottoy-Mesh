import Pharmacist from "../models/pharmacist.model.js";
import Doctor from "../models/doctor.model.js";

export const getPharmacistProfile = async (req, res, next) => {
  try {
    const pharmacist = await Pharmacist.findById(req.user._id)
      .select("-password")
      .lean();
    if (!pharmacist) {
      return res.status(404).json({ message: "Pharmacist not found" });
    }
    res.status(200).json({ success: true, pharmacist });
  } catch (err) {
    next(err);
  }
};

export const updatePharmacistProfile = async (req, res, next) => {
  try {
    const allowed = ["name", "pharmacyName", "fullAddress", "phone"];
    const updates = {};
    for (const key of allowed) {
      if (req.body[key] !== undefined) updates[key] = req.body[key];
    }
    const pharmacist = await Pharmacist.findByIdAndUpdate(req.user._id, updates, {
      new: true,
    }).select("-password");
    res.status(200).json({ success: true, pharmacist });
  } catch (err) {
    next(err);
  }
};

export const getPharmacistDashboard = async (req, res, next) => {
  try {
    const pharmacist = await Pharmacist.findById(req.user._id)
      .select("-password")
      .lean();

    // Get approved doctors for "nearby doctors" display
    const doctors = await Doctor.find({ status: "approved" })
      .select("firstName lastName specialization chamberName division district consultationFee photo")
      .lean();

    res.status(200).json({
      success: true,
      pharmacist,
      doctors,
    });
  } catch (err) {
    next(err);
  }
};
