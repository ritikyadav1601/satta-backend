import connectDB from "../config/db.js";
import DailyNumber from "../models/DailyNumber.js";

export async function getTodayNumbers(req, res) {
    await connectDB();

    try {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const revelations = await DailyNumber.find({
            date: { $gte: today }
        }).populate('city', 'name revelationTime revelationOrder');

        res.status(200).json(revelations);
    } catch (error) {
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

        // Check if revelation already exists for today
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const exists = await DailyNumber.findOne({
            city: cityId,
            date: { $gte: today }
        });

        if (exists) {
            return res.status(400).json({ message: 'Revelation already exists for today' });
        }

        const newRevelation = await DailyNumber.create({
            city: cityId,
            number,
            date: today
        });

        res.status(201).json(newRevelation);
    } catch (error) {
        console.log(error)
        res.status(400).json({ message: 'Error creating revelation', error: error });
    }
}