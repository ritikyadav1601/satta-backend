// import City from '../../../models/City';
// import dbConnect from '../../../utils/dbConnect';

import City from "../models/City.js";
import TimingSection from "../models/TimingSection.js";

export default async function handler(req, res) {
    try {
        const cities = await City.find({ isActive: true })
            .sort({ revelationOrder: 1 });
        res.status(200).json(cities);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching cities' });
    }
}



// Get all timing sections
export const getAllSections = async (req, res) => {
    try {
        const sections = await TimingSection.find();
        res.status(200).json({
            success: true,
            data: sections
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// Get section by ID
export const getSectionById = async (req, res) => {
    console.log("api called")
    try {
        const section = await TimingSection.find();
        if (!section) {
            return res.status(404).json({
                success: false,
                message: 'Section not found'
            });
        }
        res.status(200).json({
            success: true,
            data: section
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// Update section content
export const updateSection = async (req, res) => {
    try {
        // Try to update existing section
        let section = await TimingSection.findByIdAndUpdate(
            req.params.id,
            { content: req.body.content },
            { new: true, runValidators: true }
        );

        // If section doesn't exist, create it
        if (!section) {
            section = await TimingSection.create({
                _id: req.params.id,
                sectionName: req.body.sectionName || (req.params.id === 'main' ? 'main' : 'secondary'),
                content: req.body.content
            });
            return res.status(201).json({
                success: true,
                message: 'Section created successfully',
                data: section
            });
        }

        res.status(200).json({
            success: true,
            data: section
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

export const initializeSections = async () => {
    try {
        // Check if all sections exist
        const sections = await TimingSection.find();
        const existingSections = sections.map(s => s.sectionName);

        const sectionDefinitions = [
            {
                sectionName: 'main',
                content: [
                    "👉 सीधे सट्टा कंपनी का No 1 खाईवाल-- ",
                    "♕♕ RAMAN BHAI KHAIWAL ♕♕",
                    "⏰शिव गंगा ------------------ 12:15",
                ]
            },
            {
                sectionName: 'secondary',
                content: [
                    "🙏🏿नमस्कार साथियो 🙏🏿 ",
                    "अपनी गेम का रिजल्ट हमारी web साइट पर लगवाने के लिए संपर्क करें।",
                ]
            },
            {
                sectionName: 'tertiary',
                content: [
                    "Tertiary section content line 1",
                    "Tertiary section content line 2",
                ]
            },
            {
                sectionName: 'quaternary',
                content: [
                    "Quaternary section content line 1",
                    "Quaternary section content line 2",
                ]
            }
        ];

        for (const definition of sectionDefinitions) {
            if (!existingSections.includes(definition.sectionName)) {
                await TimingSection.create(definition);
                console.log(`${definition.sectionName} section initialized`);
            } else {
                console.log(`${definition.sectionName} section already exists`);
            }
        }

    } catch (error) {
        console.error('Error initializing sections:', error);
        throw error;
    }
};