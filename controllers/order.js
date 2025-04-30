// import City from '../../../models/City';
// import dbConnect from '../../../utils/dbConnect';

import City from "../models/City.js";

export default async function handler(req, res) {
    try {
        const cities = await City.find({ isActive: true })
            .sort({ revelationOrder: 1 });
        res.status(200).json(cities);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching cities' });
    }
}