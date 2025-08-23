import dotenv from 'dotenv';

dotenv.config();

const config = {
    PORT: process.env.PORT || 5000,
    MONGODB_URI: process.env.MONGODB_URI || 'mongodb://localhost:27017/admin-dashboard',
    JWT_SECRET: process.env.JWT_SECRET || 'your-strong-secret-key',
    JWT_EXPIRE: process.env.JWT_EXPIRE || '24h',
    ADMIN_USERNAME: process.env.ADMIN_USERNAME || 'admin',
    ADMIN_PASSWORD_HASH: process.env.ADMIN_PASSWORD_HASH || '$2b$10$LuR.LLuf20jP9j5ejnGjC.HiFDFjzpgnQX6c/I43d0NWAFXpYCzjK'
};

export default config;  // ES Modules export