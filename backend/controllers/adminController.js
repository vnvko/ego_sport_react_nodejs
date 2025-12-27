const db = require('../config/database');
const { deleteFiles } = require('../config/multer');

// Helper: Tạo slug từ tên
const createSlug = (name) => {
  return name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
};

// ============ PRODUCTS ============

// Lấy sản phẩm theo ID (admin)
exports.getProductById = async (req, res) => {
  try {
    const { id } = req.params;
    const [[product]] = await db.execute('SELECT * FROM products WHERE id = ?', [id]);
    
    if (!product) {
      return res.status(404).json({ 
        success: false,
        message: 'Không tìm thấy sản phẩm' 
      });
    }

    // Parse JSON fields
    const parsedProduct = {
      ...product,
      images: product.images ? JSON.parse(product.images) : [],
      sizes: product.sizes ? JSON.parse(product.sizes) : [],
      colors: product.colors ? JSON.parse(product.colors) : []
    };

    res.json({
      success: true,
      data: parsedProduct
    });
  } catch (error) {
    console.error('Get product by ID error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Lỗi khi lấy thông tin sản phẩm', 
      error: error.message 
    });
  }
};

// Lấy tất cả sản phẩm với phân trang
exports.getAllProducts = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const offset = (page - 1) * limit;
    const search = req.query.search || '';
    const category = req.query.category || '';
    const status = req.query.status || '';

    let query = `
      SELECT p.*, c.name as category_name 
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      WHERE 1=1
    `;
    let countQuery = 'SELECT COUNT(*) as total FROM products WHERE 1=1';
    const params = [];
    const countParams = [];

    if (search) {
      query += ' AND (p.name LIKE ? OR p.description LIKE ?)';
      countQuery += ' AND (name LIKE ? OR description LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
      countParams.push(`%${search}%`, `%${search}%`);
    }

    if (category) {
      query += ' AND p.category_id = ?';
      countQuery += ' AND category_id = ?';
      params.push(category);
      countParams.push(category);
    }

    if (status) {
      query += ' AND p.status = ?';
      countQuery += ' AND status = ?';
      params.push(status);
      countParams.push(status);
    }

    query += ' ORDER BY p.created_at DESC LIMIT ? OFFSET ?';
    params.push(limit, offset);

    const [products] = await db.execute(query, params);
    const [[{ total }]] = await db.execute(countQuery, countParams);

    // Parse JSON fields
    const parsedProducts = products.map(product => ({
      ...product,
      images: product.images ? JSON.parse(product.images) : [],
      sizes: product.sizes ? JSON.parse(product.sizes) : [],
      colors: product.colors ? JSON.parse(product.colors) : []
    }));

    res.json({
      success: true,
      data: parsedProducts,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get products error:', error);
    res.status(500).json({ message: 'Lỗi khi lấy danh sách sản phẩm', error: error.message });
  }
};

