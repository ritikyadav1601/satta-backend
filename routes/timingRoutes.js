import express from 'express';
import TimingSection from '../models/TimingSection';
import authMiddleware from '../middleware/auth';

const router = express.Router();

// Get section data
router.get('/:type', async (req, res) => {
    try {
        const section = await TimingSection.findOne({
            sectionType: req.params.type,
            isActive: true
        }).select('-__v');

        if (!section) {
            return res.status(404).json({
                success: false,
                message: 'Section not found'
            });
        }

        res.json({ success: true, data: section });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
});

// Update section (Admin only)
router.put('/:type', authMiddleware, async (req, res) => {
    try {
        const { items, isActive, title } = req.body;

        const updateData = {
            items,
            updatedBy: req.user.id,
            isActive: isActive !== undefined ? isActive : true
        };
        if (title) updateData.title = title;

        const section = await TimingSection.findOneAndUpdate(
            { sectionType: req.params.type },
            updateData,
            { new: true, upsert: true }
        );

        res.json({
            success: true,
            message: 'Section updated successfully',
            data: section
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