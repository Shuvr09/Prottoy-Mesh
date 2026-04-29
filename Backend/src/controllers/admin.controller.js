import Bed from "../models/bed.model.js";
import Medicine from "../models/medicine.model.js";
import Order from "../models/order.model.js";
import Doctor from "../models/doctor.model.js";
import Pharmacist from "../models/pharmacist.model.js";
import Patient from "../models/patient.model.js";

// ===================== USER APPROVAL =====================

// Get pending pharmacists
export const getPendingPharmacists = async (req, res, next) => {
  try {
    const pharmacists = await Pharmacist.find({ status: "pending" })
      .select("-password")
      .sort({ createdAt: -1 });
    res.status(200).json({ success: true, pharmacists });
  } catch (err) {
    next(err);
  }
};

// Get pending doctors
export const getPendingDoctors = async (req, res, next) => {
  try {
    const doctors = await Doctor.find({ status: "pending" })
      .select("-password")
      .sort({ createdAt: -1 });
    res.status(200).json({ success: true, doctors });
  } catch (err) {
    next(err);
  }
};

// Get all users with filter (role and status)
export const getAllUsers = async (req, res, next) => {
  try {
    const { role, status } = req.query;
    let results = {};

    const buildQuery = (statusFilter) => {
      if (statusFilter) return { status: statusFilter };
      return {};
    };

    const query = buildQuery(status);

    if (!role || role === "doctor") {
      results.doctors = await Doctor.find(query)
        .select("-password")
        .sort({ createdAt: -1 });
    }
    if (!role || role === "pharmacist") {
      results.pharmacists = await Pharmacist.find(query)
        .select("-password")
        .sort({ createdAt: -1 });
    }
    if (!role || role === "patient") {
      results.patients = await Patient.find()
        .select("-password -qrData")
        .sort({ createdAt: -1 });
    }

    res.status(200).json({ success: true, ...results });
  } catch (err) {
    next(err);
  }
};

// Approve a user (doctor or pharmacist)
export const approveUser = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { role } = req.body;

    let Model;
    if (role === "doctor") Model = Doctor;
    else if (role === "pharmacist") Model = Pharmacist;
    else {
      return res.status(400).json({ success: false, message: "Invalid role" });
    }

    const user = await Model.findById(id);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    user.status = "approved";
    user.rejectionReason = undefined;
    await user.save();

    res.status(200).json({
      success: true,
      message: `${role.charAt(0).toUpperCase() + role.slice(1)} approved successfully`,
    });
  } catch (err) {
    next(err);
  }
};

// Reject a user (doctor or pharmacist)
export const rejectUser = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { role, reason } = req.body;

    let Model;
    if (role === "doctor") Model = Doctor;
    else if (role === "pharmacist") Model = Pharmacist;
    else {
      return res.status(400).json({ success: false, message: "Invalid role" });
    }

    const user = await Model.findById(id);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    user.status = "rejected";
    user.rejectionReason = reason || "No reason provided";
    await user.save();

    res.status(200).json({
      success: true,
      message: `${role.charAt(0).toUpperCase() + role.slice(1)} registration rejected`,
    });
  } catch (err) {
    next(err);
  }
};

// ===================== BED MANAGEMENT =====================

export const viewBeds = async (req, res, next) => {
  try {
    const beds = await Bed.find()
      .populate("currentPatient.patientId", "firstName lastName email")
      .populate("previousPatients.patientId", "firstName lastName email");
    res.status(200).json({ success: true, beds });
  } catch (err) {
    next(err);
  }
};

export const getBedRequests = async (req, res, next) => {
  try {
    const requestedBeds = await Bed.find({ status: "requested" }).populate(
      "currentPatient.patientId",
      "firstName lastName email"
    );
    res.status(200).json({ success: true, requestedBeds });
  } catch (err) {
    next(err);
  }
};

export const allocateBed = async (req, res, next) => {
  try {
    const { patientId, bedNumber } = req.body;
    if (!patientId || !bedNumber) {
      return res
        .status(400)
        .json({ message: "Patient ID and Bed Number are required" });
    }
    const bed = await Bed.findOne({ bedNumber });
    if (!bed) return res.status(404).json({ message: "Bed not found" });
    if (bed.status !== "requested") {
      return res
        .status(400)
        .json({ message: "Bed must be in 'requested' state to allocate" });
    }
    bed.currentPatient = { patientId, assignedAt: new Date() };
    bed.status = "occupied";
    await bed.save();
    res.status(200).json({ success: true, message: "Bed allocated successfully", bed });
  } catch (err) {
    next(err);
  }
};

