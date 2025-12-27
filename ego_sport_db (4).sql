-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Dec 27, 2025 at 05:41 PM
-- Server version: 10.4.32-MariaDB
-- PHP Version: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `ego_sport_db`
--

-- --------------------------------------------------------

--
-- Table structure for table `categories`
--

CREATE TABLE `categories` (
  `id` int(11) NOT NULL,
  `name` varchar(255) NOT NULL,
  `slug` varchar(255) NOT NULL,
  `icon` varchar(50) DEFAULT NULL,
  `description` text DEFAULT NULL,
  `status` enum('active','inactive') DEFAULT 'active',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `categories`
--

INSERT INTO `categories` (`id`, `name`, `slug`, `icon`, `description`, `status`, `created_at`, `updated_at`) VALUES
(1, 'Thể thao', 'the-thao', '👟', 'Giày thể thao chuyên dụng cho tập luyện', 'active', '2025-12-14 16:55:43', '2025-12-14 16:55:43'),
(2, 'Sneaker', 'sneaker', '👟', 'Giày sneaker thời trang', 'active', '2025-12-14 16:55:43', '2025-12-14 16:55:43'),
(3, 'Boots', 'boots', '👢', 'Giày boots phong cách', 'active', '2025-12-14 16:55:43', '2025-12-14 16:55:43'),
(4, 'Cao gót', 'cao-got', '👠', 'Giày cao gót nữ', 'active', '2025-12-14 16:55:43', '2025-12-14 16:55:43'),
(5, 'Dép bệt', 'dep-bet', '🩴', 'Dép bệt thoải mái', 'active', '2025-12-14 16:55:43', '2025-12-14 16:55:43'),
(6, 'Dé gỗ', 'de-go', '🥿', 'Dép gỗ truyền thống', 'active', '2025-12-14 16:55:43', '2025-12-14 16:55:43'),
(7, 'Giày búp bê', 'giay-bup-be', '🎀', 'Giày búp bê nữ', 'active', '2025-12-14 16:55:43', '2025-12-14 16:55:43');

-- --------------------------------------------------------

--
-- Table structure for table `news`
--

CREATE TABLE `news` (
  `id` int(11) NOT NULL,
  `title` varchar(255) NOT NULL,
  `slug` varchar(255) NOT NULL,
  `summary` text DEFAULT NULL,
  `content` longtext NOT NULL,
  `category` enum('news','guide','review','event') DEFAULT 'news',
  `featured_image` varchar(255) DEFAULT NULL,
  `author` varchar(100) DEFAULT NULL,
  `views` int(11) DEFAULT 0,
  `status` enum('draft','published','hidden') DEFAULT 'draft',
  `published_at` datetime DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `news`
--

INSERT INTO `news` (`id`, `title`, `slug`, `summary`, `content`, `category`, `featured_image`, `author`, `views`, `status`, `published_at`, `created_at`, `updated_at`) VALUES
(1, 'Top 10 Giày Chạy Bộ Tốt Nhất 2024', 'top-10-giay-chay-bo-tot-nhat-2024', 'Danh sách 10 đôi giày chạy bộ được yêu thích nhất năm 2024 với đầy đủ đánh giá chi tiết.', '<h2>Giới thiệu</h2><p>Chạy bộ là một trong những hoạt động thể thao phổ biến nhất hiện nay. Để có trải nghiệm chạy tốt nhất, việc chọn một đôi giày phù hợp là vô cùng quan trọng.</p><h2>Top 10 Giày Chạy Bộ</h2><ol><li>Nike Air Zoom Pegasus</li><li>Adidas Ultraboost</li><li>New Balance Fresh Foam</li></ol>', '', '/uploads/products/sale-giay-cuoi-nam-1766594181601-706650801.png', 'Admin', 0, 'published', '2024-12-01 10:00:00', '2025-12-14 16:55:44', '2025-12-24 16:36:21'),
(2, 'Cách Phối Đồ Với Giày Sneaker', 'cach-phoi-do-voi-giay-sneaker', 'Hướng dẫn chi tiết cách phối đồ với giày sneaker để luôn nổi bật và thời trang.', '<h2>Nguyên tắc cơ bản</h2><p>Phối đồ với sneaker không khó như bạn nghĩ. Hãy theo dõi những nguyên tắc cơ bản sau...</p>', '', '/uploads/products/LDP-voucher-1236x700-1766594239675-776916335.png', 'Admin', 0, 'published', '2024-12-05 14:30:00', '2025-12-14 16:55:44', '2025-12-24 16:37:19'),
(3, 'Review Nike Air Max 2024', 'review-nike-air-max-2024', 'Đánh giá chi tiết về dòng giày Nike Air Max 2024 - Có đáng để đầu tư?', '<h2>Thiết kế</h2><p>Nike Air Max 2024 mang đến thiết kế hoàn toàn mới...</p>', '', '/uploads/products/pop-up-don-kho-2024-1766594252756-150256792.jpg', 'Admin', 0, 'published', '2024-12-10 09:00:00', '2025-12-14 16:55:44', '2025-12-24 16:37:32'),
(4, 'asas', 'asas', '', 'ãassấc', '', '/uploads/products/LDP-voucher-1236x700-1766594349761-319989098.png', 'Admin', 0, '', NULL, '2025-12-24 16:38:52', '2025-12-24 16:39:09');

-- --------------------------------------------------------

--
-- Table structure for table `orders`
--

CREATE TABLE `orders` (
  `id` int(11) NOT NULL,
  `order_number` varchar(50) NOT NULL,
  `user_id` int(11) NOT NULL,
  `customer_name` varchar(255) NOT NULL,
  `customer_email` varchar(255) NOT NULL,
  `customer_phone` varchar(20) NOT NULL,
  `shipping_address` text NOT NULL,
  `shipping_district` varchar(100) DEFAULT NULL,
  `shipping_city` varchar(100) DEFAULT NULL,
  `note` text DEFAULT NULL,
  `subtotal` decimal(10,2) NOT NULL,
  `shipping_fee` decimal(10,2) DEFAULT 0.00,
  `total` decimal(10,2) NOT NULL,
  `payment_method` enum('cod','bank','card') DEFAULT 'cod',
  `payment_status` enum('pending','paid') DEFAULT 'pending',
  `status` enum('pending','processing','completed','cancelled') DEFAULT 'pending',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `order_items`
--

CREATE TABLE `order_items` (
  `id` int(11) NOT NULL,
  `order_id` int(11) NOT NULL,
  `product_id` int(11) NOT NULL,
  `product_name` varchar(255) NOT NULL,
  `product_image` varchar(255) DEFAULT NULL,
  `size` varchar(10) DEFAULT NULL,
  `price` decimal(10,2) NOT NULL,
  `quantity` int(11) NOT NULL,
  `total` decimal(10,2) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `products`
--

CREATE TABLE `products` (
  `id` int(11) NOT NULL,
  `name` varchar(255) NOT NULL,
  `slug` varchar(255) NOT NULL,
  `description` text DEFAULT NULL,
  `category_id` int(11) NOT NULL,
  `brand` varchar(100) DEFAULT NULL,
  `price` decimal(10,2) NOT NULL,
  `original_price` decimal(10,2) DEFAULT NULL,
  `stock` int(11) DEFAULT 0,
  `sizes` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`sizes`)),
  `colors` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`colors`)),
  `images` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`images`)),
  `sku` varchar(100) DEFAULT NULL,
  `is_new` tinyint(1) DEFAULT 0,
  `is_featured` tinyint(1) DEFAULT 0,
  `status` enum('active','inactive') DEFAULT 'active',
  `view_count` int(11) DEFAULT 0,
  `sold_count` int(11) DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `products`
