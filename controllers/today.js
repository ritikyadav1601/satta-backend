// controllers/today.js
import connectDB from "../config/db.js";
import DailyNumber from "../models/DailyNumber.js";

// Helper function to get date without time
function getDateOnly(date = new Date()) {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

// Helper function to get yesterday's date
function getYesterdayDate() {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    return getDateOnly(yesterday);
}

// GET Today's Numbers
export async function getTodayNumbers(req, res) {
    await connectDB();

    try {
        const today = getDateOnly();
        
        const revelations = await DailyNumber.find({
            date: today
        }).populate('city', 'name revelationOrder');

        res.status(200).json(revelations);
    } catch (error) {
        console.error("Error fetching today's revelations:", error);
        res.status(500).json({ message: "Error fetching today's revelations" });
    }
}

// POST New Number
export async function addNewNumber(req, res) {
    await connectDB();

    try {
        const { cityId, number } = req.body;
        const today = getDateOnly();

        // Check if already exists for today
        const exists = await DailyNumber.findOne({
            city: cityId,
            date: today
        });

        if (exists) {
            return res.status(400).json({ message: "Number already exists for today" });
        }

        const newRevelation = await DailyNumber.create({
            city: cityId,
            number,
            date: today
        });

        const populatedRevelation = await DailyNumber.findById(newRevelation._id)
            .populate('city', 'name revelationOrder');

        res.status(201).json(populatedRevelation);
    } catch (error) {
        console.error("Error in addNewNumber:", error);
        res.status(400).json({
            message: "Error creating revelation",
            error: error.message
        });
    }
}

// GET Numbers by specific date
export async function getNumbersByDate(req, res) {
    await connectDB();

    try {
        const { date } = req.query;
        
        if (!date) {
            return res.status(400).json({ message: 'Date is required (YYYY-MM-DD format)' });
        }

        // Parse the date string to create a date object
        const [year, month, day] = date.split('-').map(Number);
        const queryDate = new Date(year, month - 1, day);

        const revelations = await DailyNumber.find({
            date: queryDate
        }).populate('city', 'name revelationOrder');

        res.status(200).json(revelations);
    } catch (error) {
        console.error("Error fetching numbers by date:", error);
        res.status(500).json({ message: "Error fetching numbers by date" });
    }
}