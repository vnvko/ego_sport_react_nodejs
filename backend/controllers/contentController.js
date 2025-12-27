const db = require('../config/database');
const fs = require('fs');
const path = require('path');
const { validateEmail } = require('../utils/validateInput');

// ============ NEWS ============

// Lấy tất cả tin tức (public)
exports.getAllNews = async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 20;
    const [news] = await db.execute(
      'SELECT * FROM news WHERE status = "active" ORDER BY created_at DESC LIMIT ?',
      [limit]
    );

    res.json({
      success: true,
      data: news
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

// Lấy tin tức theo ID (public)
exports.getNewsById = async (req, res) => {
  try {
    const { id } = req.params;
    const [[news]] = await db.execute('SELECT * FROM news WHERE id = ? AND status = "active"', [id]);
    
    if (!news) {
      return res.status(404).json({ 
        success: false,
        message: 'Không tìm thấy tin tức' 
      });
    }

    // Tăng view count
    await db.execute('UPDATE news SET view_count = COALESCE(view_count, 0) + 1 WHERE id = ?', [id]);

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

// Đăng ký nhận tin (newsletter)
exports.subscribe = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email || !validateEmail(email)) {
      return res.status(400).json({ success: false, message: 'Email không hợp lệ' });
    }

    const subsPath = path.join(__dirname, '..', 'subscriptions.json');
    let subs = [];
    if (fs.existsSync(subsPath)) {
      try { subs = JSON.parse(fs.readFileSync(subsPath, 'utf8') || '[]'); } catch (e) { subs = []; }
    }

    // Avoid duplicates
    if (!subs.find(s => s.email === email)) {
      subs.push({ email, created_at: new Date().toISOString() });
      fs.writeFileSync(subsPath, JSON.stringify(subs, null, 2));
    }

    res.json({ success: true, message: 'Đăng ký nhận tin thành công' });
  } catch (error) {
    console.error('Subscribe error:', error);
    res.status(500).json({ success: false, message: 'Lỗi đăng ký nhận tin' });
  }
};

// ============ PROMOTIONS ============

// Lấy tất cả khuyến mãi đang hoạt động (public)
exports.getAllPromotions = async (req, res) => {
  try {
    const [promotions] = await db.execute(
      `SELECT * FROM promotions 
       WHERE status = "active" 
       AND start_date <= CURDATE() 
       AND end_date >= CURDATE()
       ORDER BY created_at DESC`
    );

    res.json({
      success: true,
      data: promotions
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

// ============ SETTINGS ============

// Lấy settings (public - chỉ lấy contact info)
exports.getSettings = async (req, res) => {
  try {
    const [settings] = await db.execute(
      'SELECT setting_key, setting_value FROM settings WHERE setting_group = "contact" OR setting_group = "company"'
    );
    
    const settingsObj = {};
    settings.forEach(setting => {
      settingsObj[setting.setting_key] = setting.setting_value;
    });

    res.json({
      success: true,
      data: settingsObj
    });
  } catch (error) {
    console.error('Get settings error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Lỗi khi lấy cài đặt', 
      error: error.message 
    });
  }
};

module.exports = exports;
