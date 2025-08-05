import { Request, Response } from 'express';
import Category from '../models/Category';
import Item from '../models/Item';
import { AuthRequest } from '../middleware/auth';

export class CategoryController {
  /**
   * Create a new category
   * POST /api/categories
   */
  static async createCategory(req: AuthRequest, res: Response): Promise<Response> {
    try {
      const { name, description, icon, color } = req.body;

      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: 'User authentication required'
        });
      }

      // Only allow admins to create categories (for now, we'll check if user exists)
      // In a real app, you might have an admin role
      if (!name) {
        return res.status(400).json({
          success: false,
          message: 'Category name is required'
        });
      }

      // Check if category already exists
      const existingCategory = await Category.findOne({ 
        name: { $regex: new RegExp(`^${name.trim()}$`, 'i') }
      });
      
      if (existingCategory) {
        return res.status(409).json({
          success: false,
          message: 'Category with this name already exists'
        });
      }

      const category = new Category({
        name: name.trim(),
        description: description?.trim(),
        icon: icon?.trim(),
        color: color?.trim()
      });

      await category.save();

      return res.status(201).json({
        success: true,
        message: 'Category created successfully',
        data: { category }
      });

    } catch (error: any) {
      console.error('Create category error:', error);
      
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
   * Get all categories
   * GET /api/categories
   */
  static async getAllCategories(req: Request, res: Response): Promise<Response> {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 20;
      const skip = (page - 1) * limit;
      const includeItemCount = req.query.includeItemCount === 'true';

      const categories = await Category.find({ isActive: true })
        .skip(skip)
        .limit(limit)
        .sort({ name: 1 });

      let categoriesWithCount: any = categories;

      if (includeItemCount) {
        categoriesWithCount = await Promise.all(
          categories.map(async (category) => {
            const itemCount = await Item.countDocuments({ 
              category: category._id,
              status: 'available' 
            });
            return {
              ...category.toObject(),
              itemCount
            };
          })
        );
      }

      const total = await Category.countDocuments({ isActive: true });

      return res.status(200).json({
        success: true,
        data: {
          categories: categoriesWithCount,
          pagination: {
            current: page,
            pages: Math.ceil(total / limit),
            total
          }
        }
      });

    } catch (error: any) {
      console.error('Get all categories error:', error);
      return res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }

  /**
   * Get category by ID
   * GET /api/categories/:id
   */
  static async getCategoryById(req: Request, res: Response): Promise<Response> {
    try {
      const { id } = req.params;
      const includeItems = req.query.includeItems === 'true';

      const category = await Category.findById(id);
      if (!category) {
        return res.status(404).json({
          success: false,
          message: 'Category not found'
        });
      }

      let responseData: any = { category };

      if (includeItems) {
        const items = await Item.find({ 
          category: id, 
          status: 'available' 
        })
        .populate('seller', 'name email')
        .sort({ createdAt: -1 })
        .limit(10);

        const totalItems = await Item.countDocuments({ 
          category: id, 
          status: 'available' 
        });

        responseData = {
          category,
          items,
          totalItems
        };
      }

      return res.status(200).json({
        success: true,
        data: responseData
      });

    } catch (error: any) {
      console.error('Get category by ID error:', error);
      return res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }

  /**
   * Update category
   * PUT /api/categories/:id
   */
  static async updateCategory(req: AuthRequest, res: Response): Promise<Response> {
    try {
      const { id } = req.params;
      const { name, description, icon, color, isActive } = req.body;

      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: 'User authentication required'
        });
      }

      const category = await Category.findById(id);
      if (!category) {
        return res.status(404).json({
          success: false,
          message: 'Category not found'
        });
      }

      // Check if new name conflicts with existing category
      if (name && name.trim() !== category.name) {
        const existingCategory = await Category.findOne({ 
          name: { $regex: new RegExp(`^${name.trim()}$`, 'i') },
          _id: { $ne: id }
        });
        
        if (existingCategory) {
          return res.status(409).json({
            success: false,
            message: 'Category with this name already exists'
          });
        }
      }

      // Update fields
      if (name) category.name = name.trim();
      if (description !== undefined) category.description = description?.trim();
      if (icon !== undefined) category.icon = icon?.trim();
      if (color !== undefined) category.color = color?.trim();
      if (typeof isActive === 'boolean') category.isActive = isActive;

      await category.save();

      return res.status(200).json({
        success: true,
        message: 'Category updated successfully',
        data: { category }
      });

    } catch (error: any) {
      console.error('Update category error:', error);
      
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
   * Delete category
   * DELETE /api/categories/:id
   */
  static async deleteCategory(req: AuthRequest, res: Response): Promise<Response> {
    try {
      const { id } = req.params;

      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: 'User authentication required'
        });
      }

      const category = await Category.findById(id);
      if (!category) {
        return res.status(404).json({
          success: false,
          message: 'Category not found'
        });
      }

      // Check if category has items
      const itemCount = await Item.countDocuments({ category: id });
      if (itemCount > 0) {
        return res.status(400).json({
          success: false,
          message: `Cannot delete category. ${itemCount} items are using this category.`,
          data: { itemCount }
        });
      }

      await Category.findByIdAndDelete(id);

      return res.status(200).json({
        success: true,
        message: 'Category deleted successfully'
      });

    } catch (error: any) {
      console.error('Delete category error:', error);
      return res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }

  /**
   * Get category statistics
   * GET /api/categories/:id/stats
   */
  static async getCategoryStats(req: Request, res: Response): Promise<Response> {
    try {
      const { id } = req.params;

      const category = await Category.findById(id);
      if (!category) {
        return res.status(404).json({
          success: false,
          message: 'Category not found'
        });
      }

      const totalItems = await Item.countDocuments({ category: id });
      const availableItems = await Item.countDocuments({ 
        category: id, 
        status: 'available' 
      });
      const soldItems = await Item.countDocuments({ 
        category: id, 
        status: 'sold' 
      });

      // Get average price
      const priceAggregation = await Item.aggregate([
        { $match: { category: id, status: 'available' } },
        { 
          $group: { 
            _id: null, 
            avgPrice: { $avg: '$price' },
            minPrice: { $min: '$price' },
            maxPrice: { $max: '$price' }
          } 
        }
      ]);

      const priceStats = priceAggregation[0] || {
        avgPrice: 0,
        minPrice: 0,
        maxPrice: 0
      };

      return res.status(200).json({
        success: true,
        data: {
          category: category.name,
          statistics: {
            totalItems,
            availableItems,
            soldItems,
            averagePrice: Math.round(priceStats.avgPrice * 100) / 100,
            minPrice: priceStats.minPrice,
            maxPrice: priceStats.maxPrice
          }
        }
      });

    } catch (error: any) {
      console.error('Get category stats error:', error);
      return res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }
}
