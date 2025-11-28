import mongoose from 'mongoose';

const GalleryItemSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    imageUrl: { type: String, required: true },
    description: String,
    category: { type: String, default: 'image' }
  },
  { timestamps: true }
);

export default mongoose.model('GalleryItem', GalleryItemSchema);
