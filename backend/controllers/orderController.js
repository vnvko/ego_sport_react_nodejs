const Order = require('../models/Order');
const Product = require('../models/Product');

// @desc    Create order
// @route   POST /api/orders
// @access  Private
exports.createOrder = async (req, res, next) => {
  try {
    const {
      items,
      customer_name,
      customer_email,
      customer_phone,
      shipping_address,
      shipping_district,
      shipping_city,
      note,
      payment_method
    } = req.body;

    // Validate
    if (!items || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Giỏ hàng trống'
      });
    }

    if (!customer_name || !customer_email || !customer_phone || !shipping_address) {
      return res.status(400).json({
        success: false,
        message: 'Vui lòng nhập đầy đủ thông tin giao hàng'
      });
    }

    // Calculate totals
    let subtotal = 0;
    const orderItems = [];

    for (const item of items) {
      const product = await Product.findById(item.id);

      if (!product) {
        return res.status(404).json({
          success: false,
          message: `Sản phẩm ${item.name} không tồn tại`
        });
      }

      if (product.stock < item.quantity) {
        return res.status(400).json({
          success: false,
          message: `Sản phẩm ${product.name} không đủ số lượng`
        });
      }

      const price = product.price;
      const total = price * item.quantity;
      subtotal += total;

      orderItems.push({
        product_id: product.id,
        product_name: product.name,
        product_image: product.images[0],
        size: item.selectedSize,
        price,
        quantity: item.quantity,
        total
      });
    }

    // Calculate shipping fee
    const shipping_fee = subtotal >= 500000 ? 0 : 30000;
    const total = subtotal + shipping_fee;

    // Create order
    const orderId = await Order.create({
      user_id: req.user.id,
      customer_name,
      customer_email,
      customer_phone,
      shipping_address,
      shipping_district,
      shipping_city,
      note,
      subtotal,
      shipping_fee,
      total,
      payment_method,
      items: orderItems
    });

    const order = await Order.findById(orderId);

    res.status(201).json({
      success: true,
      message: 'Đặt hàng thành công',
      data: order
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get user orders
// @route   GET /api/orders/my-orders
// @access  Private
exports.getMyOrders = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const offset = (page - 1) * limit;

    const filters = {
      user_id: req.user.id,
      status: req.query.status,
      limit,
      offset
    };

    const [orders, total] = await Promise.all([
      Order.getAll(filters),
      Order.count({ user_id: req.user.id })
    ]);

    res.json({
      success: true,
      data: orders,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single order
// @route   GET /api/orders/:id
// @access  Private
exports.getOrder = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy đơn hàng'
      });
    }

    // Check if user owns this order
    if (order.user_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Bạn không có quyền xem đơn hàng này'
      });
    }

    res.json({
      success: true,
      data: order
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Cancel order
// @route   PUT /api/orders/:id/cancel
// @access  Private
exports.cancelOrder = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy đơn hàng'
      });
    }

    // Check if user owns this order
    if (order.user_id !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Bạn không có quyền hủy đơn hàng này'
      });
    }

    // Check if order can be cancelled
    if (order.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: 'Không thể hủy đơn hàng này'
      });
    }

    await Order.updateStatus(req.params.id, 'cancelled');

    res.json({
      success: true,
      message: 'Hủy đơn hàng thành công'
    });
  } catch (error) {
    next(error);
  }
};

module.exports = exports;