// Tạo sản phẩm mới
exports.createProduct = async (req, res) => {
  try {
    const {
      name, description, category_id, brand,
      price, original_price, stock, sku,
      is_new, is_featured, status
    } = req.body;

    // Validation
    if (!name || !category_id || !price) {
      return res.status(400).json({ 
        message: 'Vui lòng điền đầy đủ thông tin: Tên, Danh mục, Giá' 
      });
    }

    // Tạo slug
    let slug = createSlug(name);
    
    // Kiểm tra slug trùng
    const [[existing]] = await db.execute('SELECT id FROM products WHERE slug = ?', [slug]);
    if (existing) {
      slug = `${slug}-${Date.now()}`;
    }

    // Xử lý sizes và colors
    let sizes = [];
    let colors = [];
    
    try {
      if (req.body.sizes) {
        sizes = typeof req.body.sizes === 'string' 
          ? JSON.parse(req.body.sizes) 
          : req.body.sizes;
      }
      if (req.body.colors) {
        colors = typeof req.body.colors === 'string'
          ? JSON.parse(req.body.colors)
          : req.body.colors;
      }
    } catch (e) {
      console.error('Parse JSON error:', e);
    }

    // Xử lý images từ upload
    let images = [];
    if (req.files && req.files.length > 0) {
      images = req.files.map(file => {
        // Đảm bảo đường dẫn đúng format: /uploads/products/filename.jpg
        // file.path từ multer là relative path: uploads/products/filename.jpg
        const relativePath = file.path.replace(/\\/g, '/');
        return `/${relativePath}`;
      });
    }

    // Insert vào database
    const [result] = await db.execute(
      `INSERT INTO products 
       (name, slug, description, category_id, brand, price, original_price, 
        stock, sizes, colors, images, sku, is_new, is_featured, status) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        name, slug, description || '', category_id, brand || '',
        price, original_price || price, stock || 0,
        JSON.stringify(sizes), JSON.stringify(colors), JSON.stringify(images),
        sku || '', is_new || false, is_featured || false, status || 'active'
      ]
    );

    const [[product]] = await db.execute('SELECT * FROM products WHERE id = ?', [result.insertId]);

    res.status(201).json({
      success: true,
      message: 'Tạo sản phẩm thành công',
      data: {
        ...product,
        images: JSON.parse(product.images),
        sizes: JSON.parse(product.sizes),
        colors: JSON.parse(product.colors)
      }
    });
  } catch (error) {
    console.error('Create product error:', error);
    
    // Xóa files đã upload nếu có lỗi
    if (req.files && req.files.length > 0) {
      const filePaths = req.files.map(file => file.path);
      deleteFiles(filePaths);
    }
    
    res.status(500).json({ message: 'Lỗi khi tạo sản phẩm', error: error.message });
  }
};

// Cập nhật sản phẩm
exports.updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      name, description, category_id, brand,
      price, original_price, stock, sku,
      is_new, is_featured, status, existing_images
    } = req.body;

    // Lấy thông tin sản phẩm cũ
    const [[product]] = await db.execute('SELECT * FROM products WHERE id = ?', [id]);
    if (!product) {
      return res.status(404).json({ message: 'Không tìm thấy sản phẩm' });
    }

    // Tạo slug mới nếu tên thay đổi
    let slug = product.slug;
    if (name && name !== product.name) {
      slug = createSlug(name);
      const [[existing]] = await db.execute('SELECT id FROM products WHERE slug = ? AND id != ?', [slug, id]);
      if (existing) {
        slug = `${slug}-${Date.now()}`;
      }
    }

    // Xử lý sizes và colors
    let sizes = product.sizes ? JSON.parse(product.sizes) : [];
    let colors = product.colors ? JSON.parse(product.colors) : [];
    
    try {
      if (req.body.sizes) {
        sizes = typeof req.body.sizes === 'string' 
          ? JSON.parse(req.body.sizes) 
          : req.body.sizes;
      }
      if (req.body.colors) {
        colors = typeof req.body.colors === 'string'
          ? JSON.parse(req.body.colors)
          : req.body.colors;
      }
    } catch (e) {
      console.error('Parse JSON error:', e);
    }

    // Xử lý images
    let oldImages = product.images ? JSON.parse(product.images) : [];
    let images = [];

    // Giữ lại ảnh cũ nếu có
    if (existing_images) {
      try {
        images = typeof existing_images === 'string' 
          ? JSON.parse(existing_images) 
          : existing_images;
      } catch (e) {
        console.error('Parse existing images error:', e);
        images = [];
      }
    }

    // Thêm ảnh mới từ upload
    if (req.files && req.files.length > 0) {
      const newImages = req.files.map(file => {
        // Đảm bảo đường dẫn đúng format: /uploads/products/filename.jpg
        // file.path từ multer là relative path: uploads/products/filename.jpg
        const relativePath = file.path.replace(/\\/g, '/');
        return `/${relativePath}`;
      });
      images = [...images, ...newImages];
    }

    // Nếu không có ảnh nào, giữ nguyên ảnh cũ
    if (images.length === 0) {
      images = oldImages;
    } else {
      // Xóa ảnh cũ không còn dùng
      const imagesToDelete = oldImages.filter(img => !images.includes(img));
      if (imagesToDelete.length > 0) {
        deleteFiles(imagesToDelete);
      }
    }

    // Update database
    await db.execute(
      `UPDATE products SET 
       name = ?, slug = ?, description = ?, category_id = ?, brand = ?,
       price = ?, original_price = ?, stock = ?, sizes = ?, colors = ?,
       images = ?, sku = ?, is_new = ?, is_featured = ?, status = ?
       WHERE id = ?`,
      [
        name || product.name,
        slug,
        description || product.description,
        category_id || product.category_id,
        brand || product.brand,
        price || product.price,
        original_price || product.original_price,
        stock !== undefined ? stock : product.stock,
        JSON.stringify(sizes),
        JSON.stringify(colors),
        JSON.stringify(images),
        sku || product.sku,
        is_new !== undefined ? is_new : product.is_new,
        is_featured !== undefined ? is_featured : product.is_featured,
        status || product.status,
        id
      ]
    );

    const [[updatedProduct]] = await db.execute('SELECT * FROM products WHERE id = ?', [id]);

    res.json({
      success: true,
      message: 'Cập nhật sản phẩm thành công',
      data: {
        ...updatedProduct,
        images: JSON.parse(updatedProduct.images),
        sizes: JSON.parse(updatedProduct.sizes),
        colors: JSON.parse(updatedProduct.colors)
      }
    });
  } catch (error) {
    console.error('Update product error:', error);
    res.status(500).json({ message: 'Lỗi khi cập nhật sản phẩm', error: error.message });
  }
};

// Xóa sản phẩm
exports.deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;

    // Lấy thông tin sản phẩm
    const [[product]] = await db.execute('SELECT images FROM products WHERE id = ?', [id]);
    if (!product) {
      return res.status(404).json({ message: 'Không tìm thấy sản phẩm' });
    }

    // Xóa ảnh
    if (product.images) {
      const images = JSON.parse(product.images);
      deleteFiles(images);
    }

    // Xóa sản phẩm
    await db.execute('DELETE FROM products WHERE id = ?', [id]);

    res.json({ 
      success: true,
      message: 'Xóa sản phẩm thành công' 
    });
  } catch (error) {
    console.error('Delete product error:', error);
    res.status(500).json({ message: 'Lỗi khi xóa sản phẩm', error: error.message });
  }
};

// ============ CATEGORIES ============

// Lấy tất cả danh mục
exports.getAllCategories = async (req, res) => {
  try {
    const [categories] = await db.execute(`
      SELECT c.*, COUNT(p.id) as product_count
      FROM categories c
      LEFT JOIN products p ON c.id = p.category_id AND p.status = 'active'
      GROUP BY c.id
      ORDER BY c.created_at DESC
    `);

    res.json({ 
      success: true,
      data: categories 
    });
  } catch (error) {
    console.error('Get categories error:', error);
    res.status(500).json({ message: 'Lỗi khi lấy danh mục', error: error.message });
  }
};

// Tạo danh mục
exports.createCategory = async (req, res) => {
  try {
    const { name, icon, description, status } = req.body;

    if (!name) {
      return res.status(400).json({ message: 'Tên danh mục là bắt buộc' });
    }

    let slug = createSlug(name);
    
    // Kiểm tra slug trùng
    const [[existing]] = await db.execute('SELECT id FROM categories WHERE slug = ?', [slug]);
    if (existing) {
      slug = `${slug}-${Date.now()}`;
    }

    const [result] = await db.execute(
      'INSERT INTO categories (name, slug, icon, description, status) VALUES (?, ?, ?, ?, ?)',
      [name, slug, icon || '', description || '', status || 'active']
    );

    const [[category]] = await db.execute('SELECT * FROM categories WHERE id = ?', [result.insertId]);

    res.status(201).json({
      success: true,
      message: 'Tạo danh mục thành công',
      data: category
    });
  } catch (error) {
    console.error('Create category error:', error);
    res.status(500).json({ message: 'Lỗi khi tạo danh mục', error: error.message });
  }
};

// Cập nhật danh mục
exports.updateCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, icon, description, status } = req.body;

    const [[category]] = await db.execute('SELECT * FROM categories WHERE id = ?', [id]);
    if (!category) {
      return res.status(404).json({ message: 'Không tìm thấy danh mục' });
    }

    let slug = category.slug;
    if (name && name !== category.name) {
      slug = createSlug(name);
      const [[existing]] = await db.execute('SELECT id FROM categories WHERE slug = ? AND id != ?', [slug, id]);
      if (existing) {
        slug = `${slug}-${Date.now()}`;
      }
    }

    await db.execute(
      'UPDATE categories SET name = ?, slug = ?, icon = ?, description = ?, status = ? WHERE id = ?',
      [
        name || category.name,
        slug,
        icon !== undefined ? icon : category.icon,
        description !== undefined ? description : category.description,
        status || category.status,
        id
      ]
    );

    const [[updatedCategory]] = await db.execute('SELECT * FROM categories WHERE id = ?', [id]);

    res.json({
      success: true,
      message: 'Cập nhật danh mục thành công',
      data: updatedCategory
    });
  } catch (error) {
    console.error('Update category error:', error);
    res.status(500).json({ message: 'Lỗi khi cập nhật danh mục', error: error.message });
  }
};

// Xóa danh mục
exports.deleteCategory = async (req, res) => {
  try {
    const { id } = req.params;

    // Kiểm tra có sản phẩm nào đang dùng danh mục này không
    const [[{ count }]] = await db.execute(
      'SELECT COUNT(*) as count FROM products WHERE category_id = ?',
      [id]
    );

    if (count > 0) {
      return res.status(400).json({ 
        message: `Không thể xóa danh mục này vì có ${count} sản phẩm đang sử dụng` 
      });
    }

    await db.execute('DELETE FROM categories WHERE id = ?', [id]);

    res.json({ 
      success: true,
      message: 'Xóa danh mục thành công' 
    });
  } catch (error) {
    console.error('Delete category error:', error);
    res.status(500).json({ message: 'Lỗi khi xóa danh mục', error: error.message });
  }
};

// ============ ORDERS ============

// Lấy tất cả đơn hàng
exports.getAllOrders = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const offset = (page - 1) * limit;
    const status = req.query.status || '';
    const search = req.query.search || '';

    let query = `
      SELECT o.*, u.name as user_name, COUNT(oi.id) as items_count
      FROM orders o
      LEFT JOIN users u ON o.user_id = u.id
      LEFT JOIN order_items oi ON o.id = oi.order_id
      WHERE 1=1
    `;
    let countQuery = 'SELECT COUNT(*) as total FROM orders WHERE 1=1';
    const params = [];
    const countParams = [];

    if (status) {
      query += ' AND o.status = ?';
      countQuery += ' AND status = ?';
      params.push(status);
      countParams.push(status);
    }

    if (search) {
      query += ' AND (o.order_number LIKE ? OR o.customer_name LIKE ? OR o.customer_email LIKE ?)';
      countQuery += ' AND (order_number LIKE ? OR customer_name LIKE ? OR customer_email LIKE ?)';
      params.push(`%${search}%`, `%${search}%`, `%${search}%`);
      countParams.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }

    query += ' GROUP BY o.id ORDER BY o.created_at DESC LIMIT ? OFFSET ?';
    params.push(limit, offset);

    const [orders] = await db.execute(query, params);
    const [[{ total }]] = await db.execute(countQuery, countParams);

    res.json({
      success: true,
      data: orders,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get orders error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Lỗi khi lấy danh sách đơn hàng', 
      error: error.message 
    });
  }
};

// Cập nhật trạng thái đơn hàng
exports.updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!status) {
      return res.status(400).json({ 
        success: false,
        message: 'Trạng thái là bắt buộc' 
      });
    }

    const [[order]] = await db.execute('SELECT * FROM orders WHERE id = ?', [id]);
    if (!order) {
      return res.status(404).json({ 
        success: false,
        message: 'Không tìm thấy đơn hàng' 
      });
    }

    await db.execute('UPDATE orders SET status = ? WHERE id = ?', [status, id]);

    res.json({
      success: true,
      message: 'Cập nhật trạng thái đơn hàng thành công'
    });
  } catch (error) {
    console.error('Update order status error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Lỗi khi cập nhật trạng thái đơn hàng', 
      error: error.message 
    });
  }
};

// Xóa đơn hàng
exports.deleteOrder = async (req, res) => {
  try {
    const { id } = req.params;

    const [[order]] = await db.execute('SELECT * FROM orders WHERE id = ?', [id]);
    if (!order) {
      return res.status(404).json({ 
        success: false,
        message: 'Không tìm thấy đơn hàng' 
      });
    }

    await db.execute('DELETE FROM orders WHERE id = ?', [id]);

    res.json({ 
      success: true,
      message: 'Xóa đơn hàng thành công' 
    });
  } catch (error) {
    console.error('Delete order error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Lỗi khi xóa đơn hàng', 
      error: error.message 
    });
  }
};

// ============ USERS ============

// Lấy tất cả users
exports.getAllUsers = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const offset = (page - 1) * limit;
    const role = req.query.role || '';
    const status = req.query.status || '';
    const search = req.query.search || '';

    let query = 'SELECT id, name, email, phone, role, status, created_at FROM users WHERE 1=1';
    let countQuery = 'SELECT COUNT(*) as total FROM users WHERE 1=1';
    const params = [];
    const countParams = [];

    if (role) {
      query += ' AND role = ?';
      countQuery += ' AND role = ?';
      params.push(role);
      countParams.push(role);
    }

    if (status) {
      query += ' AND status = ?';
      countQuery += ' AND status = ?';
      params.push(status);
      countParams.push(status);
    }

    if (search) {
      query += ' AND (name LIKE ? OR email LIKE ?)';
      countQuery += ' AND (name LIKE ? OR email LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
      countParams.push(`%${search}%`, `%${search}%`);
    }

    query += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
    params.push(limit, offset);

    const [users] = await db.execute(query, params);
    const [[{ total }]] = await db.execute(countQuery, countParams);

    res.json({
      success: true,
      data: users,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Lỗi khi lấy danh sách người dùng', 
      error: error.message 
    });
  }
};

// Cập nhật user
exports.updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, phone, role, status } = req.body;

    const [[user]] = await db.execute('SELECT * FROM users WHERE id = ?', [id]);
    if (!user) {
      return res.status(404).json({ 
        success: false,
        message: 'Không tìm thấy người dùng' 
      });
    }

    await db.execute(
      'UPDATE users SET name = ?, email = ?, phone = ?, role = ?, status = ? WHERE id = ?',
      [
        name || user.name,
        email || user.email,
        phone !== undefined ? phone : user.phone,
        role || user.role,
        status || user.status,
        id
      ]
    );

    res.json({
      success: true,
      message: 'Cập nhật người dùng thành công'
    });
  } catch (error) {
    console.error('Update user error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Lỗi khi cập nhật người dùng', 
      error: error.message 
    });
  }
};

// Xóa user
exports.deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    const [[user]] = await db.execute('SELECT * FROM users WHERE id = ?', [id]);
    if (!user) {
      return res.status(404).json({ 
        success: false,
        message: 'Không tìm thấy người dùng' 
      });
    }

    await db.execute('DELETE FROM users WHERE id = ?', [id]);

    res.json({ 
      success: true,
      message: 'Xóa người dùng thành công' 
    });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Lỗi khi xóa người dùng', 
      error: error.message 
    });
  }
};

// ============ DASHBOARD STATISTICS ============

exports.getDashboardStats = async (req, res) => {
  try {
    // Tổng số đơn hàng
    const [[{ totalOrders }]] = await db.execute(
      'SELECT COUNT(*) as totalOrders FROM orders'
    );

    // Tổng doanh thu
    const [[{ totalRevenue }]] = await db.execute(
      'SELECT COALESCE(SUM(total), 0) as totalRevenue FROM orders WHERE payment_status = "paid"'
    );

    // Tổng số sản phẩm
    const [[{ totalProducts }]] = await db.execute(
      'SELECT COUNT(*) as totalProducts FROM products WHERE status = "active"'
    );

    // Tổng số khách hàng
    const [[{ totalCustomers }]] = await db.execute(
      'SELECT COUNT(*) as totalCustomers FROM users WHERE role = "customer"'
    );

    // Đơn hàng gần đây
    const [recentOrders] = await db.execute(`
      SELECT o.*, u.name as user_name 
      FROM orders o
      LEFT JOIN users u ON o.user_id = u.id
      ORDER BY o.created_at DESC
      LIMIT 10
    `);

    // Sản phẩm bán chạy
    const [topProducts] = await db.execute(`
      SELECT p.*, COUNT(oi.id) as order_count
      FROM products p
      LEFT JOIN order_items oi ON p.id = oi.product_id
      GROUP BY p.id
      ORDER BY order_count DESC
      LIMIT 5
    `);

    res.json({
      orders: {
        total_orders: totalOrders,
        total_revenue: totalRevenue
      },
      products: totalProducts,
      users: totalCustomers,
      recentOrders,
      topProducts: topProducts.map(p => ({
        ...p,
        images: p.images ? JSON.parse(p.images) : []
      }))
    });
  } catch (error) {
    console.error('Get dashboard stats error:', error);
    res.status(500).json({ message: 'Lỗi khi lấy thống kê', error: error.message });
  }
};

// ============ NEWS ============

// Lấy tất cả tin tức
exports.getAllNews = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const offset = (page - 1) * limit;
    const search = req.query.search || '';
    const status = req.query.status || '';

    let query = 'SELECT * FROM news WHERE 1=1';
    let countQuery = 'SELECT COUNT(*) as total FROM news WHERE 1=1';
    const params = [];
    const countParams = [];

    if (search) {
      query += ' AND (title LIKE ? OR excerpt LIKE ? OR content LIKE ?)';
      countQuery += ' AND (title LIKE ? OR excerpt LIKE ? OR content LIKE ?)';
      params.push(`%${search}%`, `%${search}%`, `%${search}%`);
      countParams.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }

    if (status) {
      query += ' AND status = ?';
      countQuery += ' AND status = ?';
      params.push(status);
      countParams.push(status);
    }

    query += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
    params.push(limit, offset);

    const [news] = await db.execute(query, params);
    const [[{ total }]] = await db.execute(countQuery, countParams);

    res.json({
      success: true,
      data: news,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get news error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Lỗi khi lấy danh sách tin tức', 
      error: error.message 
    });
  }
};

// Lấy tin tức theo ID
exports.getNewsById = async (req, res) => {
  try {
    const { id } = req.params;
    const [[news]] = await db.execute('SELECT * FROM news WHERE id = ?', [id]);
    
    if (!news) {
      return res.status(404).json({ 
        success: false,
        message: 'Không tìm thấy tin tức' 
      });
    }

    res.json({
      success: true,
      data: news
    });
  } catch (error) {
    console.error('Get news by ID error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Lỗi khi lấy thông tin tin tức', 
      error: error.message 
    });
  }
};

// Tạo tin tức mới
exports.createNews = async (req, res) => {
  try {
    const { title, excerpt, content, category, author, status } = req.body;

    if (!title) {
      return res.status(400).json({ 
        success: false,
        message: 'Tiêu đề là bắt buộc' 
      });
    }

    let slug = createSlug(title);
    const [[existing]] = await db.execute('SELECT id FROM news WHERE slug = ?', [slug]);
    if (existing) {
      slug = `${slug}-${Date.now()}`;
    }

    let image = '';
    if (req.file) {
      const relativePath = req.file.path.replace(/\\/g, '/');
      image = `/${relativePath}`;
    }

    const newsStatus = status || 'active';

    const [result] = await db.execute(
      'INSERT INTO news (title, slug, excerpt, content, image, category, author, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [title, slug, excerpt || '', content || '', image, category || 'news', author || 'Admin', newsStatus]
    );

    const [[news]] = await db.execute('SELECT * FROM news WHERE id = ?', [result.insertId]);

    res.status(201).json({
      success: true,
      message: 'Tạo tin tức thành công',
      data: news
    });
  } catch (error) {
    console.error('Create news error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Lỗi khi tạo tin tức', 
      error: error.message 
    });
  }
};

// Cập nhật tin tức
exports.updateNews = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, excerpt, content, category, author, status } = req.body;

    const [[news]] = await db.execute('SELECT * FROM news WHERE id = ?', [id]);
    if (!news) {
      return res.status(404).json({ 
        success: false,
        message: 'Không tìm thấy tin tức' 
      });
    }

    let slug = news.slug;
    if (title && title !== news.title) {
      slug = createSlug(title);
      const [[existing]] = await db.execute('SELECT id FROM news WHERE slug = ? AND id != ?', [slug, id]);
      if (existing) {
        slug = `${slug}-${Date.now()}`;
      }
    }

    let image = news.image;
    if (req.file) {
      // Xóa ảnh cũ nếu có
      if (news.image) {
        deleteFiles([news.image]);
      }
      const relativePath = req.file.path.replace(/\\/g, '/');
      image = `/${relativePath}`;
    }

    const newsStatus = status !== undefined ? status : news.status;

    await db.execute(
      'UPDATE news SET title = ?, slug = ?, excerpt = ?, content = ?, image = ?, category = ?, author = ?, status = ? WHERE id = ?',
      [
        title || news.title,
        slug,
        excerpt !== undefined ? excerpt : news.excerpt,
        content !== undefined ? content : news.content,
        image,
        category !== undefined ? category : news.category,
        author || news.author,
        newsStatus,
        id
      ]
    );

    const [[updatedNews]] = await db.execute('SELECT * FROM news WHERE id = ?', [id]);

    res.json({
      success: true,
      message: 'Cập nhật tin tức thành công',
      data: updatedNews
    });
  } catch (error) {
    console.error('Update news error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Lỗi khi cập nhật tin tức', 
      error: error.message 
    });
  }
};

// Xóa tin tức
exports.deleteNews = async (req, res) => {
  try {
    const { id } = req.params;

    const [[news]] = await db.execute('SELECT featured_image FROM news WHERE id = ?', [id]);
    if (!news) {
      return res.status(404).json({ 
        success: false,
        message: 'Không tìm thấy tin tức' 
      });
    }

    if (news.featured_image) {
      deleteFiles([news.featured_image]);
    }

    await db.execute('DELETE FROM news WHERE id = ?', [id]);

    res.json({ 
      success: true,
      message: 'Xóa tin tức thành công' 
    });
  } catch (error) {
    console.error('Delete news error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Lỗi khi xóa tin tức', 
      error: error.message 
    });
  }
};

// ============ PROMOTIONS ============

// Lấy tất cả khuyến mãi
exports.getAllPromotions = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const offset = (page - 1) * limit;
    const status = req.query.status || '';

    let query = 'SELECT * FROM promotions WHERE 1=1';
    let countQuery = 'SELECT COUNT(*) as total FROM promotions WHERE 1=1';
    const params = [];
    const countParams = [];

    if (status) {
      query += ' AND status = ?';
      countQuery += ' AND status = ?';
      params.push(status);
      countParams.push(status);
    }

    query += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
    params.push(limit, offset);

    const [promotions] = await db.execute(query, params);
    const [[{ total }]] = await db.execute(countQuery, countParams);

    res.json({
      success: true,
      data: promotions,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get promotions error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Lỗi khi lấy danh sách khuyến mãi', 
      error: error.message 
    });
  }
};

// Lấy khuyến mãi theo ID
exports.getPromotionById = async (req, res) => {
  try {
    const { id } = req.params;
    const [[promotion]] = await db.execute('SELECT * FROM promotions WHERE id = ?', [id]);
    
    if (!promotion) {
      return res.status(404).json({ 
        success: false,
        message: 'Không tìm thấy khuyến mãi' 
      });
    }

    res.json({
      success: true,
      data: promotion
    });
  } catch (error) {
    console.error('Get promotion by ID error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Lỗi khi lấy thông tin khuyến mãi', 
      error: error.message 
    });
  }
};

// Tạo khuyến mãi mới
exports.createPromotion = async (req, res) => {
  try {
    const {
      title, description, discount_type, discount_value,
      code, start_date, end_date, min_order_value, max_discount_amount, usage_limit, status, terms
    } = req.body;

    if (!title || !code || !start_date || !end_date) {
      return res.status(400).json({ 
        success: false,
        message: 'Vui lòng điền đầy đủ thông tin: Tiêu đề, Mã khuyến mãi, Ngày bắt đầu, Ngày kết thúc' 
      });
    }

    // Tạo slug từ title
    let slug = createSlug(title);
    const [[existingSlug]] = await db.execute('SELECT id FROM promotions WHERE slug = ?', [slug]);
    if (existingSlug) {
      slug = `${slug}-${Date.now()}`;
    }

    // Kiểm tra mã khuyến mãi trùng
    const [[existing]] = await db.execute('SELECT id FROM promotions WHERE code = ?', [code]);
    if (existing) {
      return res.status(400).json({ 
        success: false,
        message: 'Mã khuyến mãi đã tồn tại' 
      });
    }

    let image = '';
    if (req.file) {
      const relativePath = req.file.path.replace(/\\/g, '/');
      image = `/${relativePath}`;
    }

    const [result] = await db.execute(
      `INSERT INTO promotions 
       (title, slug, description, code, discount_type, discount_value, 
        start_date, end_date, min_order_value, max_discount_amount, usage_limit, image, status, terms) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        title,
        slug,
        description || '',
        code,
        discount_type || 'percentage',
        discount_value || 0,
        start_date,
        end_date,
        min_order_value || 0,
        max_discount_amount || null,
        usage_limit || null,
        image,
        status || 'active',
        terms || ''
      ]
    );

    const [[promotion]] = await db.execute('SELECT * FROM promotions WHERE id = ?', [result.insertId]);

    res.status(201).json({
      success: true,
      message: 'Tạo khuyến mãi thành công',
      data: promotion
    });
  } catch (error) {
    console.error('Create promotion error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Lỗi khi tạo khuyến mãi', 
      error: error.message 
    });
  }
};

