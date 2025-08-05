import mongoose, { Document } from 'mongoose';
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
declare const _default: mongoose.Model<IItem, {}, {}, {}, mongoose.Document<unknown, {}, IItem, {}, {}> & IItem & Required<{
    _id: mongoose.Types.ObjectId;
}> & {
    __v: number;
}, any>;
export default _default;
//# sourceMappingURL=Item.d.ts.map