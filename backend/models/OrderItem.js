const db = require('../config/database');

class OrderItem {
  // Create order item
  static async create(itemData) {
    const {
      order_id,
      product_id,
      product_name,
      product_image,
      size,
      price,
      quantity,
      total
    } = itemData;

    const [result] = await db.query(
      `INSERT INTO order_items 
      (order_id, product_id, product_name, product_image, size, price, quantity, total) 
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [order_id, product_id, product_name, product_image, size, price, quantity, total]
    );

    return result.insertId;
  }

  // Get all items for an order
  static async getByOrderId(orderId) {
    const [items] = await db.query(
      'SELECT * FROM order_items WHERE order_id = ? ORDER BY id ASC',
      [orderId]
    );
    return items;
  }

  // Get single item
  static async findById(id) {
    const [items] = await db.query(
      'SELECT * FROM order_items WHERE id = ?',
      [id]
    );
    return items[0];
  }

  // Update order item
  static async update(id, itemData) {
    const fields = [];
    const values = [];

    Object.keys(itemData).forEach(key => {
      if (itemData[key] !== undefined) {
        fields.push(`${key} = ?`);
        values.push(itemData[key]);
      }
    });

    if (fields.length === 0) return false;

    values.push(id);

    const [result] = await db.query(
      `UPDATE order_items SET ${fields.join(', ')} WHERE id = ?`,
      values
    );

    return result.affectedRows > 0;
  }

  // Delete order item
  static async delete(id) {
    const [result] = await db.query('DELETE FROM order_items WHERE id = ?', [id]);
    return result.affectedRows > 0;
  }

  // Delete all items for an order
  static async deleteByOrderId(orderId) {
    const [result] = await db.query(
      'DELETE FROM order_items WHERE order_id = ?',
      [orderId]
    );
    return result.affectedRows;
  }

  // Get total quantity for an order
  static async getTotalQuantity(orderId) {
    const [result] = await db.query(
      'SELECT SUM(quantity) as total_quantity FROM order_items WHERE order_id = ?',
      [orderId]
    );
    return result[0].total_quantity || 0;
  }

  // Get total amount for an order
  static async getTotalAmount(orderId) {
    const [result] = await db.query(
      'SELECT SUM(total) as total_amount FROM order_items WHERE order_id = ?',
      [orderId]
    );
    return result[0].total_amount || 0;
  }
}

module.exports = OrderItem;