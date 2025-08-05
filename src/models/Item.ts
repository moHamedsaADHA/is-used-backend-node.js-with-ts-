import mongoose, { Document, Schema } from 'mongoose';

export interface IItem extends Document {
  _id: mongoose.Types.ObjectId;
  title: string;
  description: string;
  price: number;
  condition: 'new' | 'like-new' | 'good' | 'fair' | 'poor';
  category: mongoose.Types.ObjectId;
  images: string[];
  seller: mongoose.Types.ObjectId;
  buyer?: mongoose.Types.ObjectId;
  status: 'available' | 'sold' | 'reserved';
  location: string;
  tags: string[];
  views: number;
  isFeatured: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const itemSchema = new Schema<IItem>(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      maxlength: [100, 'Title cannot exceed 100 characters']
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      maxlength: [1000, 'Description cannot exceed 1000 characters']
    },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: [0, 'Price cannot be negative']
    },
    condition: {
      type: String,
      enum: ['new', 'like-new', 'good', 'fair', 'poor'],
      required: [true, 'Condition is required']
    },
    category: {
      type: Schema.Types.ObjectId,
      ref: 'Category',
      required: [true, 'Category is required']
    },
    images: [{
      type: String
    }],
    seller: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Seller is required']
    },
    buyer: {
      type: Schema.Types.ObjectId,
      ref: 'User'
    },
    status: {
      type: String,
      enum: ['available', 'sold', 'reserved'],
      default: 'available'
    },
    location: {
      type: String,
      required: [true, 'Location is required'],
      trim: true
    },
    tags: [{
      type: String,
      trim: true,
      lowercase: true
    }],
    views: {
      type: Number,
      default: 0
    },
    isFeatured: {
      type: Boolean,
      default: false
    }
  },
  {
    timestamps: true
  }
);

// Index for search functionality
itemSchema.index({ title: 'text', description: 'text', tags: 'text' });
itemSchema.index({ category: 1, status: 1 });
itemSchema.index({ seller: 1 });
itemSchema.index({ buyer: 1 });

export default mongoose.model<IItem>('Item', itemSchema);
