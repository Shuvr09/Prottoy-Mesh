import jwt from 'jsonwebtoken'
import Doctor  from '../models/doctor.model.js'
import { JWT_SECRET } from '../config/env.js'

export const authDoctor = async (req, res, next) => {
    try {
        // Get token from cookies
        // Get token from cookies or Authorization header
        let token = req.cookies.jwt;
        
        if (!token && req.headers.authorization) {
            if (req.headers.authorization.startsWith('jwt ') || req.headers.authorization.startsWith('Bearer ')) {
                token = req.headers.authorization.split(' ')[1];
            }
        }

        if (!token) {
            return res.status(401).json({ message: 'Unauthorized access' });
        }

        // Verify token
        const decoded = jwt.verify(token, JWT_SECRET);
        if (!decoded) {
            return res.status(401).json({ message: 'Unauthorized access' });
        }

        // Find doctor by ID
        const doctor = await Doctor.findById(decoded.id);
        if (!doctor) {
            return res.status(404).json({ message: 'Doctor not found' });
        }

        // Attach doctor to request object
        req.user = doctor;
        next();
    } catch (error) {
        next(error);
    }
}