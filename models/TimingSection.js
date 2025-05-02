import mongoose from 'mongoose';

const timingSectionSchema = new mongoose.Schema({
    sectionType: {
        type: String,
        required: true,
        enum: ['timing', 'information'],
        unique: true
    },
    title: {
        type: String,
        default: ''
    },
    items: {
        type: [String],
        required: true
    },
    isActive: {
        type: Boolean,
        default: true
    },
    updatedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }
}, {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
});

export default mongoose.models.TimingSection || mongoose.model('TimingSection', timingSectionSchema);