// Cập nhật khuyến mãi
exports.updatePromotion = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      title, description, discount_type, discount_value,
      code, start_date, end_date, min_order_value, max_discount_amount, usage_limit, status, terms
    } = req.body;

    const [[promotion]] = await db.execute('SELECT * FROM promotions WHERE id = ?', [id]);
    if (!promotion) {
      return res.status(404).json({ 
        success: false,
        message: 'Không tìm thấy khuyến mãi' 
      });
    }

    // Cập nhật slug nếu title thay đổi
    let slug = promotion.slug;
    if (title && title !== promotion.title) {
      slug = createSlug(title);
      const [[existingSlug]] = await db.execute('SELECT id FROM promotions WHERE slug = ? AND id != ?', [slug, id]);
      if (existingSlug) {
        slug = `${slug}-${Date.now()}`;
      }
    }

    // Kiểm tra mã khuyến mãi trùng (nếu thay đổi)
    if (code && code !== promotion.code) {
      const [[existing]] = await db.execute('SELECT id FROM promotions WHERE code = ? AND id != ?', [code, id]);
      if (existing) {
        return res.status(400).json({ 
          success: false,
          message: 'Mã khuyến mãi đã tồn tại' 
        });
      }
    }

    let image = promotion.image;
    if (req.file) {
      if (promotion.image) {
        deleteFiles([promotion.image]);
      }
      const relativePath = req.file.path.replace(/\\/g, '/');
      image = `/${relativePath}`;
    }

    await db.execute(
      `UPDATE promotions SET 
       title = ?, slug = ?, description = ?, code = ?, discount_type = ?, discount_value = ?, 
       start_date = ?, end_date = ?, min_order_value = ?, max_discount_amount = ?, 
       usage_limit = ?, image = ?, status = ?, terms = ? 
       WHERE id = ?`,
      [
        title || promotion.title,
        slug,
        description !== undefined ? description : promotion.description,
        code || promotion.code,
        discount_type !== undefined ? discount_type : promotion.discount_type,
        discount_value !== undefined ? discount_value : promotion.discount_value,
        start_date || promotion.start_date,
        end_date || promotion.end_date,
        min_order_value !== undefined ? min_order_value : promotion.min_order_value,
        max_discount_amount !== undefined ? max_discount_amount : promotion.max_discount_amount,
        usage_limit !== undefined ? usage_limit : promotion.usage_limit,
        image,
        status || promotion.status,
        terms !== undefined ? terms : promotion.terms,
        id
      ]
    );

    const [[updatedPromotion]] = await db.execute('SELECT * FROM promotions WHERE id = ?', [id]);

    res.json({
      success: true,
      message: 'Cập nhật khuyến mãi thành công',
      data: updatedPromotion
    });
  } catch (error) {
    console.error('Update promotion error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Lỗi khi cập nhật khuyến mãi', 
      error: error.message 
    });
  }
};

