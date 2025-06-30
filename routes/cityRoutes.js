import express from 'express';
import City from '../models/City.js';
import { addNewNumber, getTodayNumbers } from '../controllers/today.js';
import DailyNumber from '../models/DailyNumber.js';

const router = express.Router();

// Add new city
router.post('/', async (req, res) => {
    try {
        const { name, revelationTime, revelationOrder } = req.body;

        // Validate required fields
        if (!name || !revelationTime || !revelationOrder) {
            return res.status(400).json({
                success: false,
                message: 'Name, revelationTime and revelationOrder are required'
            });
        }

        // Create new city
        const newCity = await City.create({
            name,
            revelationTime,
            revelationOrder
        });

        res.status(201).json({
            success: true,
            data: newCity
        });

    } catch (error) {
        if (error.code === 11000) {
            // Duplicate key error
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

// delete the city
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

// PUT endpoint to update a city
router.put('/:id', async (req, res) => {
    try {
        const { name, revelationTime, revelationOrder, isActive } = req.body;
        const cityId = req.params.id;

        // Validate required fields
        if (!name || !revelationTime || !revelationOrder) {
            return res.status(400).json({
                success: false,
                message: 'Name, revelationTime and revelationOrder are required'
            });
        }

        const updatedCity = await City.findByIdAndUpdate(
            cityId,
            {
                name,
                revelationTime,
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

router.get("/today-result", getTodayNumbers);

router.post("/add-number", addNewNumber);

router.put('/update-number/:id', async (req, res) => {
    try {
        const { number } = req.body;
        const revelationId = req.params.id;
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const updatedRevelation = await DailyNumber.findOneAndUpdate(
            {
                _id: revelationId,
                date: { $gte: today }
            },
            { number },
            { new: true }
        ).populate('city');

        if (!updatedRevelation) {
            return res.status(404).json({
                success: false,
                message: 'Revelation not found or not from today'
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
router.delete('/delete-number/:id', async (req, res) => {
    try {
        const revelationId = req.params.id;
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const deletedRevelation = await DailyNumber.findOneAndDelete({
            _id: revelationId,
            date: { $gte: today }
        });

        if (!deletedRevelation) {
            return res.status(404).json({
                success: false,
                message: 'Revelation not found or not from today'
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

router.get('/result-by-date', async (req, res) => {
    try {
        const { date, city } = req.query;

        if (!date) {
            return res.status(400).json({
                success: false,
                message: 'Date parameter is required'
            });
        }

        // Convert input date to IST day range in UTC
        const [year, month, day] = date.split('-').map(Number);
        const istOffset = 5.5 * 60 * 60 * 1000; // IST is UTC+5:30

        // Create start of day in IST (00:00:00)
        const istStart = new Date(Date.UTC(year, month - 1, day, 0, 0, 0));

        // Create end of day in IST (23:59:59.999)
        const istEnd = new Date(Date.UTC(year, month - 1, day, 23, 59, 59, 999));

        // Convert to UTC for querying
        const startDate = new Date(istStart.getTime() - istOffset);
        const endDate = new Date(istEnd.getTime() - istOffset);

        // Find all results for the specified IST date
        const results = await DailyNumber.find({
            date: {
                $gte: startDate,
                $lte: endDate
            }
        }).populate('city');

        // If city parameter is provided, filter results (case-insensitive)
        let filteredResults = results;
        if (city) {
            filteredResults = results.filter(r =>
                r.city.name.toLowerCase() === city.toLowerCase()
            );
        }

        res.status(200).json(filteredResults);

    } catch (error) {
        console.error('Error in result-by-date:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
});

// ------ get today and yesterday results
router.get('/results-comparison', async (req, res) => {
    try {
        const cities = await City.find({ isActive: true }).sort({ revelationOrder: 1 });

        // Current time in IST
        const nowUTC = new Date();
        const istOffset = 5.5 * 60 * 60 * 1000; // IST is UTC+5:30
        const nowIST = new Date(nowUTC.getTime() + istOffset);

        // Calculate IST date boundaries
        const todayISTStart = new Date(nowIST);
        todayISTStart.setUTCHours(0, 0, 0, 0);

        const todayISTEnd = new Date(todayISTStart);
        todayISTEnd.setUTCHours(23, 59, 59, 999);

        const yesterdayISTStart = new Date(todayISTStart);
        yesterdayISTStart.setUTCDate(yesterdayISTStart.getUTCDate() - 1);

        const yesterdayISTEnd = new Date(todayISTEnd);
        yesterdayISTEnd.setUTCDate(yesterdayISTEnd.getUTCDate() - 1);

        // Convert to UTC for DB queries
        const todayUTCStart = new Date(todayISTStart.getTime() - istOffset);
        const todayUTCEnd = new Date(todayISTEnd.getTime() - istOffset);
        const yesterdayUTCStart = new Date(yesterdayISTStart.getTime() - istOffset);
        const yesterdayUTCEnd = new Date(yesterdayISTEnd.getTime() - istOffset);

        // Fetch results
        const [yesterdayResults, todayResults] = await Promise.all([
            DailyNumber.find({
                date: { $gte: yesterdayUTCStart, $lte: yesterdayUTCEnd }
            }).populate('city'),
            DailyNumber.find({
                date: { $gte: todayUTCStart, $lte: todayUTCEnd }
            }).populate('city')
        ]);

        // Helper to format time
        const formatTime12Hour = (time24) => {
            const [hours, minutes] = time24.split(':');
            const hour = parseInt(hours);
            const ampm = hour >= 12 ? 'PM' : 'AM';
            const hour12 = hour % 12 || 12;
            return `${hour12}:${minutes} ${ampm}`;
        };

        // Create maps
        const yesterdayMap = new Map();
        const todayMap = new Map();

        yesterdayResults.forEach(r => yesterdayMap.set(r.city._id.toString(), r.number));
        todayResults.forEach(r => todayMap.set(r.city._id.toString(), r.number));

        // Prepare response data with proper time handling
        const result = cities.map(city => {
            const cityId = city._id.toString();
            const [revHour, revMin] = city.revelationTime.split(':').map(Number);

            // Create revelation time in IST for today
            const revealTimeIST = new Date(todayISTStart);
            revealTimeIST.setUTCHours(revHour, revMin, 0, 0);

            // Check if today's revelation time has passed in IST
            const isRevealTimePassed = nowIST >= revealTimeIST;

            // For cities with late-night revelation times (like Gali)
            const isLateNightCity = revHour >= 21; // 9 PM or later

            let yesterdayCount = yesterdayMap.get(cityId) || '-';
            let todayCount = todayMap.get(cityId) || '-';
            let status = 'WAIT';

            // Special handling for late-night cities
            if (isLateNightCity) {
                // If we're before revelation time today, show yesterday's result as today's
                if (!isRevealTimePassed) {
                    todayCount = yesterdayMap.get(cityId) || '-';
                    yesterdayCount = '-';
                    status = todayCount !== '-' ? 'DECLARED' : 'WAIT';
                }
                // After revelation time, show today's result normally
                else {
                    todayCount = todayMap.get(cityId) || '-';
                    yesterdayCount = yesterdayMap.get(cityId) || '-';
                    status = todayCount !== '-' ? 'DECLARED' : 'WAIT';
                }
            }
            // Regular cities
            else {
                todayCount = isRevealTimePassed ? (todayMap.get(cityId) || '-') : '-';
                yesterdayCount = yesterdayMap.get(cityId) || '-';
                status = (isRevealTimePassed && todayCount !== '-') ? 'DECLARED' : 'WAIT';
            }

            return {
                id: city._id,
                name: city.name,
                time: formatTime12Hour(city.revelationTime),
                yesterdayCount,
                todayCount,
                status
            };
        });

        res.status(200).json({
            success: true,
            data: result
        });

    } catch (error) {
        console.error("Results comparison error:", error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
});



// Get current month's results for all cities
router.get('/monthly-results', async (req, res) => {
    try {
        // Get current date information
        const today = new Date();
        const currentMonth = today.getMonth() + 1;
        const currentYear = today.getFullYear();
        const daysInMonth = today.getDate();

        // Get all active cities sorted by revelationOrder
        const cities = await City.find({ isActive: true })
            .sort({ revelationOrder: 1 })
            .select('name _id');

        // Calculate date range for the current month up to today
        const startDate = new Date(currentYear, currentMonth - 1, 1);
        const endDate = new Date(currentYear, currentMonth - 1, daysInMonth);
        endDate.setHours(23, 59, 59, 999);

        // Get all results for this time period
        const results = await DailyNumber.find({
            date: {
                $gte: startDate,
                $lte: endDate
            }
        }).populate('city', 'name');

        // Create a nested map: date -> cityId -> number
        const resultsMap = new Map();

        results.forEach(result => {
            const dateKey = formatDateKey(result.date);
            if (!resultsMap.has(dateKey)) {
                resultsMap.set(dateKey, new Map());
            }
            resultsMap.get(dateKey).set(result.city._id.toString(), result.number);
        });

        // Prepare response data
        const dates = [];
        for (let day = 1; day <= daysInMonth; day++) {
            dates.push(formatDisplayDate(day, currentMonth));
        }

        const responseData = {
            cities: cities.map(city => ({
                id: city._id,
                name: city.name
            })),
            dates,
            data: dates.map(date => {
                const dateKey = date.split('-')[0] + '-' + currentMonth.toString().padStart(2, '0');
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
// Get yearly results for a specific city
// Get yearly results by city name

router.get('/yearly-results/:cityName', async (req, res) => {
    try {
        // Convert hyphens back to spaces in city name (e.g., "shri-ganesh" => "shri ganesh")
        let { cityName } = req.params;
        cityName = cityName.replace(/-/g, ' ');

        const year = req.query.year || new Date().getFullYear();

        // Validate city exists (case-insensitive search with trimmed whitespace)
        const city = await City.findOne({
            name: {
                $regex: new RegExp(`^${cityName.trim()}$`, 'i')
            }
        });

        if (!city) {
            return res.status(404).json({
                success: false,
                message: 'City not found',
                receivedCity: cityName,
                suggestion: 'Check for typos or verify the city exists'
            });
        }

        // Get all results for this city in the specified year
        const startDate = new Date(year, 0, 1); // Jan 1 of the year
        const endDate = new Date(year, 11, 31); // Dec 31 of the year
        endDate.setHours(23, 59, 59, 999);

        const results = await DailyNumber.find({
            city: city._id,
            date: {
                $gte: startDate,
                $lte: endDate
            }
        }).sort({ date: 1 }); // Sort by date ascending

        // Create a map: month -> day -> number
        const resultsMap = Array(12).fill().map(() => ({}));

        results.forEach(result => {
            const month = result.date.getMonth();
            const day = result.date.getDate();
            resultsMap[month][day] = result.number !== undefined ? result.number : null;
        });

        // Prepare response data with properly formatted city name
        const responseData = {
            city: city.name, // Returns the properly capitalized name from DB
            formattedCity: cityName.toLowerCase().replace(/\s+/g, '-'), // For frontend reference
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
// Bulk add historical data
// Update your existing bulk add endpoint to handle partial updates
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
                                    $set: {
                                        number: number,
                                        revealedAt: new Date(date.setHours(
                                            parseInt(city.revelationTime.split(':')[0]),
                                            parseInt(city.revelationTime.split(':')[1])
                                        ))
                                    }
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

// Helper functions
function formatDateKey(date) {
    const d = new Date(date);
    return `${d.getDate().toString().padStart(2, '0')}-${(d.getMonth() + 1).toString().padStart(2, '0')}`;
}

function formatDisplayDate(day, month) {
    const monthAbbr = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'][month - 1];
    return `${day.toString().padStart(2, '0')}-${monthAbbr}`;
}

// Helper function to format time in 12-hour format with AM/PM
function formatTime(time24) {
    const [hours, minutes] = time24.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const hour12 = hour % 12 || 12;
    return `${hour12}:${minutes} ${ampm}`;
}


export default router;