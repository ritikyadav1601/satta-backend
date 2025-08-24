// models/DailyNumber.js
import mongoose from 'mongoose';

const revelationSchema = new mongoose.Schema({
    date: {
        type: Date,
        required: true,
        default: () => {
            // Store only the date part, no time
            const today = new Date();
            return new Date(today.getFullYear(), today.getMonth(), today.getDate());
        }
    },
    city: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'City',
        required: true
    },
    number: {
        type: Number,
        required: true,
        min: 0,
        max: 100
    }
}, { timestamps: true });

// Compound index for fast queries - one entry per city per date
revelationSchema.index({ date: 1, city: 1 }, { unique: true });

export default mongoose.models.DailyRevelation || mongoose.model('DailyRevelation', revelationSchema);