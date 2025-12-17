export const authorize = (...roles) => {
    return (req, res, next) => {
        if (!req.user || !req.user.userRole) {
            return res.status(401).json({
                success: false,
                message: 'Not authorized to access this route'
            });
        }

        if (!roles.includes(req.user.userRole)) {
            return res.status(403).json({
                success: false,
                message: `User role '${req.user.userRole}' is not authorized to access this route`
            });
        }

        next();
    };
};
