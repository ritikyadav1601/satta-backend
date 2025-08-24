import connectDB from "../config/db.js";
import DailyNumber from "../models/DailyNumber.js";

// ✅ Get IST day range in UTC
function getISTDayRange() {
    // Current IST date/time
    const nowIST = new Date(
        new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" })
    );

    // Start of IST game day (18:00 IST)
    const startIST = new Date(nowIST);
    startIST.setHours(18, 0, 0, 0);

    // If current time is before 18:00, shift start to yesterday 18:00
    if (nowIST < startIST) {
        startIST.setDate(startIST.getDate() - 1);
    }

    // End of IST game day = start + 24h - 1ms
    const endIST = new Date(startIST);
    endIST.setDate(endIST.getDate() + 1);
    endIST.setMilliseconds(endIST.getMilliseconds() - 1);

    // ✅ Convert IST → UTC correctly
    const startUTC = new Date(startIST.getTime() - (5.5 * 60 * 60 * 1000));
    const endUTC = new Date(endIST.getTime() - (5.5 * 60 * 60 * 1000));

    return { start: startUTC, end: endUTC };
}

// ✅ GET Today's Numbers (IST-based game day: 18:00 → 17:59)
export async function getTodayNumbers(req, res) {
    await connectDB();

    try {
        const { start, end } = getISTDayRange();

        const revelations = await DailyNumber.find({
            date: { $gte: start, $lte: end }
        }).populate('city', 'name revelationTime revelationOrder');

        res.status(200).json(revelations);
    } catch (error) {
        console.error("Error fetching today's revelations:", error);
        res.status(500).json({ message: "Error fetching today's revelations" });
    }
}

// ✅ POST New Number (with IST day check)
export async function addNewNumber(req, res) {
    await connectDB();

    if (req.method !== 'POST') {
        return res.status(405).json({ message: "Method not allowed" });
    }

    try {
        const { cityId, number } = req.body;

        // Get IST day boundaries in UTC
        const { start: todayUTCStart, end: todayUTCEnd } = getISTDayRange();

        // Check if already exists
        const exists = await DailyNumber.findOne({
            city: cityId,
            date: {
                $gte: todayUTCStart,
                $lte: todayUTCEnd
            }
        });

        if (exists) {
            return res.status(400).json({ message: "Revelation already exists for today" });
        }

        // ✅ Save IST as UTC
        const nowUTC = new Date();

        const newRevelation = await DailyNumber.create({
            city: cityId,
            number,
            date: nowUTC
        });

        res.status(201).json(newRevelation);
    } catch (error) {
        console.error("Error in addNewNumber:", error);
        res.status(400).json({
            message: "Error creating revelation",
            error: error.message
        });
    }
}
