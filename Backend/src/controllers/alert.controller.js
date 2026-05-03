import Alert from "../models/alert.model.js";
import Notification from "../models/notification.model.js";
import Doctor from "../models/doctor.model.js";
import bangladeshData from "./data/bangladeshDivisionMap.js";

// Toggle this to false when real appointment/diagnosis data is ready
const DEMO_MODE = true;

// District → Division mapping
const getDistrictDivision = (district) => {
  for (const [division, districts] of Object.entries(bangladeshData)) {
    if (districts.includes(district)) return division;
  }
  return "Unknown";
};

const THRESHOLDS = { watch: 30, warning: 50, critical: 70 };

const getAlertLevel = (percentage) => {
  if (percentage >= THRESHOLDS.critical) return "critical";
  if (percentage >= THRESHOLDS.warning) return "warning";
  if (percentage >= THRESHOLDS.watch) return "watch";
  return "normal";
};

const getAlertColor = (level) => {
  switch (level) {
    case "critical": return "#EF4444";
    case "warning": return "#F97316";
    case "watch": return "#EAB308";
    default: return "#22C55E";
  }
};

// ===================== DEMO DATA GENERATOR =====================

const DEMO_DISEASES = ["Dengue", "COVID-19", "Malaria", "Cholera", "Typhoid", "Influenza", "Diarrhea"];

// Seeded random function for consistent demo data
function seededRandom(seed) {
  let x = Math.sin(seed++) * 10000;
  return x - Math.floor(x);
}

const generateDemoZones = () => {
  const zones = [];
  const districts = Object.values(bangladeshData).flat();
  
  // Specific hardcoded scenarios for the demo to look interesting
  const hardcoded = {
    "Dhaka": { total: 15420, disease: "Dengue", percentage: 76.5, otherDiseases: ["Influenza", "COVID-19"] },
    "Chattogram": { total: 8230, disease: "Malaria", percentage: 58.2, otherDiseases: ["Dengue", "Cholera"] },
    "Sylhet": { total: 4120, disease: "Cholera", percentage: 42.1, otherDiseases: ["Typhoid", "Diarrhea"] },
    "Rajshahi": { total: 5600, disease: "Typhoid", percentage: 65.4, otherDiseases: ["Influenza", "Dengue"] },
    "Khulna": { total: 4800, disease: "Dengue", percentage: 32.5, otherDiseases: ["Malaria", "COVID-19"] },
    "Barishal": { total: 3100, disease: "Diarrhea", percentage: 48.9, otherDiseases: ["Cholera", "Typhoid"] }
  };

  districts.forEach((district, index) => {
    let data;
    if (hardcoded[district]) {
      const hc = hardcoded[district];
      const count = Math.round(hc.total * (hc.percentage / 100));
      
      const diseases = { [hc.disease]: count };
      let remaining = hc.total - count;
      
      hc.otherDiseases.forEach(d => {
        const val = Math.round(remaining * (seededRandom(index) * 0.4 + 0.1));
        diseases[d] = val;
        remaining -= val;
      });
      diseases["Other"] = remaining;

      data = {
        district,
        division: getDistrictDivision(district),
        totalPatients: hc.total,
        diseases,
        alertLevel: getAlertLevel(hc.percentage),
        topDisease: hc.disease,
        topDiseasePercentage: hc.percentage,
        color: getAlertColor(getAlertLevel(hc.percentage))
      };
    } else {
      // Generate normal/random data
      const total = Math.floor(seededRandom(index * 10) * 3000) + 500;
      const topPct = seededRandom(index * 20) * 25 + 5; // Max 30% for randoms
      const topDis = DEMO_DISEASES[Math.floor(seededRandom(index * 30) * DEMO_DISEASES.length)];
      
      const count = Math.round(total * (topPct / 100));
      const diseases = { [topDis]: count };
      diseases["Other"] = total - count;

      data = {
        district,
        division: getDistrictDivision(district),
        totalPatients: total,
        diseases,
        alertLevel: getAlertLevel(topPct),
        topDisease: topDis,
        topDiseasePercentage: Math.round(topPct * 10) / 10,
        color: getAlertColor(getAlertLevel(topPct))
      };
    }
    zones.push(data);
  });

  return zones;
};

// ===================== PUBLIC ENDPOINTS =====================

/**
 * GET /api/alert/zones
 * Returns district-level alert data for the map
 */