export const dischargeBed = async (req, res, next) => {
  try {
    const { bedNumber } = req.body;
    if (!bedNumber) return res.status(400).json({ message: "Bed Number is required" });
    const bed = await Bed.findOne({ bedNumber });
    if (!bed) return res.status(404).json({ message: "Bed not found" });
    if (bed.status !== "occupied")
      return res.status(400).json({ message: "Bed is not currently occupied" });
    if (bed.currentPatient && bed.currentPatient.patientId) {
      bed.previousPatients.push({
        patientId: bed.currentPatient.patientId,
        assignedAt: bed.currentPatient.assignedAt,
        dischargedAt: new Date(),
        notes: bed.currentPatient.notes,
      });
    }
    bed.currentPatient = null;
    bed.status = "available";
    await bed.save();
    res.status(200).json({ success: true, message: "Bed discharged successfully", bed });
  } catch (err) {
    next(err);
  }
};

export const denyBedRequest = async (req, res, next) => {
  try {
    const { bedNumber } = req.body;
    if (!bedNumber) return res.status(400).json({ message: "Bed Number is required" });
    const bed = await Bed.findOne({ bedNumber });
    if (!bed) return res.status(404).json({ message: "Bed not found" });
    if (bed.status !== "requested")
      return res.status(400).json({ message: "No pending request for this bed to deny" });
    bed.currentPatient = null;
    bed.status = "available";
    await bed.save();
    res.status(200).json({
      success: true,
      message: "Bed request denied and bed is now available",
      bed,
    });
  } catch (err) {
    next(err);
  }
};

// ===================== MEDICINE MANAGEMENT =====================

export const getAllMedicines = async (req, res, next) => {
  try {
    const medicines = await Medicine.find();
    res.status(200).json({ success: true, medicines });
  } catch (err) {
    next(err);
  }
};

export const addMedicine = async (req, res, next) => {
  try {
    const { name, expiryDate, quantity, unitPrice } = req.body;
    const newMedicine = new Medicine({ name, expiryDate, quantity, unitPrice });
    await newMedicine.save();
    res
      .status(201)
      .json({ success: true, message: "Medicine added successfully", medicine: newMedicine });
  } catch (err) {
    next(err);
  }
};

export const updateMedicine = async (req, res, next) => {
  try {
    const { medicineId } = req.params;
    const { name, expiryDate, quantity, unitPrice } = req.body;
    const medicine = await Medicine.findById(medicineId);
    if (!medicine) {
      const error = new Error("Medicine not found");
      error.statusCode = 404;
      return next(error);
    }
    medicine.name = name || medicine.name;
    medicine.expiryDate = expiryDate || medicine.expiryDate;
    medicine.quantity = quantity ?? medicine.quantity;
    medicine.unitPrice = unitPrice ?? medicine.unitPrice;
    await medicine.save();
    res
      .status(200)
      .json({ success: true, message: "Medicine updated successfully", medicine });
  } catch (err) {
    next(err);
  }
};

// ===================== ORDER MANAGEMENT =====================

export const getOrders = async (req, res, next) => {
  try {
    const { status } = req.query;
    let query = {};
    if (status) {
      const statuses = status.split(",").map((s) => s.trim());
      query.status = { $in: statuses };
    }
    const orders = await Order.find(query)
      .populate("patientId", "firstName lastName email")
      .sort({ orderDate: -1 });
    res.status(200).json({ success: true, orders });
  } catch (err) {
    next(err);
  }
};

export const getOrderById = async (req, res, next) => {
  try {
    const { orderId } = req.params;
    const order = await Order.findById(orderId).populate(
      "patientId",
      "firstName lastName email"
    );
    if (!order)
      return res.status(404).json({ success: false, message: "Order not found" });
    res.status(200).json({ success: true, order });
  } catch (err) {
    next(err);
  }
};

export const updateOrderStatus = async (req, res, next) => {
  try {
    const { orderId } = req.params;
    const { status } = req.body;
    const order = await Order.findById(orderId);
    if (!order)
      return res.status(404).json({ success: false, message: "Order not found" });
    if (status === "completed") {
      for (const item of order.items) {
        const med = await Medicine.findOne({ name: item.medicineName });
        if (!med)
          return res
            .status(404)
            .json({ success: false, message: `Medicine ${item.medicineName} not found` });
        if (med.quantity < item.quantity)
          return res
            .status(400)
            .json({ success: false, message: `Insufficient stock for ${item.medicineName}` });
      }
      for (const item of order.items) {
        await Medicine.updateOne(
          { name: item.medicineName },
          { $inc: { quantity: -item.quantity } }
        );
      }
      order.status = "completed";
      await order.save();
      return res.status(200).json({
        success: true,
        message: "Order marked as completed. Medicine stock updated.",
        order,
      });
    } else if (status === "cancelled") {
      order.status = "cancelled";
      await order.save();
      return res
        .status(200)
        .json({ success: true, message: "Order marked as cancelled.", order });
    } else {
      return res.status(400).json({ success: false, message: "Invalid status value." });
    }
  } catch (err) {
    next(err);
  }
};
