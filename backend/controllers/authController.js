import jwt from 'jsonwebtoken';
import Member from '../models/Member.js';
import Trainer from '../models/Trainer.js';
import Admin from '../models/Admin.js';

// Generate JWT Token
const generateToken = (id, role) => {
    return jwt.sign({ id, role }, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRE
    });
};

// @desc    Register user
// @route   POST /api/auth/register
// @access  Public
export const register = async (req, res) => {
    try {
        const { email, password, role, name, age, gender, contact } = req.body;

        console.log('Registration attempt:', { email, role, name });

        // Check if email already exists in any collection
        const [existingMember, existingTrainer, existingAdmin] = await Promise.all([
            Member.findOne({ email }),
            Trainer.findOne({ email }),
            Admin.findOne({ email })
        ]);

        if (existingMember || existingTrainer || existingAdmin) {
            console.log('Email already exists:', email);
            return res.status(400).json({
                success: false,
                message: 'User with this email already exists'
            });
        }

        // Create user based on role
        let user;
        const userData = {
            email,
            password,
            name,
            age,
            gender,
            contact: {
                phone: contact.phone,
                address: contact.address || ''
            }
        };

        if (role === 'member') {
            user = await Member.create(userData);
            console.log('Member created:', user._id, user.email);
        } else if (role === 'trainer') {
            user = await Trainer.create({
                ...userData,
                specializations: [],
                availability: [],
                assignedMembers: []
            });
            console.log('Trainer created:', user._id, user.email);
        } else if (role === 'admin') {
            user = await Admin.create({
                ...userData,
                permissions: ['all'],
                isActive: true
            });
            console.log('Admin created:', user._id, user.email);
        } else {
            return res.status(400).json({
                success: false,
                message: 'Invalid role specified'
            });
        }

        // Generate token
        const token = generateToken(user._id, role);

        console.log('Registration successful for:', email);

        res.status(201).json({
            success: true,
            message: 'User registered successfully',
            data: {
                user: {
                    id: user._id,
                    email: user.email,
                    role: role,
                    name: user.name
                },
                token
            }
        });
    } catch (error) {
        console.error('Registration error:', error);

        // Handle validation errors
        if (error.name === 'ValidationError') {
            const messages = Object.values(error.errors).map(err => err.message);
            return res.status(400).json({
                success: false,
                message: 'Validation failed',
                errors: messages
            });
        }

        // Handle duplicate key errors
        if (error.code === 11000) {
            return res.status(400).json({
                success: false,
                message: 'User with this email already exists'
            });
        }

        res.status(500).json({
            success: false,
            message: 'Error registering user',
            error: error.message
        });
    }
};

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
export const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        console.log('Login attempt:', email);

        // Validate input
        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Please provide email and password'
            });
        }

        // Check in all collections
        let user = null;
        let role = null;

        const member = await Member.findOne({ email }).select('+password');
        if (member) {
            user = member;
            role = 'member';
        }

        if (!user) {
            const trainer = await Trainer.findOne({ email }).select('+password');
            if (trainer) {
                user = trainer;
                role = 'trainer';
            }
        }

        if (!user) {
            const admin = await Admin.findOne({ email }).select('+password');
            if (admin) {
                user = admin;
                role = 'admin';
            }
        }

        if (!user) {
            console.log('User not found:', email);
            return res.status(401).json({
                success: false,
                message: 'Invalid credentials'
            });
        }

        // Check if password matches
        const isMatch = await user.comparePassword(password);

        if (!isMatch) {
            console.log('Invalid password for:', email);
            return res.status(401).json({
                success: false,
                message: 'Invalid credentials'
            });
        }

        // Generate token
        const token = generateToken(user._id, role);

        console.log('Login successful for:', email, 'Role:', role);

        res.status(200).json({
            success: true,
            message: 'Login successful',
            data: {
                user: {
                    id: user._id,
                    email: user.email,
                    role: role,
                    name: user.name
                },
                token
            }
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({
            success: false,
            message: 'Error logging in',
            error: error.message
        });
    }
};

// @desc    Get current logged in user
// @route   GET /api/auth/me
// @access  Private
export const getMe = async (req, res) => {
    try {
        const { userId, userRole } = req.user;

        let profile = null;
        if (userRole === 'member') {
            profile = await Member.findById(userId)
                .select('-password')
                .populate('membershipPlan')
                .populate('assignedTrainer');
        } else if (userRole === 'trainer') {
            profile = await Trainer.findById(userId)
                .select('-password')
                .populate('assignedMembers');
        } else if (userRole === 'admin') {
            profile = await Admin.findById(userId)
                .select('-password');
        }

        if (!profile) {
            return res.status(404).json({
                success: false,
                message: 'User profile not found'
            });
        }

        res.status(200).json({
            success: true,
            data: {
                user: {
                    id: profile._id,
                    email: profile.email,
                    role: userRole,
                    name: profile.name
                },
                profile
            }
        });
    } catch (error) {
        console.error('Error fetching user data:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching user data',
            error: error.message
        });
    }
};

// @desc    Logout user
// @route   POST /api/auth/logout
// @access  Private
export const logout = async (req, res) => {
    res.status(200).json({
        success: true,
        message: 'Logged out successfully'
    });
};
