import express from 'express';
import login from '../controllers/authController.js';
import bcrypt from 'bcryptjs';
import config from '../config/env.js';
const router = express.Router();

router.post('/login', login);


router.post('/validate-password', async (req, res) => {
    try {
        const { username, password } = req.body;

        // 1. Validate required fields
        if (!username || !password) {
            return res.status(400).json({
                success: false,
                message: 'Username and password are required'
            });
        }

        // 2. Compare with .env credentials
        const isUsernameValid = username === config.ADMIN_USERNAME;
        const isPasswordValid = await bcrypt.compare(password, config.ADMIN_PASSWORD_HASH);

        // 3. Return validation result (without revealing which part was invalid)
        if (!isUsernameValid || !isPasswordValid) {
            return res.status(200).json({
                success: true, // Still success because the request was valid
                isValid: false
            });
        }

        // 4. Return positive validation
        res.status(200).json({
            success: true,
            isValid: true
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Validation error',
            error: error.message
        });
    }
});

export default router;