const db = require('../config/database');

class Product {
  // Create product
  static async create(productData) {
    const {
      name, slug, description, category_id, brand,
      price, original_price, stock, sizes, colors, images,
      sku, is_new = false, is_featured = false, status = 'active'
    } = productData;

    // Ensure arrays are properly formatted
    const sizesJson = Array.isArray(sizes) ? JSON.stringify(sizes) : (sizes || '[]');
    const colorsJson = Array.isArray(colors) ? JSON.stringify(colors) : (colors || '[]');
    const imagesJson = Array.isArray(images) ? JSON.stringify(images) : (images || '[]');

    const [result] = await db.query(
      `INSERT INTO products 
      (name, slug, description, category_id, brand, price, original_price, 
       stock, sizes, colors, images, sku, is_new, is_featured, status) 
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        name, slug, description, category_id, brand, price, original_price,
        stock, sizesJson, colorsJson, imagesJson,
        sku, is_new, is_featured, status
      ]
    );

    return result.insertId;
  }

  // Get all products with filters
  static async getAll(filters = {}) {
    let query = `
      SELECT 
        p.*,
        c.name as category_name,
        c.slug as category_slug
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      WHERE 1=1
    `;
    const params = [];

    // Filters
    if (filters.status) {
      query += ' AND p.status = ?';
      params.push(filters.status);
    }

    if (filters.category_id) {
      query += ' AND p.category_id = ?';
      params.push(filters.category_id);
    }

    if (filters.brand) {
      // Handle multiple brands (comma-separated)
      if (filters.brand.includes(',')) {
        const brands = filters.brand.split(',').map(b => b.trim());
        const placeholders = brands.map(() => '?').join(',');
        query += ` AND p.brand IN (${placeholders})`;
        params.push(...brands);
      } else {
        query += ' AND p.brand = ?';
        params.push(filters.brand);
      }
    }

    if (filters.is_featured) {
      query += ' AND p.is_featured = 1';
    }

    if (filters.is_new) {
      query += ' AND p.is_new = 1';
    }

    if (filters.search) {
      query += ' AND (p.name LIKE ? OR p.description LIKE ?)';
      params.push(`%${filters.search}%`, `%${filters.search}%`);
    }

    if (filters.min_price) {
      query += ' AND p.price >= ?';
      params.push(filters.min_price);
    }

    if (filters.max_price) {
      query += ' AND p.price <= ?';
      params.push(filters.max_price);
    }

    // Sorting
    const sortOptions = {
      'newest': 'p.created_at DESC',
      'price-asc': 'p.price ASC',
      'price-desc': 'p.price DESC',
      'name-asc': 'p.name ASC',
      'name-desc': 'p.name DESC',
      'popular': 'p.sold_count DESC'
    };
    query += ` ORDER BY ${sortOptions[filters.sort] || 'p.created_at DESC'}`;

    // Pagination
    if (filters.limit) {
      query += ' LIMIT ? OFFSET ?';
      params.push(parseInt(filters.limit), parseInt(filters.offset || 0));
    }

    const [products] = await db.query(query, params);
    
    // Parse JSON fields
    return products.map(product => ({
      ...product,
      sizes: JSON.parse(product.sizes || '[]'),
      colors: JSON.parse(product.colors || '[]'),
      images: JSON.parse(product.images || '[]')
    }));
  }

  // Count products
  static async count(filters = {}) {
    let query = 'SELECT COUNT(*) as total FROM products WHERE 1=1';
    const params = [];

    if (filters.status) {
      query += ' AND status = ?';
      params.push(filters.status);
    }

    if (filters.category_id) {
      query += ' AND category_id = ?';
      params.push(filters.category_id);
    }

    const [result] = await db.query(query, params);
    return result[0].total;
  }

  // Get product by ID
  static async findById(id) {
    const [products] = await db.query(
      `SELECT 
        p.*,
        c.name as category_name,
        c.slug as category_slug
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      WHERE p.id = ?`,
      [id]
    );

    if (products.length === 0) return null;

    const product = products[0];
    return {
      ...product,
      sizes: JSON.parse(product.sizes || '[]'),
      colors: JSON.parse(product.colors || '[]'),
      images: JSON.parse(product.images || '[]')
    };
  }

  // Get product by slug
  static async findBySlug(slug) {
    const [products] = await db.query(
      `SELECT 
        p.*,
        c.name as category_name,
        c.slug as category_slug
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      WHERE p.slug = ?`,
      [slug]
    );

    if (products.length === 0) return null;

    const product = products[0];
    return {
      ...product,
      sizes: JSON.parse(product.sizes || '[]'),
      colors: JSON.parse(product.colors || '[]'),
      images: JSON.parse(product.images || '[]')
    };
  }

  // Update product
  static async update(id, productData) {
    const fields = [];
    const values = [];

    Object.keys(productData).forEach(key => {
      if (productData[key] !== undefined) {
        // Convert arrays to JSON
        if (['sizes', 'colors', 'images'].includes(key)) {
          fields.push(`${key} = ?`);
          values.push(JSON.stringify(productData[key]));
        } else {
          fields.push(`${key} = ?`);
          values.push(productData[key]);
        }
      }
    });

    if (fields.length === 0) return false;

    values.push(id);

    const [result] = await db.query(
      `UPDATE products SET ${fields.join(', ')} WHERE id = ?`,
      values
    );

    return result.affectedRows > 0;
  }

  // Delete product
  static async delete(id) {
    const [result] = await db.query('DELETE FROM products WHERE id = ?', [id]);
    return result.affectedRows > 0;
  }

  // Increment view count
  static async incrementViewCount(id) {
    await db.query(
      'UPDATE products SET view_count = view_count + 1 WHERE id = ?',
      [id]
    );
  }

  // Update stock
  static async updateStock(id, quantity) {
    await db.query(
      'UPDATE products SET stock = stock - ?, sold_count = sold_count + ? WHERE id = ?',
      [quantity, quantity, id]
    );
  }

  // Get featured products
  static async getFeatured(limit = 8) {
    const [products] = await db.query(
      `SELECT * FROM products 
      WHERE is_featured = 1 AND status = 'active' 
      ORDER BY created_at DESC 
      LIMIT ?`,
      [limit]
    );

    return products.map(product => ({
      ...product,
      sizes: JSON.parse(product.sizes || '[]'),
      colors: JSON.parse(product.colors || '[]'),
      images: JSON.parse(product.images || '[]')
    }));
  }

  // Get new arrivals
  static async getNewArrivals(limit = 8) {
    const [products] = await db.query(
      `SELECT * FROM products 
      WHERE is_new = 1 AND status = 'active' 
      ORDER BY created_at DESC 
      LIMIT ?`,
      [limit]
    );

    return products.map(product => ({
      ...product,
      sizes: JSON.parse(product.sizes || '[]'),
      colors: JSON.parse(product.colors || '[]'),
      images: JSON.parse(product.images || '[]')
    }));
  }

  // Get best sellers
  static async getBestSellers(limit = 8) {
    const [products] = await db.query(
      `SELECT * FROM products 
      WHERE status = 'active' 
      ORDER BY sold_count DESC 
      LIMIT ?`,
      [limit]
    );

    return products.map(product => ({
      ...product,
      sizes: JSON.parse(product.sizes || '[]'),
      colors: JSON.parse(product.colors || '[]'),
      images: JSON.parse(product.images || '[]')
    }));
  }

  // Get related products
  static async getRelated(productId, limit = 4) {
    const product = await this.findById(productId);
    if (!product) return [];

    const [products] = await db.query(
      `SELECT * FROM products 
      WHERE category_id = ? AND id != ? AND status = 'active' 
      ORDER BY RAND() 
      LIMIT ?`,
      [product.category_id, productId, limit]
    );

    return products.map(product => ({
      ...product,
      sizes: JSON.parse(product.sizes || '[]'),
      colors: JSON.parse(product.colors || '[]'),
      images: JSON.parse(product.images || '[]')
    }));
  }
}

module.exports = Product;