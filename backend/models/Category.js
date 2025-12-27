const db = require('../config/database');

class Category {
  // Create category
  static async create(categoryData) {
    const { name, slug, icon, description, status = 'active' } = categoryData;
    
    const [result] = await db.query(
      'INSERT INTO categories (name, slug, icon, description, status) VALUES (?, ?, ?, ?, ?)',
      [name, slug, icon, description, status]
    );
    
    return result.insertId;
  }

  // Get all categories
  static async getAll(filters = {}) {
    let query = `
      SELECT 
        c.*,
        COUNT(DISTINCT p.id) as product_count
      FROM categories c
      LEFT JOIN products p ON c.id = p.category_id AND p.status = 'active'
      WHERE 1=1
    `;
    const params = [];

    if (filters.status) {
      query += ' AND c.status = ?';
      params.push(filters.status);
    }

    query += ' GROUP BY c.id ORDER BY c.created_at DESC';

    const [categories] = await db.query(query, params);
    return categories;
  }

  // Get category by ID
  static async findById(id) {
    const [categories] = await db.query(
      `SELECT 
        c.*,
        COUNT(DISTINCT p.id) as product_count
      FROM categories c
      LEFT JOIN products p ON c.id = p.category_id
      WHERE c.id = ?
      GROUP BY c.id`,
      [id]
    );
    return categories[0];
  }

  // Get category by slug
  static async findBySlug(slug) {
    const [categories] = await db.query(
      'SELECT * FROM categories WHERE slug = ?',
      [slug]
    );
    return categories[0];
  }

  // Update category
  static async update(id, categoryData) {
    const fields = [];
    const values = [];

    Object.keys(categoryData).forEach(key => {
      if (categoryData[key] !== undefined) {
        fields.push(`${key} = ?`);
        values.push(categoryData[key]);
      }
    });

    if (fields.length === 0) return false;

    values.push(id);

    const [result] = await db.query(
      `UPDATE categories SET ${fields.join(', ')} WHERE id = ?`,
      values
    );

    return result.affectedRows > 0;
  }

  // Delete category
  static async delete(id) {
    // Check if category has products
    const [products] = await db.query(
      'SELECT COUNT(*) as count FROM products WHERE category_id = ?',
      [id]
    );

    if (products[0].count > 0) {
      throw new Error('Không thể xóa danh mục đang có sản phẩm');
    }

    const [result] = await db.query('DELETE FROM categories WHERE id = ?', [id]);
    return result.affectedRows > 0;
  }

  // Get popular categories
  static async getPopular(limit = 5) {
    const [categories] = await db.query(
      `SELECT 
        c.*,
        COUNT(DISTINCT p.id) as product_count,
        COALESCE(SUM(p.sold_count), 0) as total_sold
      FROM categories c
      LEFT JOIN products p ON c.id = p.category_id AND p.status = 'active'
      WHERE c.status = 'active'
      GROUP BY c.id
      ORDER BY total_sold DESC
      LIMIT ?`,
      [limit]
    );
    return categories;
  }
}

module.exports = Category;