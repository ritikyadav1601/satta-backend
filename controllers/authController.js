import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import config from '../config/env.js';

const login = async (req, res, next) => {
    try {
        const { username, password } = req.body;

        if (!username || !password) {
            return res.status(400).json({
                success: false,
                message: 'Please provide username and password'
            });
        }

        // Compare username and password hash
        const isUsernameValid = username === config.ADMIN_USERNAME;
        const isPasswordValid = await bcrypt.compare(password, config.ADMIN_PASSWORD_HASH);

        if (!isUsernameValid || !isPasswordValid) {
            return res.status(401).json({
                success: false,
                message: 'Invalid credentials'
            });
        }

        const token = jwt.sign({ username }, config.JWT_SECRET, {
            expiresIn: config.JWT_EXPIRE
        });

        res.status(200).json({
            success: true,
            token,
            data: { username }
        });

    } catch (error) {
        next(error);
    }
};

export default login;