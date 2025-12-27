const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Tạo thư mục uploads nếu chưa có
const createUploadFolders = () => {
  const folders = [
    'uploads',
    'uploads/products',
    'uploads/avatars',
    'uploads/categories'
  ];
  
  folders.forEach(folder => {
    const folderPath = path.join(__dirname, '..', folder);
    if (!fs.existsSync(folderPath)) {
      fs.mkdirSync(folderPath, { recursive: true });
      console.log(`✅ Created folder: ${folder}`);
    }
  });
};

// Gọi hàm tạo thư mục khi khởi động
createUploadFolders();

// Cấu hình storage cho multer
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    let uploadPath = 'uploads/';
    
    // Xác định thư mục dựa trên loại file
    if (req.baseUrl.includes('products')) {
      uploadPath += 'products';
    } else if (req.baseUrl.includes('users')) {
      uploadPath += 'avatars';
    } else if (req.baseUrl.includes('categories')) {
      uploadPath += 'categories';
    } else {
      uploadPath += 'products'; // Default
    }
    
    // Tạo thư mục nếu chưa có
    const fullPath = path.join(__dirname, '..', uploadPath);
    if (!fs.existsSync(fullPath)) {
      fs.mkdirSync(fullPath, { recursive: true });
    }
    
    cb(null, uploadPath);
  },
  filename: function (req, file, cb) {
    // Tạo tên file unique: timestamp-random-originalname
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    const nameWithoutExt = path.basename(file.originalname, ext);
    // Loại bỏ ký tự đặc biệt và chuyển sang slug
    const cleanName = nameWithoutExt
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
    
    // Đảm bảo tên file không quá dài
    const finalName = cleanName.length > 50 
      ? cleanName.substring(0, 50) 
      : cleanName;
    
    cb(null, `${finalName}-${uniqueSuffix}${ext}`);
  }
});

// File filter - chỉ cho phép ảnh
const fileFilter = (req, file, cb) => {
  const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
  
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Chỉ cho phép upload file ảnh (JPEG, PNG, GIF, WEBP)'), false);
  }
};

// Cấu hình multer
const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB
  }
});

// Helper function để xóa file
const deleteFile = (filePath) => {
  try {
    const fullPath = path.join(__dirname, '..', filePath);
    if (fs.existsSync(fullPath)) {
      fs.unlinkSync(fullPath);
      console.log(`✅ Deleted file: ${filePath}`);
      return true;
    }
  } catch (error) {
    console.error('❌ Error deleting file:', error);
    return false;
  }
};

// Helper function để xóa nhiều files
const deleteFiles = (filePaths) => {
  if (!Array.isArray(filePaths)) return false;
  
  filePaths.forEach(filePath => {
    if (filePath) deleteFile(filePath);
  });
  
  return true;
};

module.exports = {
  upload,
  deleteFile,
  deleteFiles,
  createUploadFolders
};