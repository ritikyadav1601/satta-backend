import connectDB from "../config/db.js";
import DailyNumber from "../models/DailyNumber.js";

// ✅ IST-aware Day Range Function (fixed)
function getISTDayRange() {
    // Get current date/time in IST
    const nowIST = new Date(new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" }));

    // Start of IST day (00:00:00.000 IST)
    const istStart = new Date(nowIST);
    istStart.setHours(0, 0, 0, 0);

    // End of IST day (23:59:59.999 IST)
    const istEnd = new Date(istStart);
    istEnd.setHours(23, 59, 59, 999);

    // Convert IST times to UTC for MongoDB
    const startUTC = new Date(istStart.toLocaleString("en-US", { timeZone: "UTC" }));
    const endUTC = new Date(istEnd.toLocaleString("en-US", { timeZone: "UTC" }));


    return { start: startUTC, end: endUTC };
}

// ✅ GET Today's Numbers (IST-based)
export async function getTodayNumbers(req, res) {
    await connectDB();

    try {
        const { start, end } = getISTDayRange();

        const revelations = await DailyNumber.find({
            date: {
                $gte: start,
                $lte: end
            }
        }).populate('city', 'name revelationTime revelationOrder');

        res.status(200).json(revelations);
    } catch (error) {
        console.error("Error fetching today's revelations:", error);
        res.status(500).json({ message: 'Error fetching today\'s revelations' });
    }
}

// ✅ POST New Number (with IST day check)
export async function addNewNumber(req, res) {
    await connectDB();

    if (req.method !== 'POST') {
        return res.status(405).json({ message: 'Method not allowed' });
    }

    try {
        const { cityId, number } = req.body;

        // Get IST-based boundaries in UTC
        const { start: todayUTCStart, end: todayUTCEnd } = getISTDayRange();

        // Check if a number already exists for today's IST day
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

        // Use current IST time, convert to UTC, and store that
        const nowIST = new Date(new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" }));
        const nowUTC = new Date(nowIST.toLocaleString("en-US", { timeZone: "UTC" }));

        const newRevelation = await DailyNumber.create({
            city: cityId,
            number,
            date: nowUTC // this is IST time stored as correct UTC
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
