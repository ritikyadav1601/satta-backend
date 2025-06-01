import mongoose from 'mongoose';

const timingSectionSchema = new mongoose.Schema({
    sectionName: {
        type: String,
        required: true,
        enum: ['main', 'secondary', 'tertiary', 'quaternary'
        ],
        unique: true
    },
    content: {
        type: [String],
        required: true
    },
    updatedAt: {
        type: Date,
        default: Date.now
    }
});

export default mongoose.model('TimingSection', timingSectionSchema);