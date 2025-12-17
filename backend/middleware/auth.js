import jwt from 'jsonwebtoken';
import Member from '../models/Member.js';
import Trainer from '../models/Trainer.js';
import Admin from '../models/Admin.js';

export const protect = async (req, res, next) => {
    let token;

    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
        return res.status(401).json({
            success: false,
            message: 'Not authorized to access this route'
        });
    }

    try {
        // Verify token
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // Find user in appropriate collection based on role
        let user = null;
        if (decoded.role === 'member') {
            user = await Member.findById(decoded.id).select('-password');
        } else if (decoded.role === 'trainer') {
            user = await Trainer.findById(decoded.id).select('-password');
        } else if (decoded.role === 'admin') {
            user = await Admin.findById(decoded.id).select('-password');
        }

        if (!user) {
            console.log('Protect middleware: User not found for ID:', decoded.id, 'Role:', decoded.role);
            return res.status(401).json({
                success: false,
                message: 'User not found'
            });
        }

        console.log('Protect middleware success. User:', user._id, 'Role:', decoded.role);

        req.user = {
            userId: user._id,
            userRole: decoded.role,
            email: user.email,
            name: user.name,
            ...user.toObject()
        };

        next();
    } catch (error) {
        return res.status(401).json({
            success: false,
            message: 'Not authorized to access this route',
            error: error.message
        });
    }
};
