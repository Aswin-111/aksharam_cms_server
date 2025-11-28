import mongoose from 'mongoose';

const ExhibitionSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    status: { type: String, enum: ['upcoming', 'in_progress', 'finished'], default: 'upcoming' },
    startDate: Date,
    endDate: Date,
    description: String,
    bannerImage: String
  },
  { timestamps: true }
);

export default mongoose.model('Exhibition', ExhibitionSchema);
