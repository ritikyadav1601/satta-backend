// models/City.js
import mongoose from 'mongoose';

const citySchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        unique: true,
        trim: true
    },
    revelationTime: {
        type: String,  // Format: "HH:MM" (24-hour)
        required: true,
        match: /^([01]?[0-9]|2[0-3]):[0-5][0-9]$/,
        default: "09:00"
    },
    revelationOrder: {
        type: Number,
        required: true,
        unique: true
    },
    isActive: {
        type: Boolean,
        default: true
    }
}, { timestamps: true });

export default mongoose.models.City || mongoose.model('City', citySchema);