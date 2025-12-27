const db = require('../config/database');

class Order {
  // Generate order number
  static generateOrderNumber() {
    const date = new Date();
    const year = date.getFullYear();
    const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
    return `ORD-${year}-${random}`;
  }

  // Create order
  static async create(orderData) {
    const connection = await db.getConnection();
    
    try {
      await connection.beginTransaction();

      const {
        user_id, customer_name, customer_email, customer_phone,
        shipping_address, shipping_district, shipping_city, note,
        subtotal, shipping_fee, total, payment_method, items
      } = orderData;

      const order_number = this.generateOrderNumber();

      // Insert order
      const [orderResult] = await connection.query(
        `INSERT INTO orders 
        (order_number, user_id, customer_name, customer_email, customer_phone,
         shipping_address, shipping_district, shipping_city, note,
         subtotal, shipping_fee, total, payment_method) 
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          order_number, user_id, customer_name, customer_email, customer_phone,
          shipping_address, shipping_district, shipping_city, note,
          subtotal, shipping_fee, total, payment_method
        ]
      );

      const orderId = orderResult.insertId;

      // Insert order items and update stock
      for (const item of items) {
        await connection.query(
          `INSERT INTO order_items 
          (order_id, product_id, product_name, product_image, size, price, quantity, total) 
          VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            orderId, item.product_id, item.product_name, item.product_image,
            item.size, item.price, item.quantity, item.total
          ]
        );

        // Update product stock
        await connection.query(
          'UPDATE products SET stock = stock - ?, sold_count = sold_count + ? WHERE id = ?',
          [item.quantity, item.quantity, item.product_id]
        );
      }

      await connection.commit();
      return orderId;
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  }

  // Get all orders
  static async getAll(filters = {}) {
    let query = `
      SELECT 
        o.*,
        u.name as user_name,
        COUNT(oi.id) as items_count
      FROM orders o
      LEFT JOIN users u ON o.user_id = u.id
      LEFT JOIN order_items oi ON o.id = oi.order_id
      WHERE 1=1
    `;
    const params = [];

    if (filters.status) {
      query += ' AND o.status = ?';
      params.push(filters.status);
    }

    if (filters.user_id) {
      query += ' AND o.user_id = ?';
      params.push(filters.user_id);
    }

    if (filters.search) {
      query += ' AND (o.order_number LIKE ? OR o.customer_name LIKE ? OR o.customer_email LIKE ?)';
      params.push(`%${filters.search}%`, `%${filters.search}%`, `%${filters.search}%`);
    }

    query += ' GROUP BY o.id ORDER BY o.created_at DESC';

    if (filters.limit) {
      query += ' LIMIT ? OFFSET ?';
      params.push(parseInt(filters.limit), parseInt(filters.offset || 0));
    }

    const [orders] = await db.query(query, params);
    return orders;
  }

  // Count orders
  static async count(filters = {}) {
    let query = 'SELECT COUNT(*) as total FROM orders WHERE 1=1';
    const params = [];

    if (filters.status) {
      query += ' AND status = ?';
      params.push(filters.status);
    }

    if (filters.user_id) {
      query += ' AND user_id = ?';
      params.push(filters.user_id);
    }

    const [result] = await db.query(query, params);
    return result[0].total;
  }

  // Get order by ID with items
  static async findById(id) {
    const [orders] = await db.query(
      `SELECT 
        o.*,
        u.name as user_name,
        u.email as user_email
      FROM orders o
      LEFT JOIN users u ON o.user_id = u.id
      WHERE o.id = ?`,
      [id]
    );

    if (orders.length === 0) return null;

    const order = orders[0];

    // Get order items
    const [items] = await db.query(
      'SELECT * FROM order_items WHERE order_id = ?',
      [id]
    );

    return {
      ...order,
      items
    };
  }

  // Get order by order number
  static async findByOrderNumber(orderNumber) {
    const [orders] = await db.query(
      'SELECT * FROM orders WHERE order_number = ?',
      [orderNumber]
    );

    if (orders.length === 0) return null;

    const order = orders[0];

    // Get order items
    const [items] = await db.query(
      'SELECT * FROM order_items WHERE order_id = ?',
      [order.id]
    );

    return {
      ...order,
      items
    };
  }

  // Update order status
  static async updateStatus(id, status) {
    const [result] = await db.query(
      'UPDATE orders SET status = ? WHERE id = ?',
      [status, id]
    );

    return result.affectedRows > 0;
  }

  // Update payment status
  static async updatePaymentStatus(id, paymentStatus) {
    const [result] = await db.query(
      'UPDATE orders SET payment_status = ? WHERE id = ?',
      [paymentStatus, id]
    );

    return result.affectedRows > 0;
  }

  // Delete order
  static async delete(id) {
    const connection = await db.getConnection();
    
    try {
      await connection.beginTransaction();

      // Get order items to restore stock
      const [items] = await connection.query(
        'SELECT product_id, quantity FROM order_items WHERE order_id = ?',
        [id]
      );

      // Restore product stock
      for (const item of items) {
        await connection.query(
          'UPDATE products SET stock = stock + ?, sold_count = sold_count - ? WHERE id = ?',
          [item.quantity, item.quantity, item.product_id]
        );
      }

      // Delete order (cascade will delete order_items)
      await connection.query('DELETE FROM orders WHERE id = ?', [id]);

      await connection.commit();
      return true;
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  }

  // Get order statistics
  static async getStatistics() {
    const [stats] = await db.query(`
      SELECT 
        COUNT(*) as total_orders,
        COALESCE(SUM(total), 0) as total_revenue,
        COALESCE(SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END), 0) as pending_orders,
        COALESCE(SUM(CASE WHEN status = 'processing' THEN 1 ELSE 0 END), 0) as processing_orders,
        COALESCE(SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END), 0) as completed_orders,
        COALESCE(SUM(CASE WHEN status = 'cancelled' THEN 1 ELSE 0 END), 0) as cancelled_orders
      FROM orders
    `);

    return stats[0];
  }

  // Get revenue by date range
  static async getRevenueByDateRange(startDate, endDate) {
    const [result] = await db.query(
      `SELECT 
        DATE(created_at) as date,
        COUNT(*) as orders,
        SUM(total) as revenue
      FROM orders
      WHERE created_at BETWEEN ? AND ? AND status = 'completed'
      GROUP BY DATE(created_at)
      ORDER BY date ASC`,
      [startDate, endDate]
    );

    return result;
  }
}

module.exports = Order;