import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { runWithWorkspace } from './workspaceIsolation.js';

export const protect = async (req, res, next) => {
    let token;

    if (
        req.headers.authorization &&
        req.headers.authorization.startsWith('Bearer')
    ) {
        token = req.headers.authorization.split(' ')[1];
    } else if (req.cookies.jwt) {
        token = req.cookies.jwt;
    }

    if (!token) {
        return res.status(401).json({ message: 'You are not logged in!' });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        const currentUser = await User.findById(decoded.id);
        if (!currentUser) {
            return res.status(401).json({ message: 'The user belonging to this token no longer exists.' });
        }

        req.user = currentUser;
        next();
    } catch (err) {
        return res.status(401).json({ message: 'Invalid token' });
    }
};

export const restrictTo = (...roles) => {
    return (req, res, next) => {
        if (!roles.includes(req.user.role)) {
            return res.status(403).json({ message: 'You do not have permission to perform this action' });
        }
        next();
    };
};

export const requireWorkspace = (req, res, next) => {
    if (req.user.role === 'admin') {
        req.workspaceId = null;
        return runWithWorkspace(null, true, next);
    }

    const workspaceId = req.user.store?._id || req.user.store;
    if (!workspaceId) {
        return res.status(403).json({ message: 'Your account is not assigned to a workspace.' });
    }

    req.workspaceId = workspaceId;
    runWithWorkspace(workspaceId.toString(), false, next);
};

export const workspaceFilter = (req, filter = {}) => {
    if (req.user.role === 'admin') return filter;
    if (!req.workspaceId) throw new Error('Workspace context is required for this request.');
    return { ...filter, storeId: req.workspaceId };
};
