import connectDB from "../config/db.js";
import DailyNumber from "../models/DailyNumber.js";

// ✅ Get IST day range in UTC
function getISTDayRange() {
    // Current IST date/time
    const nowIST = new Date(
        new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" })
    );

    // Start of IST day (00:00:00 IST)
    const istStart = new Date(nowIST);
    istStart.setHours(0, 0, 0, 0);

    // End of IST day (23:59:59 IST)
    const istEnd = new Date(nowIST);
    istEnd.setHours(23, 59, 59, 999);

    // ✅ Convert IST → UTC correctly
    const startUTC = new Date(istStart.getTime() - (5.5 * 60 * 60 * 1000));
    const endUTC = new Date(istEnd.getTime() - (5.5 * 60 * 60 * 1000));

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