// Xóa khuyến mãi
exports.deletePromotion = async (req, res) => {
  try {
    const { id } = req.params;

    const [[promotion]] = await db.execute('SELECT image FROM promotions WHERE id = ?', [id]);
    if (!promotion) {
      return res.status(404).json({ 
        success: false,
        message: 'Không tìm thấy khuyến mãi' 
      });
    }

    if (promotion.image) {
      deleteFiles([promotion.image]);
    }

    await db.execute('DELETE FROM promotions WHERE id = ?', [id]);

    res.json({ 
      success: true,
      message: 'Xóa khuyến mãi thành công' 
    });
  } catch (error) {
    console.error('Delete promotion error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Lỗi khi xóa khuyến mãi', 
      error: error.message 
    });
  }
};

// ============ SETTINGS (Contact Information) ============

// Lấy tất cả settings
exports.getAllSettings = async (req, res) => {
  try {
    const [settings] = await db.execute('SELECT * FROM settings ORDER BY setting_key');
    
    // Chuyển đổi thành object để dễ sử dụng
    const settingsObj = {};
    if (settings && settings.length > 0) {
      settings.forEach(setting => {
        settingsObj[setting.setting_key] = setting.setting_value;
      });
    }

    res.json({
      success: true,
      data: settingsObj
    });
  } catch (error) {
    console.error('Get settings error:', error);
    // If table doesn't exist or column doesn't exist, return empty settings object
    if (error.code === 'ER_NO_SUCH_TABLE' || 
        error.message.includes('doesn\'t exist') || 
        error.message.includes('Unknown table') ||
        error.message.includes('Unknown column')) {
      console.warn('Settings table or column does not exist. Returning empty settings.');
      return res.json({
        success: true,
        data: {}
      });
    }
    res.status(500).json({ 
      success: false,
      message: 'Lỗi khi lấy cài đặt', 
      error: error.message 
    });
  }
};

// Cập nhật settings
exports.updateSettings = async (req, res) => {
  try {
    const settings = req.body;

    // Cập nhật từng setting
    for (const [key, value] of Object.entries(settings)) {
      // Check if setting exists, if not create it
      const [[existing]] = await db.execute(
        'SELECT id FROM settings WHERE setting_key = ?',
        [key]
      );
      
      if (existing) {
        await db.execute(
          'UPDATE settings SET setting_value = ? WHERE setting_key = ?',
          [value, key]
        );
      } else {
        await db.execute(
          'INSERT INTO settings (setting_key, setting_value) VALUES (?, ?)',
          [key, value]
        );
      }
    }

    res.json({
      success: true,
      message: 'Cập nhật cài đặt thành công'
    });
  } catch (error) {
    console.error('Update settings error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Lỗi khi cập nhật cài đặt', 
      error: error.message 
    });
  }
};