--

INSERT INTO `products` (`id`, `name`, `slug`, `description`, `category_id`, `brand`, `price`, `original_price`, `stock`, `sizes`, `colors`, `images`, `sku`, `is_new`, `is_featured`, `status`, `view_count`, `sold_count`, `created_at`, `updated_at`) VALUES
(9, 'Giày Nike Air Jordan 1 Low Panda W DC0774-101', 'giay-nike-air-jordan-1-low-panda-w-dc0774-101', 'Giày Nike Air Jordan 1 Low Panda W\r\nThương hiệu: Nike\r\n\r\nMã sản phẩm: DC0774-101\r\n\r\nChất liệu: Da cao cấp\r\n\r\nTình trạng: Hàng Fullbox - New 100%\r\n\r\nCam kết chính hãng 100%\r\n\r\nLưu ý: Đối với các sản phẩm hết hàng sẵn hoặc hết size bạn cần, Quý khách có thể liên hệ với Deestore để sử dụng dịch vụ ORDER sản phẩm của chúng tôi.\r\n\r\n', 2, 'nike', 2790000.00, 4500000.00, 100, '[39,40,41,42,43,44,45]', '[]', '[\"/uploads/products/screenshot_2023.03.13_12.44.00.832_4e14aabd74f5425e9a97143fffb13dfc-600x600-1-1765867210309-844521832.png\",\"/uploads/products/screenshot_2023.03.13_12.44.12.748_bf02520a31244ce5a0647abf60988f90-600x599-1-768x678-1765867210312-505222292.png\",\"/uploads/products/screenshot_2023.03.13_12.44.10.249_e06732abffbf476ba78c8933ee8d6b89-600x600-1-768x677-1765867210314-861857477.png\",\"/uploads/products/1169692_01.jpg_34a836dd9cb541b4bb01484878ea864c-600x293-1-768x375-1765867210315-649514912.png\"]', '', 0, 0, 'active', 2, 0, '2025-12-16 06:34:34', '2025-12-16 06:40:10'),
(10, 'Giày Nike Air Jordan 1 Low ‘Purple Sail’ DC0774-502', 'giay-nike-air-jordan-1-low-purple-sail-dc0774-502', 'Mua Giày Nike Air Jordan 1 Low ‘Purple Sail’ DC0774-502  chính hãng 100% có sẵn tại Jordan 1. Giao hàng miễn phí trong 1 ngày. Cam kết đền tiền X5 nếu phát hiện Fake. Đổi trả miễn phí size. MUA NGAY!', 2, 'nike', 3500000.00, 3.50, 999, '[39,40,41,42,43,44,45]', '[]', '[\"/uploads/products/DC0774-502-768x378-1765867339599-708574392.png\",\"/uploads/products/air_jordan_1_low_sky_j_purple__1694687527_65bd0133_progressive-1765867339601-723620375.png\",\"/uploads/products/1f1bb38519c3a24f-1765867339607-810202928.png\",\"/uploads/products/1000563461830_i1_750-768x676-1765867339610-479020840.png\",\"/uploads/products/b1e10be649b4103e58f6dc3eb1caad8e-768x675-1765867339611-184849334.png\"]', '', 0, 0, 'active', 2, 0, '2025-12-16 06:42:19', '2025-12-27 16:22:04'),
(11, 'Giày Thể Thao Nam Nữ Siêu Nhẹ Chạy Bộ Tập Gym Cực Êm Free Ship - Video Thật', 'giay-the-thao-nam-nu-sieu-nhe-chay-bo-tap-gym-cuc-em-free-ship-video-that', '- Cam kết Video , ảnh thật 100% shop tự quay , chụp . - Miễn phí đổi trả 2 chiều nếu shop giao nhầm sz khách đặt , sp lỗi - Bảo hành keo , đế 12 thángTiêu chí chất lượng là số 1 – không bán hàng kém chất lượng Thông tin sản phẩm giày nam : - Chất liệu vải dệt cao cấp khiến giày thoáng khí không gây mùi - Đế giày chất liệu cao cấp đi SIÊU NHẸ mang lại sự êm ái khi mang - Thiết kế phong cách, trẻ trung, năng động, tôn dáng khi đi giày - Form ôm chân thoải mái ngay cả khi mang giày cả ngày dài #giay #the #thao #nam #sneaker #giaynam #giaythethao #giaysneaekr #gia #re #dep #giayluoi #giaycongso #giaytangchieucao #giaytrang #giàynam #giàythểthaonam', 1, 'converse', 22900000.00, 229.00, 1000, '[]', '[]', '[\"/uploads/products/sg-11134201-22100-h0nrfux8oqive4-1765867561601-774418977.jpg\",\"/uploads/products/879c6f0c9b07a488c7ae1eee956fcf36 - Copy-1765867561602-319577499.jpg\",\"/uploads/products/879c6f0c9b07a488c7ae1eee956fcf36-1765867561603-980977824.jpg\",\"/uploads/products/cad8082ddf9c44c0282f57b8a9cd2224-1765867561603-365992780.jpg\"]', '', 0, 0, 'active', 0, 0, '2025-12-16 06:46:01', '2025-12-16 06:52:38'),
(12, 'Giày Nike Air Jordan 1 Low ‘White Univeristy Red’ 553558-118', 'giay-nike-air-jordan-1-low-white-univeristy-red-553558-118', 'Mua Giày Nike Air Jordan 1 Low ‘White Univeristy Red’ 553558-118 chính hãng 100% có sẵn tại Jordan 1. Giao hàng miễn phí trong 1 ngày. Cam kết đền tiền X5 nếu phát hiện Fake. Đổi trả miễn phí size. Mua ngay!', 1, 'nike', 5900000.00, 5.90, 100, '[]', '[]', '[\"/uploads/products/553558-118-768x372-1765867710360-734313170.png\",\"/uploads/products/ir-jordan-1-low-white-university-red-553558-118-release-20210409-8__1__2def24765797466888880a6f9cf02c82-1765867710361-296828931.png\",\"/uploads/products/90_jordan-1-low-white-university-red-black-553558-118-5-l4F5j1DYFJ - Copy-1765867710374-735087549.png\",\"/uploads/products/admin.vuahanghieu_785ace084c4e48_0bfe8b553b36431894bcc0369a6e3d81-1-768x677 - Copy-1765867710378-750600960.png\",\"/uploads/products/air-jordan-1-low-meskie-sneakersy-bialy-553558-118_2_512061e6b7cd4748b82a254572ec4d7b-768x675-1765867710389-857221681.png\"]', '', 0, 0, 'active', 0, 0, '2025-12-16 06:48:30', '2025-12-16 06:52:26'),
(13, 'Giày Adidas Yeezy Boost 700 ‘Wave Runner’ B75571', 'giay-adidas-yeezy-boost-700-wave-runner-b75571', 'Mua Giày Adidas Yeezy Boost 700 ‘Wave Runner’ B75571 chính hãng 100% có sẵn tại Jordan 1. Giao hàng miễn phí trong 1 ngày. Cam kết đền tiền X5 nếu phát hiện Fake. Đổi trả miễn phí size. FREE vệ sinh giày trọn đời. MUA NGAY!', 1, 'nike', 9900000.00, 9.90, 100, '[]', '[]', '[\"/uploads/products/B75571-768x368-1765867790842-144273907.webp\",\"/uploads/products/8581bb34-dnhfcz9vyaarca-_6e4ff40e9dbe49b1a6332ab09a4460e7_712d28aaefbd4cd2958c4e942a9a1ffe-1765867833275-782818224.jpg\",\"/uploads/products/ebyfvfnx4aazc-a_b20d1368642c452a929a7d7d115d6794_704a844e4ba94fbfac0d6c4c6868073f-1765867833275-370292985.jpg\",\"/uploads/products/wave-runner-og-_-sneaker-shouts-2063_53c291cde8ca4c1898a1ecdd138010a7_662b14ce400f45da8a8d0218bd544ae5-1765867833277-378525253.jpg\",\"/uploads/products/f2d5c59fc9f32873aaa3233f263ddb90_84a3af874bf8475190b3f1d6582aba15_9bd2b1b258884f0a9828a76eed7ec5a2-768x768-1765867833277-114067332.jpeg\"]', '', 0, 0, 'active', 2, 0, '2025-12-16 06:49:50', '2025-12-16 06:59:34');

