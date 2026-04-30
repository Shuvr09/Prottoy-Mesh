import jwt from 'jsonwebtoken';
import  Patient  from '../models/patient.model.js';
import { JWT_SECRET } from '../config/env.js';
export const authPatient = async (req, res, next) => {
    try {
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

        // Find patient by ID
        const patient = await Patient.findById(decoded.id);
        if (!patient) {
            return res.status(404).json({ message: 'Patient not found' });
        }

        // Attach patient to request object
        req.user = patient;
        next();
    } catch (error) {
        next(error); // Pass the error to the error handler
    }
};