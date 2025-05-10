import connectDB from "../config/db.js";
import DailyNumber from "../models/DailyNumber.js";
import City from '../models/City.js';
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

        // Get current date in IST
        const now = new Date();
        const utcNow = now.getTime() + now.getTimezoneOffset() * 60000;
        const istNow = new Date(utcNow + (5.5 * 3600000));
        const todayIST = new Date(istNow);
        todayIST.setHours(0, 0, 0, 0);

        // Convert back to UTC for database query
        const todayUTC = new Date(todayIST.getTime() - (5.5 * 3600000));

        // Check if revelation already exists for today
        const exists = await DailyNumber.findOne({
            city: cityId,
            date: { $gte: todayUTC }
        });

        if (exists) {
            return res.status(400).json({ message: 'Revelation already exists for today' });
        }

        // Get city to set revelation time
        const city = await City.findById(cityId);
        if (!city) {
            return res.status(404).json({ message: 'City not found' });
        }

        const [hours, minutes] = city.revelationTime.split(':');
        const revealedAt = new Date(todayIST);
        revealedAt.setHours(parseInt(hours), parseInt(minutes), 0, 0);

        const newRevelation = await DailyNumber.create({
            city: cityId,
            number,
            date: todayUTC,
            revealedAt: new Date(revealedAt.getTime() - (5.5 * 3600000)) // Store in UTC
        });

        res.status(201).json(newRevelation);
    } catch (error) {
        console.error(error);
        res.status(400).json({ message: 'Error creating revelation', error: error });
    }
}