-- --------------------------------------------------------

--
-- Table structure for table `promotions`
--

CREATE TABLE `promotions` (
  `id` int(11) NOT NULL,
  `title` varchar(255) NOT NULL,
  `slug` varchar(255) NOT NULL,
  `description` text DEFAULT NULL,
  `code` varchar(50) NOT NULL,
  `discount_type` enum('percentage','fixed') DEFAULT 'percentage',
  `discount_value` decimal(10,2) NOT NULL,
  `min_order_value` decimal(10,2) DEFAULT 0.00,
  `max_discount_amount` decimal(10,2) DEFAULT NULL,
  `usage_limit` int(11) DEFAULT NULL COMMENT 'NULL = unlimited',
  `used_count` int(11) DEFAULT 0,
  `start_date` date NOT NULL,
  `end_date` date NOT NULL,
  `status` enum('active','inactive','expired') DEFAULT 'active',
  `image` varchar(255) DEFAULT NULL,
  `terms` text DEFAULT NULL COMMENT 'Điều kiện áp dụng',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `promotions`
--

INSERT INTO `promotions` (`id`, `title`, `slug`, `description`, `code`, `discount_type`, `discount_value`, `min_order_value`, `max_discount_amount`, `usage_limit`, `used_count`, `start_date`, `end_date`, `status`, `image`, `terms`, `created_at`, `updated_at`) VALUES
(1, 'Giảm 20% cho đơn hàng đầu tiên', 'giam-20-cho-don-hang-dau-tien', 'Giảm giá 20% cho khách hàng mới đặt hàng lần đầu', 'SPORT20', 'percentage', 20.00, 0.00, NULL, NULL, 0, '2024-01-01', '2025-12-31', 'active', '/uploads/products/sale-giay-cuoi-nam-1765868339530-367706912.png', 'Áp dụng cho khách hàng mới', '2025-12-14 16:55:44', '2025-12-16 06:58:59'),
(2, 'Freeship cho đơn từ 500K', 'freeship-cho-don-tu-500k', 'Miễn phí vận chuyển cho đơn hàng từ 500.000đ', 'FREESHIP', 'fixed', 30000.00, 500000.00, NULL, NULL, 0, '2024-01-01', '2025-12-31', 'active', '/uploads/promotions/promo2.jpg', 'Áp dụng toàn quốc', '2025-12-14 16:55:44', '2025-12-14 16:55:44'),
(3, 'Giảm 100K cho đơn từ 1 triệu', 'giam-100k-cho-don-tu-1-trieu', 'Giảm ngay 100.000đ cho đơn hàng từ 1.000.000đ', 'SAVE100K', 'fixed', 100000.00, 1000000.00, NULL, NULL, 0, '2024-01-01', '2025-12-31', 'active', '/uploads/promotions/promo3.jpg', 'Không áp dụng cùng mã khác', '2025-12-14 16:55:44', '2025-12-14 16:55:44');

-- --------------------------------------------------------

--
-- Table structure for table `settings`
--

CREATE TABLE `settings` (
  `id` int(11) NOT NULL,
  `setting_key` varchar(100) NOT NULL,
  `setting_value` text DEFAULT NULL,
  `setting_group` varchar(50) DEFAULT NULL,
  `description` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `settings`
--

INSERT INTO `settings` (`id`, `setting_key`, `setting_value`, `setting_group`, `description`, `created_at`, `updated_at`) VALUES
(1, 'contact_phone', '09676941148', 'contact', 'Số điện thoại liên hệ', '2025-12-14 16:55:43', '2025-12-16 06:54:36'),
(2, 'contact_hotline', '1900 0234', 'contact', 'Hotline', '2025-12-14 16:55:43', '2025-12-14 16:55:43'),
(3, 'contact_email', 'support@egosport.com', 'contact', 'Email hỗ trợ', '2025-12-14 16:55:43', '2025-12-14 16:55:43'),
(4, 'contact_email_order', 'info@egosport.com', 'contact', 'Email thương mại', '2025-12-14 16:55:43', '2025-12-14 16:55:43'),
(5, 'contact_address_1', '123 Đường ABC, Phường XYZ', 'contact', 'Địa chỉ cửa hàng 1', '2025-12-14 16:55:43', '2025-12-14 16:55:43'),
(6, 'contact_address_2', 'Quận 1, TP. Hồ Chí Minh', 'contact', 'Địa chỉ cửa hàng 2', '2025-12-14 16:55:43', '2025-12-14 16:55:43'),
(7, 'working_hours', 'Thứ 2 - Chủ nhật\n8:00 - 22:00', 'contact', 'Giờ làm việc', '2025-12-14 16:55:43', '2025-12-14 16:55:43'),
(8, 'company_name', 'vnvko Sport', 'company', 'Tên công ty', '2025-12-14 16:55:43', '2025-12-16 06:54:36'),
(9, 'company_description', 'Chuyên cung cấp giày thể thao chính hãng, uy tín, chất lượng cao.', 'company', 'Mô tả công ty', '2025-12-14 16:55:43', '2025-12-14 16:55:43'),
(10, 'company_logo', '/uploads/logo.png', 'company', 'Logo công ty', '2025-12-14 16:55:43', '2025-12-14 16:55:43'),
(11, 'company_favicon', '/uploads/favicon.ico', 'company', 'Favicon', '2025-12-14 16:55:43', '2025-12-14 16:55:43'),
(12, 'social_facebook', 'https://facebook.com/egosport', 'social', 'Facebook URL', '2025-12-14 16:55:43', '2025-12-14 16:55:43'),
(13, 'social_instagram', 'https://instagram.com/egosport', 'social', 'Instagram URL', '2025-12-14 16:55:43', '2025-12-14 16:55:43'),
(14, 'social_youtube', 'https://youtube.com/egosport', 'social', 'YouTube URL', '2025-12-14 16:55:43', '2025-12-14 16:55:43'),
(15, 'social_tiktok', 'https://tiktok.com/@egosport', 'social', 'TikTok URL', '2025-12-14 16:55:43', '2025-12-14 16:55:43'),
(16, 'social_zalo', '0905692334', 'social', 'Zalo', '2025-12-14 16:55:43', '2025-12-14 16:55:43'),
(17, 'seo_title', 'EGO Sport - Giày Thể Thao Chính Hãng', 'seo', 'SEO Title', '2025-12-14 16:55:43', '2025-12-14 16:55:43'),
(18, 'seo_description', 'Chuyên cung cấp giày thể thao chính hãng: Nike, Adidas, Converse, Vans với giá tốt nhất', 'seo', 'SEO Description', '2025-12-14 16:55:43', '2025-12-14 16:55:43'),
(19, 'seo_keywords', 'giày thể thao, giày sneaker, giày nike, giày adidas, giày converse, giày vans', 'seo', 'SEO Keywords', '2025-12-14 16:55:43', '2025-12-14 16:55:43'),
(20, 'shipping_fee', '30000', 'shipping', 'Phí ship mặc định', '2025-12-14 16:55:43', '2025-12-14 16:55:43'),
(21, 'free_shipping_from', '500000', 'shipping', 'Miễn ship từ (VNĐ)', '2025-12-14 16:55:43', '2025-12-14 16:55:43'),
(22, 'payment_methods', '[\"cod\",\"bank\",\"card\"]', 'payment', 'Phương thức thanh toán', '2025-12-14 16:55:43', '2025-12-14 16:55:43'),
(23, 'bank_name', 'Vietcombank', 'payment', 'Tên ngân hàng', '2025-12-14 16:55:43', '2025-12-14 16:55:43'),
(24, 'bank_account_number', '1234567890', 'payment', 'Số tài khoản', '2025-12-14 16:55:43', '2025-12-14 16:55:43'),
(25, 'bank_account_name', 'CONG TY EGO SPORT', 'payment', 'Tên chủ tài khoản', '2025-12-14 16:55:43', '2025-12-14 16:55:43'),
(26, 'contact_email_info', 'vnvko.data@gmail.com', NULL, NULL, '2025-12-16 06:54:36', '2025-12-16 06:54:36'),
(27, 'contact_address_line1', '23 TL31 KP3C phường An Phú Đong HCM', NULL, NULL, '2025-12-16 06:54:36', '2025-12-16 06:54:36'),
(28, 'contact_working_hours', '', NULL, NULL, '2025-12-16 06:54:36', '2025-12-16 06:54:36');

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `id` int(11) NOT NULL,
  `name` varchar(255) NOT NULL,
  `email` varchar(255) NOT NULL,
  `password` varchar(255) NOT NULL,
  `phone` varchar(20) DEFAULT NULL,
  `address` text DEFAULT NULL,
  `role` enum('customer','admin') DEFAULT 'customer',
  `status` enum('active','inactive') DEFAULT 'active',
  `avatar` varchar(255) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`id`, `name`, `email`, `password`, `phone`, `address`, `role`, `status`, `avatar`, `created_at`, `updated_at`) VALUES
(2, 'vnvko', 'A@gmail.com', '$2b$10$/MjpgPFjFBUaGx/7c.OE3.aLNOxPzaM5x7lmo9ojNrd2oPhQ386Rm', NULL, NULL, 'admin', 'active', NULL, '2025-12-16 06:26:59', '2025-12-16 06:27:14'),
(3, 'demo', 'demo@gmail.com', '$2b$10$CiAROqh8VCCtgvN6qaUmmuNFZciiFP5FAt4xFt9BI4YklMOKckwm2', NULL, NULL, 'customer', 'active', NULL, '2025-12-27 16:24:19', '2025-12-27 16:24:19');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `categories`
--
ALTER TABLE `categories`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `slug` (`slug`),
  ADD KEY `idx_slug` (`slug`);

--
-- Indexes for table `news`
--
ALTER TABLE `news`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `slug` (`slug`),
  ADD KEY `idx_slug` (`slug`),
  ADD KEY `idx_status` (`status`),
  ADD KEY `idx_category` (`category`),
  ADD KEY `idx_published` (`published_at`);
ALTER TABLE `news` ADD FULLTEXT KEY `idx_search` (`title`,`content`);

--
-- Indexes for table `orders`
--
ALTER TABLE `orders`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `order_number` (`order_number`),
  ADD KEY `idx_order_number` (`order_number`),
  ADD KEY `idx_user` (`user_id`),
  ADD KEY `idx_status` (`status`);

--
-- Indexes for table `order_items`
--
ALTER TABLE `order_items`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_order` (`order_id`),
  ADD KEY `idx_product` (`product_id`);

--
-- Indexes for table `products`
--
ALTER TABLE `products`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `slug` (`slug`),
  ADD KEY `idx_slug` (`slug`),
  ADD KEY `idx_category` (`category_id`),
  ADD KEY `idx_status` (`status`);
ALTER TABLE `products` ADD FULLTEXT KEY `idx_search` (`name`,`description`);

--
-- Indexes for table `promotions`
--
ALTER TABLE `promotions`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `code` (`code`),
  ADD UNIQUE KEY `slug` (`slug`),
  ADD KEY `idx_code` (`code`),
  ADD KEY `idx_status` (`status`),
  ADD KEY `idx_dates` (`start_date`,`end_date`);

--
-- Indexes for table `settings`
--
ALTER TABLE `settings`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `setting_key` (`setting_key`),
  ADD KEY `idx_key` (`setting_key`),
  ADD KEY `idx_group` (`setting_group`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `email` (`email`),
  ADD KEY `idx_email` (`email`),
  ADD KEY `idx_role` (`role`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `categories`
--
ALTER TABLE `categories`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=8;

--
-- AUTO_INCREMENT for table `news`
--
ALTER TABLE `news`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT for table `orders`
--
ALTER TABLE `orders`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `order_items`
--
ALTER TABLE `order_items`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `products`
--
ALTER TABLE `products`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=14;

--
-- AUTO_INCREMENT for table `promotions`
--
ALTER TABLE `promotions`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT for table `settings`
--
ALTER TABLE `settings`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=29;

--
-- AUTO_INCREMENT for table `users`
--
ALTER TABLE `users`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `orders`
--
ALTER TABLE `orders`
  ADD CONSTRAINT `orders_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `order_items`
--
ALTER TABLE `order_items`
  ADD CONSTRAINT `order_items_ibfk_1` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `order_items_ibfk_2` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `products`
--
ALTER TABLE `products`
  ADD CONSTRAINT `products_ibfk_1` FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
