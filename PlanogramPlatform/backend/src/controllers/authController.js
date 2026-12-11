import User from '../models/User.js';
import Store from '../models/Store.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

const signToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, {
        expiresIn: '7d'
    });
};

const createSendToken = (user, statusCode, res) => {
    const token = signToken(user._id);
    const sameSite = process.env.COOKIE_SAME_SITE || (process.env.NODE_ENV === 'production' ? 'none' : 'lax');

    const cookieOptions = {
        expires: new Date(
            Date.now() + 7 * 24 * 60 * 60 * 1000 // 7 days
        ),
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production' || sameSite === 'none',
        sameSite
    };

    res.cookie('jwt', token, cookieOptions);

    user.passwordHash = undefined;

    res.status(statusCode).json({
        status: 'success',
        token,
        data: {
            user
        }
    });
};

export const signup = async (req, res) => {
    let createdUser;
    let createdStore;
    try {
        const { fullName, email, password, workspaceName } = req.body;

        const normalizedName = typeof fullName === 'string' ? fullName.trim() : '';
        const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
        const normalizedWorkspaceName = typeof workspaceName === 'string' ? workspaceName.trim() : '';

        if (!normalizedName || !normalizedEmail || !normalizedWorkspaceName || typeof password !== 'string') {
            return res.status(400).json({ message: 'Name, email, password, and workspace name are required.' });
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
            return res.status(400).json({ message: 'Please enter a valid email address.' });
        }
        if (!/^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d@$!%*#?&]{8,}$/.test(password)) {
            return res.status(400).json({ message: 'Password must be at least 8 characters and contain a letter and a number.' });
        }

        const existingUser = await User.findOne({ email: normalizedEmail });
        if (existingUser) {
            return res.status(400).json({ message: 'User already exists' });
        }

        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(password, salt);

        [createdUser] = await User.create([{
            fullName: normalizedName,
            email: normalizedEmail,
            passwordHash,
            role: 'owner',
            isActive: true
        }]);

        [createdStore] = await Store.create([{
            name: normalizedWorkspaceName,
            createdBy: createdUser._id
        }]);

        createdUser.store = createdStore._id;
        await createdUser.save();

        res.status(201).json({
            status: 'success',
            message: 'Your private workspace and owner account are ready. You can now sign in.'
        });
    } catch (err) {
        if (createdStore) await Store.deleteOne({ _id: createdStore._id }).catch(() => {});
        if (createdUser) await User.deleteOne({ _id: createdUser._id }).catch(() => {});
        if (err.code === 11000) {
            return res.status(400).json({ message: 'User already exists' });
        }
        res.status(500).json({ message: err.message });
    }
};

export const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ message: 'Please provide email and password' });
        }

        const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
        const user = await User.findOne({ email: normalizedEmail }).populate('store');

        if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
            return res.status(401).json({ message: 'Incorrect email or password' });
        }

        if (!user.isActive) {
            return res.status(403).json({ message: 'Account is pending approval. Please contact your manager for access.' });
        }

        user.lastLoginAt = Date.now();
        await user.save({ validateBeforeSave: false });

        createSendToken(user, 200, res);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

export const logout = (req, res) => {
    const sameSite = process.env.COOKIE_SAME_SITE || (process.env.NODE_ENV === 'production' ? 'none' : 'lax');
    res.cookie('jwt', 'loggedout', {
        expires: new Date(Date.now() + 10 * 1000),
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production' || sameSite === 'none',
        sameSite
    });
    res.status(200).json({ status: 'success' });
};

export const getMe = async (req, res) => {
    try {
        const user = await User.findById(req.user.id).populate('store');
        res.status(200).json({
            status: 'success',
            data: {
                user
            }
        });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};