export const getAlertZoneData = async (req, res, next) => {
  try {
    let zones = [];

    if (DEMO_MODE) {
      zones = generateDemoZones();
    } else {
      // Keep real logic empty for now since we are in demo mode
      // User requested not to use patient disease data, and instead wait for appointment diagnosis
      return res.status(200).json({ success: true, zones: [], summary: { total: 0, critical: 0, warning: 0, watch: 0, normal: 0 } });
    }

    res.status(200).json({
      success: true,
      zones,
      summary: {
        total: zones.length,
        critical: zones.filter((z) => z.alertLevel === "critical").length,
        warning: zones.filter((z) => z.alertLevel === "warning").length,
        watch: zones.filter((z) => z.alertLevel === "watch").length,
        normal: zones.filter((z) => z.alertLevel === "normal").length,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/alert/area/:district
 * Returns detailed disease data for a specific district
 */
export const getAreaDetail = async (req, res, next) => {
  try {
    const { district } = req.params;
    const decodedDistrict = decodeURIComponent(district);

    let diseaseBreakdown = [];
    let probableOutbreaks = [];
    let timelineData = [];
    let areaData = {};

    if (DEMO_MODE) {
      const allZones = generateDemoZones();
      const zone = allZones.find(z => z.district === decodedDistrict);
      
      if (!zone) return res.status(404).json({ success: false, message: "District not found" });

      areaData = {
        district: zone.district,
        division: zone.division,
        totalPatients: zone.totalPatients,
        alertLevel: zone.alertLevel
      };

      // Mock breakdown
      for (const [disease, count] of Object.entries(zone.diseases)) {
        if (disease === "Other") continue;
        const pct = Math.round((count / zone.totalPatients) * 1000) / 10;
        
        let trend = "stable";
        let growth = 0;
        
        if (pct > 50) { trend = "rising"; growth = Math.round(pct * 0.2); }
        else if (pct > 25) { trend = "rising"; growth = Math.round(pct * 0.1); }
        else if (pct < 10) { trend = "falling"; growth = -2; }

        diseaseBreakdown.push({
          disease,
          patientCount: count,
          recentAppointments: Math.floor(count * 0.4), // mock
          percentage: pct,
          trend,
          growthRate: growth,
          last7d: Math.floor(count * 0.1),
          last30d: Math.floor(count * 0.4),
          last3mo: count
        });

        if (trend === "rising" && pct > 20) {
          probableOutbreaks.push({
            disease,
            probability: Math.min(99, Math.round(pct + growth * 0.8)),
            currentPercentage: pct,
            growthRate: growth,
            trend
          });
        }
      }

      diseaseBreakdown.sort((a, b) => b.percentage - a.percentage);

      // Mock timeline (last 30 days)
      const now = new Date();
      for (let i = 29; i >= 0; i--) {
        const d = new Date(now);
        d.setDate(d.getDate() - i);
        
        const dayData = { date: d.toISOString().split("T")[0] };
        
        diseaseBreakdown.forEach(db => {
          // Base cases per day + some noise + trend factor
          const base = (db.recentAppointments / 30);
          const noise = (seededRandom(i * db.percentage) * 2 - 1) * (base * 0.5);
          const trendFactor = db.trend === "rising" ? (1 + (i/30)*0.5) : 1; // increases towards today if rising
          
          dayData[db.disease] = Math.max(0, Math.round((base + noise) * trendFactor));
        });
        
        timelineData.push(dayData);
      }
    }

    const activeAlerts = await Alert.find({
      area: decodedDistrict,
      status: "active",
    }).sort({ triggeredAt: -1 });

    res.status(200).json({
      success: true,
      area: areaData,
      diseaseBreakdown,
      probableOutbreaks,
      timelineData,
      activeAlerts,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/alert/predictions
 * Returns outbreak predictions across all areas
 */
export const getOutbreakPredictions = async (req, res, next) => {
  try {
    let predictions = [];

    if (DEMO_MODE) {
      const allZones = generateDemoZones();
      allZones.forEach(zone => {
        if (zone.alertLevel === "critical" || zone.alertLevel === "warning") {
          predictions.push({
            district: zone.district,
            division: zone.division,
            disease: zone.topDisease,
            probability: Math.min(99, Math.round(zone.topDiseasePercentage + 15)),
            currentPercentage: zone.topDiseasePercentage,
            avgGrowthRate: Math.round(zone.topDiseasePercentage * 0.2 * 10) / 10,
            risingWeeks: Math.floor(Math.random() * 3) + 2,
            totalCases: Math.round(zone.totalPatients * (zone.topDiseasePercentage / 100)),
            districtPatients: zone.totalPatients,
          });
        }
      });
      predictions.sort((a, b) => b.probability - a.probability);
    }

    res.status(200).json({
      success: true,
      predictions: predictions.slice(0, 10),
    });
  } catch (error) {
    next(error);
  }
};

// ===================== ADMIN ENDPOINTS =====================

/**
 * GET /api/alert/active
 * Returns all triggered alerts (admin only)
 */
export const getActiveAlerts = async (req, res, next) => {
  try {
    const { status } = req.query;
    const query = status ? { status } : {};

    const alerts = await Alert.find(query)
      .populate("resolvedBy", "name email")
      .sort({ triggeredAt: -1 });

    // Inject demo active alerts if DB is empty for demo purposes
    if (DEMO_MODE && alerts.length === 0 && (!status || status === "active")) {
        return res.status(200).json({
            success: true,
            alerts: [
                {
                    _id: "demo1",
                    area: "Dhaka",
                    division: "Dhaka",
                    disease: "Dengue",
                    percentage: 76.5,
                    level: "critical",
                    status: "active",
                    triggeredAt: new Date(),
                    isManual: false
                },
                {
                    _id: "demo2",
                    area: "Rajshahi",
                    division: "Rajshahi",
                    disease: "Typhoid",
                    percentage: 65.4,
                    level: "warning",
                    status: "active",
                    triggeredAt: new Date(Date.now() - 86400000), // 1 day ago
                    isManual: false
                }
            ]
        });
    }

    res.status(200).json({ success: true, alerts });
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/alert/resolve/:id
 * Resolve an alert (admin only)
 */
export const resolveAlert = async (req, res, next) => {
  try {
    const { id } = req.params;
    
    // Handle demo mock ID
    if (DEMO_MODE && id.startsWith("demo")) {
        return res.status(200).json({
            success: true,
            message: "Demo Alert resolved successfully",
            alert: { _id: id, status: "resolved", resolvedAt: new Date() }
        });
    }

    const alert = await Alert.findById(id);
    if (!alert) {
      return res.status(404).json({ success: false, message: "Alert not found" });
    }

    alert.status = "resolved";
    alert.resolvedAt = new Date();
    alert.resolvedBy = req.user._id;
    await alert.save();

    res.status(200).json({
      success: true,
      message: "Alert resolved successfully",
      alert,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/alert/trigger
 * Manually trigger an alert (admin only)
 */
export const triggerManualAlert = async (req, res, next) => {
  try {
    const { area, disease, percentage, level } = req.body;

    if (!area || !disease) {
      return res.status(400).json({
        success: false,
        message: "Area and disease are required",
      });
    }

    const alert = new Alert({
      area,
      division: getDistrictDivision(area),
      disease,
      percentage: percentage || 0,
      level: level || "critical",
      isManual: true,
    });

    await alert.save();

    // Auto-notify doctors in the area
    await notifyDoctorsForAlert(area, alert);

    res.status(201).json({
      success: true,
      message: "Alert triggered successfully",
      alert,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/alert/notify/:district
 * Send notifications to all doctors in a district (admin only)
 */
export const notifyDoctorsInArea = async (req, res, next) => {
  try {
    const { district } = req.params;
    const { title, message } = req.body;
    const decodedDistrict = decodeURIComponent(district);

    // Find all approved doctors in this district
    const doctors = await Doctor.find({
      district: decodedDistrict,
      status: "approved",
    }).select("_id firstName lastName");

    if (doctors.length === 0) {
      return res.status(200).json({
        success: true,
        message: "No doctors found in this district",
        notified: 0,
      });
    }

    // Create notifications for each doctor
    const notifications = doctors.map((doctor) => ({
      recipientId: doctor._id,
      recipientType: "doctor",
      type: "alert",
      title: title || `Health Alert — ${decodedDistrict}`,
      message:
        message ||
        `A disease alert has been issued for ${decodedDistrict}. Please check the Alert Zone for details.`,
    }));

    await Notification.insertMany(notifications);

    res.status(200).json({
      success: true,
      message: `Notifications sent to ${doctors.length} doctors in ${decodedDistrict}`,
      notified: doctors.length,
    });
  } catch (error) {
    next(error);
  }
};

// ===================== INTERNAL HELPERS =====================

async function notifyDoctorsForAlert(district, alert) {
  try {
    const doctors = await Doctor.find({
      district,
      status: "approved",
    }).select("_id");

    if (doctors.length === 0) return;

    const notifications = doctors.map((doctor) => ({
      recipientId: doctor._id,
      recipientType: "doctor",
      type: "alert",
      title: `⚠️ ${alert.level.toUpperCase()} Alert — ${district}`,
      message: `${alert.disease} has reached ${alert.percentage}% in ${district}. Immediate attention required.`,
      relatedAlert: alert._id,
    }));

    await Notification.insertMany(notifications);
  } catch (error) {
    console.error("Error notifying doctors:", error);
  }
}
