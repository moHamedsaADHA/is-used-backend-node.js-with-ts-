import { Request, Response } from 'express';
import Item from '../models/Item';
import User from '../models/User';
import Category from '../models/Category';
import { AuthRequest } from '../middleware/auth';
import emailService from '../utils/emailService';

export class ItemController {
  /**
   * Create a new item
   * POST /api/items
   */
  static async createItem(req: AuthRequest, res: Response): Promise<Response> {
    try {
      const { title, description, price, condition, category, images, location, tags } = req.body;

      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: 'User authentication required'
        });
      }

      // Validate required fields
      if (!title || !description || !price || !condition || !category || !location) {
        return res.status(400).json({
          success: false,
          message: 'Title, description, price, condition, category, and location are required'
        });
      }

      // Check if category exists
      const categoryExists = await Category.findById(category);
      if (!categoryExists) {
        return res.status(404).json({
          success: false,
          message: 'Category not found'
        });
      }

      // Check if user can sell (role must be seller or both)
      if (req.user.role === 'buyer') {
        return res.status(403).json({
          success: false,
          message: 'Only sellers can create items'
        });
      }

      const item = new Item({
        title: title.trim(),
        description: description.trim(),
        price: parseFloat(price),
        condition,
        category,
        images: images || [],
        seller: req.user._id,
        location: location.trim(),
        tags: tags ? tags.map((tag: string) => tag.trim().toLowerCase()) : []
      });

      await item.save();

      // Populate category and seller info
      await item.populate('category', 'name');
      await item.populate('seller', 'name email');

      return res.status(201).json({
        success: true,
        message: 'Item created successfully',
        data: { item }
      });

    } catch (error: any) {
      console.error('Create item error:', error);
      
      if (error.name === 'ValidationError') {
        const errors = Object.values(error.errors).map((err: any) => err.message);
        return res.status(400).json({
          success: false,
          message: 'Validation error',
          errors
        });
      }

      return res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }

  /**
   * Get all items
   * GET /api/items
   */
  static async getAllItems(req: Request, res: Response): Promise<Response> {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;
      const skip = (page - 1) * limit;
      const status = req.query.status as string;
      const condition = req.query.condition as string;
      const search = req.query.search as string;

      // Build filter object
      const filter: any = {};
      
      if (status && ['available', 'sold', 'reserved'].includes(status)) {
        filter.status = status;
      }
      
      if (condition && ['new', 'like-new', 'good', 'fair', 'poor'].includes(condition)) {
        filter.condition = condition;
      }

      // Add text search if provided
      if (search) {
        filter.$text = { $search: search };
      }

      const items = await Item.find(filter)
        .populate('category', 'name')
        .populate('seller', 'name email')
        .populate('buyer', 'name email')
        .skip(skip)
        .limit(limit)
        .sort({ createdAt: -1 });

      const total = await Item.countDocuments(filter);

      return res.status(200).json({
        success: true,
        data: {
          items,
          pagination: {
            current: page,
            pages: Math.ceil(total / limit),
            total
          }
        }
      });

    } catch (error: any) {
      console.error('Get all items error:', error);
      return res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }

  /**
   * Get item by ID
   * GET /api/items/:id
   */
  static async getItemById(req: Request, res: Response): Promise<Response> {
    try {
      const { id } = req.params;

      const item = await Item.findById(id)
        .populate('category', 'name description')
        .populate('seller', 'name email phone address')
        .populate('buyer', 'name email');

      if (!item) {
        return res.status(404).json({
          success: false,
          message: 'Item not found'
        });
      }

      // Increment views
      item.views += 1;
      await item.save();

      return res.status(200).json({
        success: true,
        data: { item }
      });

    } catch (error: any) {
      console.error('Get item by ID error:', error);
      return res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }

  /**
   * Update item
   * PUT /api/items/:id
   */
  static async updateItem(req: AuthRequest, res: Response): Promise<Response> {
    try {
      const { id } = req.params;
      const { title, description, price, condition, category, images, location, tags, isFeatured } = req.body;

      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: 'User authentication required'
        });
      }

      const item = await Item.findById(id);
      if (!item) {
        return res.status(404).json({
          success: false,
          message: 'Item not found'
        });
      }

      // Check if user owns the item
      if (item.seller.toString() !== req.user._id.toString()) {
        return res.status(403).json({
          success: false,
          message: 'You can only update your own items'
        });
      }

      // Check if item is sold (can't update sold items)
      if (item.status === 'sold') {
        return res.status(400).json({
          success: false,
          message: 'Cannot update sold items'
        });
      }

      // Update fields
      if (title) item.title = title.trim();
      if (description) item.description = description.trim();
      if (price) item.price = parseFloat(price);
      if (condition && ['new', 'like-new', 'good', 'fair', 'poor'].includes(condition)) {
        item.condition = condition;
      }
      if (category) {
        const categoryExists = await Category.findById(category);
        if (!categoryExists) {
          return res.status(404).json({
            success: false,
            message: 'Category not found'
          });
        }
        item.category = category;
      }
      if (images) item.images = images;
      if (location) item.location = location.trim();
      if (tags) item.tags = tags.map((tag: string) => tag.trim().toLowerCase());
      if (typeof isFeatured === 'boolean') item.isFeatured = isFeatured;

      await item.save();

      // Populate for response
      await item.populate('category', 'name');
      await item.populate('seller', 'name email');

      return res.status(200).json({
        success: true,
        message: 'Item updated successfully',
        data: { item }
      });

    } catch (error: any) {
      console.error('Update item error:', error);
      
      if (error.name === 'ValidationError') {
        const errors = Object.values(error.errors).map((err: any) => err.message);
        return res.status(400).json({
          success: false,
          message: 'Validation error',
          errors
        });
      }

      return res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }

  /**
   * Delete item
   * DELETE /api/items/:id
   */
  static async deleteItem(req: AuthRequest, res: Response): Promise<Response> {
    try {
      const { id } = req.params;

      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: 'User authentication required'
        });
      }

      const item = await Item.findById(id);
      if (!item) {
        return res.status(404).json({
          success: false,
          message: 'Item not found'
        });
      }

      // Check if user owns the item
      if (item.seller.toString() !== req.user._id.toString()) {
        return res.status(403).json({
          success: false,
          message: 'You can only delete your own items'
        });
      }

      await Item.findByIdAndDelete(id);

      return res.status(200).json({
        success: true,
        message: 'Item deleted successfully'
      });

    } catch (error: any) {
      console.error('Delete item error:', error);
      return res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }

  /**
   * Get items by category
   * GET /api/items/category/:categoryId
   */
  static async getItemsByCategory(req: Request, res: Response): Promise<Response> {
    try {
      const { categoryId } = req.params;
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;
      const skip = (page - 1) * limit;

      // Check if category exists
      const category = await Category.findById(categoryId);
      if (!category) {
        return res.status(404).json({
          success: false,
          message: 'Category not found'
        });
      }

      const items = await Item.find({ category: categoryId, status: 'available' })
        .populate('category', 'name')
        .populate('seller', 'name email')
        .skip(skip)
        .limit(limit)
        .sort({ createdAt: -1 });

      const total = await Item.countDocuments({ category: categoryId, status: 'available' });

      return res.status(200).json({
        success: true,
        data: {
          category: category.name,
          items,
          pagination: {
            current: page,
            pages: Math.ceil(total / limit),
            total
          }
        }
      });

    } catch (error: any) {
      console.error('Get items by category error:', error);
      return res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }

  /**
   * Mark item as sold to a user (seller action)
   * POST /api/items/:id/sell/:userId
   */
  static async sellItem(req: AuthRequest, res: Response): Promise<Response> {
    try {
      const { id, userId } = req.params;

      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: 'User authentication required'
        });
      }

      const item = await Item.findById(id).populate('seller', 'name email');
      if (!item) {
        return res.status(404).json({
          success: false,
          message: 'Item not found'
        });
      }

      // Check if user owns the item
      if (item.seller._id.toString() !== req.user._id.toString()) {
        return res.status(403).json({
          success: false,
          message: 'You can only sell your own items'
        });
      }

      // Check if item is available
      if (item.status !== 'available') {
        return res.status(400).json({
          success: false,
          message: 'Item is not available for sale'
        });
      }

      // Check if buyer exists
      const buyer = await User.findById(userId);
      if (!buyer) {
        return res.status(404).json({
          success: false,
          message: 'Buyer not found'
        });
      }

      // Check if buyer can buy (role must be buyer or both)
      if (buyer.role === 'seller') {
        return res.status(403).json({
          success: false,
          message: 'This user cannot buy items'
        });
      }

      // Update item
      item.buyer = buyer._id;
      item.status = 'sold';
      await item.save();

      // Send notification emails
      try {
        await item.populate('seller', 'name email');
        
        await emailService.sendItemSoldNotification(
          (item.seller as any).email,
          (item.seller as any).name,
          item.title,
          buyer.name
        );

        await emailService.sendPurchaseConfirmation(
          buyer.email,
          buyer.name,
          item.title,
          (item.seller as any).name
        );
      } catch (emailError) {
        console.error('Failed to send notification emails:', emailError);
      }

      return res.status(200).json({
        success: true,
        message: 'Item sold successfully',
        data: {
          item,
          buyer: {
            id: buyer._id,
            name: buyer.name,
            email: buyer.email
          }
        }
      });

    } catch (error: any) {
      console.error('Sell item error:', error);
      return res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }

  /**
   * Express interest in buying an item (buyer action)
   * POST /api/items/:id/buy/:userId
   */
  static async buyItem(req: AuthRequest, res: Response): Promise<Response> {
    try {
      const { id, userId } = req.params;

      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: 'User authentication required'
        });
      }

      // Verify the userId matches the authenticated user
      if (req.user._id.toString() !== userId) {
        return res.status(403).json({
          success: false,
          message: 'You can only buy items for yourself'
        });
      }

      const item = await Item.findById(id).populate('seller', 'name email');
      if (!item) {
        return res.status(404).json({
          success: false,
          message: 'Item not found'
        });
      }

      // Check if item is available
      if (item.status !== 'available') {
        return res.status(400).json({
          success: false,
          message: 'Item is not available for purchase'
        });
      }

      // Check if user can buy (role must be buyer or both)
      if (req.user.role === 'seller') {
        return res.status(403).json({
          success: false,
          message: 'Sellers cannot buy items'
        });
      }

      // Check if user is trying to buy their own item
      if (item.seller._id.toString() === req.user._id.toString()) {
        return res.status(400).json({
          success: false,
          message: 'You cannot buy your own item'
        });
      }

      // Mark item as reserved for this buyer
      item.buyer = req.user._id;
      item.status = 'reserved';
      await item.save();

      return res.status(200).json({
        success: true,
        message: 'Interest expressed successfully. The seller will contact you soon.',
        data: {
          item,
          seller: {
            name: (item.seller as any).name,
            email: (item.seller as any).email
          }
        }
      });

    } catch (error: any) {
      console.error('Buy item error:', error);
      return res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }
}
