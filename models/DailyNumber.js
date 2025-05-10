// models/DailyRevelation.js
import mongoose from 'mongoose';

const revelationSchema = new mongoose.Schema({
    date: {
        type: Date,
        required: true,
        default: Date.now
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
    },
    revealedAt: {
        type: Date,
        // default: function () {
        //     // Calculate based on city's revelation time
        //     const [hours, minutes] = this.parent().city.revelationTime.split(':');
        //     const revealDate = new Date(this.date);
        //     revealDate.setHours(parseInt(hours), parseInt(minutes));
        //     return revealDate;
        // }
    }
}, { timestamps: true });

// Compound index for fast queries
revelationSchema.index({ date: 1, city: 1 }, { unique: true });

export default mongoose.models.DailyRevelation || mongoose.model('DailyRevelation', revelationSchema);