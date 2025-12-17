import Admin from '../models/Admin.js';

// @desc    Get all admins
// @route   GET /api/admins
// @access  Private (Admin)
export const getAdmins = async (req, res) => {
    try {
        const { isActive } = req.query;

        let query = {};
        if (isActive !== undefined) {
            query.isActive = isActive === 'true';
        }

        const admins = await Admin.find(query)
            .select('-password')
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: admins.length,
            data: admins
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching admins',
            error: error.message
        });
    }
};

// @desc    Get single admin
// @route   GET /api/admins/:id
// @access  Private (Admin)
export const getAdmin = async (req, res) => {
    try {
        const admin = await Admin.findById(req.params.id)
            .select('-password');

        if (!admin) {
            return res.status(404).json({
                success: false,
                message: 'Admin not found'
            });
        }

        res.status(200).json({
            success: true,
            data: admin
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching admin',
            error: error.message
        });
    }
};

// @desc    Create admin
// @route   POST /api/admins
// @access  Private (Admin)
export const createAdmin = async (req, res) => {
    try {
        const adminData = req.body;

        // Set default permissions if not provided
        if (!adminData.permissions || adminData.permissions.length === 0) {
            adminData.permissions = ['all'];
        }

        const admin = await Admin.create(adminData);

        res.status(201).json({
            success: true,
            message: 'Admin created successfully',
            data: admin
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error creating admin',
            error: error.message
        });
    }
};

// @desc    Update admin
// @route   PUT /api/admins/:id
// @access  Private (Admin)
export const updateAdmin = async (req, res) => {
    try {
        const admin = await Admin.findByIdAndUpdate(
            req.params.id,
            req.body,
            {
                new: true,
                runValidators: true
            }
        ).select('-password');

        if (!admin) {
            return res.status(404).json({
                success: false,
                message: 'Admin not found'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Admin updated successfully',
            data: admin
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error updating admin',
            error: error.message
        });
    }
};

// @desc    Delete admin
// @route   DELETE /api/admins/:id
// @access  Private (Admin)
export const deleteAdmin = async (req, res) => {
    try {
        const admin = await Admin.findById(req.params.id);

        if (!admin) {
            return res.status(404).json({
                success: false,
                message: 'Admin not found'
            });
        }

        // Prevent deleting the last admin
        const adminCount = await Admin.countDocuments({ isActive: true });
        if (adminCount <= 1) {
            return res.status(400).json({
                success: false,
                message: 'Cannot delete the last active admin'
            });
        }

        await admin.deleteOne();

        res.status(200).json({
            success: true,
            message: 'Admin deleted successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error deleting admin',
            error: error.message
        });
    }
};

// @desc    Update admin permissions
// @route   PATCH /api/admins/:id/permissions
// @access  Private (Admin)
export const updatePermissions = async (req, res) => {
    try {
        const { permissions } = req.body;

        if (!permissions || !Array.isArray(permissions)) {
            return res.status(400).json({
                success: false,
                message: 'Permissions must be an array'
            });
        }

        const admin = await Admin.findByIdAndUpdate(
            req.params.id,
            { permissions },
            { new: true, runValidators: true }
        ).select('-password');

        if (!admin) {
            return res.status(404).json({
                success: false,
                message: 'Admin not found'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Admin permissions updated successfully',
            data: admin
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error updating admin permissions',
            error: error.message
        });
    }
};
