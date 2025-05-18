import connectDB from "../config/db.js";
import DailyNumber from "../models/DailyNumber.js";

function getISTDayRange() {
    const now = new Date();
    const istOffset = 5.5 * 60 * 60 * 1000; // IST is UTC+5:30

    // Get current time in IST
    const istNow = new Date(now.getTime() + istOffset);

    // Set to start of day in IST (00:00:00)
    const istStart = new Date(istNow);
    istStart.setUTCHours(0, 0, 0, 0);

    // Set to end of day in IST (23:59:59.999)
    const istEnd = new Date(istStart);
    istEnd.setUTCHours(23, 59, 59, 999);

    // Convert back to UTC for querying
    return {
        start: new Date(istStart.getTime() - istOffset),
        end: new Date(istEnd.getTime() - istOffset)
    };
}

export async function getTodayNumbers(req, res) {
    await connectDB();

    try {
        // Get today's date range in UTC for IST timezone
        const { start, end } = getISTDayRange();

        const revelations = await DailyNumber.find({
            date: {
                $gte: start,
                $lte: end
            }
        }).populate('city', 'name revelationTime revelationOrder');

        res.status(200).json(revelations);
    } catch (error) {
        console.error('Error fetching today\'s revelations:', error);
        res.status(500).json({ message: 'Error fetching today\'s revelations' });
    }
}

export async function addNewNumber(req, res) {
    await connectDB();

    if (req.method !== 'POST') {
        return res.status(405).json({ message: 'Method not allowed' });
    }

    try {
        const { cityId, number } = req.body;
        const istOffset = 5.5 * 60 * 60 * 1000; // IST is UTC+5:30

        // Get current IST date boundaries
        const nowUTC = new Date();
        const istNow = new Date(nowUTC.getTime() + istOffset);

        // Start of today in IST (00:00:00)
        const todayISTStart = new Date(istNow);
        todayISTStart.setUTCHours(0, 0, 0, 0);

        // End of today in IST (23:59:59.999)
        const todayISTEnd = new Date(todayISTStart);
        todayISTEnd.setUTCHours(23, 59, 59, 999);

        // Convert to UTC for query
        const todayUTCStart = new Date(todayISTStart.getTime() - istOffset);
        const todayUTCEnd = new Date(todayISTEnd.getTime() - istOffset);

        // Check if revelation already exists for today (IST)
        const exists = await DailyNumber.findOne({
            city: cityId,
            date: {
                $gte: todayUTCStart,
                $lte: todayUTCEnd
            }
        });

        if (exists) {
            return res.status(400).json({ message: 'Revelation already exists for today' });
        }

        // Create new revelation with current time (stored as UTC)
        const newRevelation = await DailyNumber.create({
            city: cityId,
            number,
            date: new Date() // Will be stored in UTC
        });

        res.status(201).json(newRevelation);
    } catch (error) {
        console.error("Error in addNewNumber:", error);
        res.status(400).json({
            message: 'Error creating revelation',
            error: error.message
        });
    }
}