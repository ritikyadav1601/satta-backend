import express from 'express';
import City from '../models/City.js';
import { addNewNumber, getTodayNumbers, getNumbersByDate } from '../controllers/today.js';
import DailyNumber from '../models/DailyNumber.js';

const router = express.Router();

// Helper function to get date without time
function getDateOnly(date = new Date()) {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

// Add new city (removed time-related fields)
router.post('/', async (req, res) => {
    try {
        const { name, revelationOrder } = req.body;

        // Validate required fields
        if (!name || !revelationOrder) {
            return res.status(400).json({
                success: false,
                message: 'Name and revelationOrder are required'
            });
        }

        // Create new city
        const newCity = await City.create({
            name,
            revelationOrder
        });

        res.status(201).json({
            success: true,
            data: newCity
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(400).json({
                success: false,
                message: 'City name or revelation order already exists'
            });
        }
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
});

// Get all cities
router.get('/', async (req, res) => {
    try {
        const cities = await City.find().sort({ revelationOrder: 1 });
        res.status(200).json({
            success: true,
            count: cities.length,
            data: cities
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
});

// Delete city
router.delete('/:id', async (req, res) => {
    try {
        const cityId = req.params.id;

        // First delete all numbers associated with this city
        await DailyNumber.deleteMany({ city: cityId });

        // Then delete the city
        const deletedCity = await City.findByIdAndDelete(cityId);

        if (!deletedCity) {
            return res.status(404).json({
                success: false,
                message: 'City not found'
            });
        }

        res.status(200).json({
            success: true,
            message: 'City and its numbers deleted successfully'
        });

    } catch (error) {
        console.log(error)
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
});

// Update city (removed time-related fields)
router.put('/:id', async (req, res) => {
    try {
        const { name, revelationOrder, isActive } = req.body;
        const cityId = req.params.id;

        // Validate required fields
        if (!name || !revelationOrder) {
            return res.status(400).json({
                success: false,
                message: 'Name and revelationOrder are required'
            });
        }

        const updatedCity = await City.findByIdAndUpdate(
            cityId,
            {
                name,
                revelationOrder,
                isActive: isActive !== undefined ? isActive : true
            },
            { new: true, runValidators: true }
        );

        if (!updatedCity) {
            return res.status(404).json({
                success: false,
                message: 'City not found'
            });
        }

        res.status(200).json({
            success: true,
            data: updatedCity
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(400).json({
                success: false,
                message: 'City name or revelation order already exists'
            });
        }
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
});

// Get today's results
router.get("/today-result", getTodayNumbers);

// Add number for today
router.post("/add-number", addNewNumber);

// Update number for today
router.put('/update-number/:id', async (req, res) => {
    try {
        const { number } = req.body;
        const revelationId = req.params.id;

        const updatedRevelation = await DailyNumber.findByIdAndUpdate(
            revelationId,
            { number },
            { new: true }
        ).populate('city');

        if (!updatedRevelation) {
            return res.status(404).json({
                success: false,
                message: 'Revelation not found'
            });
        }

        res.status(200).json({
            success: true,
            data: updatedRevelation
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
});

// Delete number
router.delete('/delete-number/:id', async (req, res) => {
    try {
        const revelationId = req.params.id;

        const deletedRevelation = await DailyNumber.findByIdAndDelete(revelationId);

        if (!deletedRevelation) {
            return res.status(404).json({
                success: false,
                message: 'Revelation not found'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Number deleted successfully'
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
});

// Get results by date
router.get('/result-by-date', getNumbersByDate);

// Get today and yesterday results comparison
router.get("/results-comparison", async (req, res) => {
    try {
        const cities = await City.find({ isActive: true }).sort({ revelationOrder: 1 });

        const today = getDateOnly();
        const yesterday = new Date(today);
        yesterday.setDate(yesterday.getDate() - 1);

        // Fetch revelations
        const todayResults = await DailyNumber.find({ date: today });
        const yesterdayResults = await DailyNumber.find({ date: yesterday });

        // Build response
        const response = cities.map((city) => {
            const todayResult = todayResults.find((r) => r.city.toString() === city._id.toString());
            const yesterdayResult = yesterdayResults.find((r) => r.city.toString() === city._id.toString());

            return {
                cityId: city._id,
                cityName: city.name,
                revelationOrder: city.revelationOrder,
                yesterdayNumber: yesterdayResult ? yesterdayResult.number : "XX",
                todayNumber: todayResult ? todayResult.number : "XX",
            };
        });

        res.json(response);
    } catch (err) {
        console.error("Error in /results-comparison:", err);
        res.status(500).json({ error: "Internal server error" });
    }
});

// Get today's results
router.get("/daily-results", async (req, res) => {
    try {
        const cities = await City.find({ isActive: true }).sort({ revelationOrder: 1 });
        const today = getDateOnly();

        const results = await DailyNumber.find({ date: today });

        const response = cities.map((city) => {
            const revelation = results.find((r) => r.city.toString() === city._id.toString());

            return {
                cityId: city._id,
                cityName: city.name,
                revelationOrder: city.revelationOrder,
                number: revelation ? revelation.number : "XX",
            };
        });

        res.json(response);
    } catch (err) {
        console.error("Error in /daily-results:", err);
        res.status(500).json({ error: "Internal server error" });
    }
});

// Get current month's results for all cities
router.get('/monthly-results', async (req, res) => {
    try {
        const today = new Date();
        const currentMonth = today.getMonth();
        const currentYear = today.getFullYear();
        const daysInMonth = today.getDate();

        // Get all active cities sorted by revelationOrder
        const cities = await City.find({ isActive: true })
            .sort({ revelationOrder: 1 })
            .select('name _id');

        // Calculate date range for the current month up to today
        const startDate = new Date(currentYear, currentMonth, 1);
        const endDate = new Date(currentYear, currentMonth, daysInMonth);

        // Get all results for this time period
        const results = await DailyNumber.find({
            date: { $gte: startDate, $lte: endDate }
        }).populate('city', 'name');

        // Create a nested map: date -> cityId -> number
        const resultsMap = new Map();

        results.forEach(result => {
            const dateKey = `${result.date.getDate().toString().padStart(2, '0')}-${(currentMonth + 1).toString().padStart(2, '0')}`;
            if (!resultsMap.has(dateKey)) {
                resultsMap.set(dateKey, new Map());
            }
            resultsMap.get(dateKey).set(result.city._id.toString(), result.number);
        });

        // Prepare response data
        const dates = [];
        for (let day = 1; day <= daysInMonth; day++) {
            const monthAbbr = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'][currentMonth];
            dates.push(`${day.toString().padStart(2, '0')}-${monthAbbr}`);
        }

        const responseData = {
            cities: cities.map(city => ({
                id: city._id,
                name: city.name
            })),
            dates,
            data: dates.map(date => {
                const dateKey = date.split('-')[0] + '-' + (currentMonth + 1).toString().padStart(2, '0');
                const dayResults = resultsMap.get(dateKey) || new Map();
                return {
                    date,
                    values: cities.map(city => ({
                        cityId: city._id,
                        value: dayResults.has(city._id.toString()) ? dayResults.get(city._id.toString()) : '-'
                    }))
                };
            })
        };

        res.status(200).json({
            success: true,
            data: responseData
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
});

// Get yearly results by city name
router.get('/yearly-results/:cityName', async (req, res) => {
    try {
        let { cityName } = req.params;
        cityName = cityName.replace(/-/g, ' ');

        const year = req.query.year || new Date().getFullYear();

        // Validate city exists (case-insensitive search)
        const city = await City.findOne({
            name: { $regex: new RegExp(`^${cityName.trim()}$`, 'i') }
        });

        if (!city) {
            return res.status(404).json({
                success: false,
                message: 'City not found',
                receivedCity: cityName
            });
        }

        // Get all results for this city in the specified year
        const startDate = new Date(year, 0, 1);
        const endDate = new Date(year, 11, 31);

        const results = await DailyNumber.find({
            city: city._id,
            date: { $gte: startDate, $lte: endDate }
        }).sort({ date: 1 });

        // Create a map: month -> day -> number
        const resultsMap = Array(12).fill().map(() => ({}));

        results.forEach(result => {
            const month = result.date.getMonth();
            const day = result.date.getDate();
            resultsMap[month][day] = result.number !== undefined ? result.number : null;
        });

        const responseData = {
            city: city.name,
            formattedCity: cityName.toLowerCase().replace(/\s+/g, '-'),
            year: parseInt(year),
            months: ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'],
            daysInMonths: [
                31,
                (year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0)) ? 29 : 28,
                31, 30, 31, 30, 31, 31, 30, 31, 30, 31
            ],
            data: resultsMap
        };

        res.status(200).json({
            success: true,
            data: responseData
        });

    } catch (error) {
        console.error('Yearly results error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while processing yearly results',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
});

// Bulk add historical data
router.post('/bulk-add-historical', async (req, res) => {
    try {
        const { cityId, year, data } = req.body;

        // Validate city exists
        const city = await City.findById(cityId);
        if (!city) {
            return res.status(404).json({
                success: false,
                message: 'City not found'
            });
        }

        // Prepare bulk operations
        const bulkOps = [];
        const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];

        months.forEach((month, monthIndex) => {
            const monthData = data[month];
            if (monthData) {
                Object.entries(monthData).forEach(([day, number]) => {
                    const dayInt = parseInt(day);
                    const date = new Date(year, monthIndex, dayInt);

                    // Only add if number is valid (0-99)
                    if (number >= 0 && number <= 99) {
                        bulkOps.push({
                            updateOne: {
                                filter: {
                                    city: city._id,
                                    date: date
                                },
                                update: {
                                    $set: { number: number }
                                },
                                upsert: true
                            }
                        });
                    }
                });
            }
        });

        // Execute bulk operation if we have updates
        let result = { modifiedCount: 0, upsertedCount: 0 };
        if (bulkOps.length > 0) {
            result = await DailyNumber.bulkWrite(bulkOps);
        }

        res.status(200).json({
            success: true,
            message: `Processed ${bulkOps.length} records`,
            data: {
                city: city.name,
                year: year,
                recordsUpdated: bulkOps.length,
                details: result
            }
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
});

export default router;