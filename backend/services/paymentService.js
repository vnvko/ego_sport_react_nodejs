const crypto = require('crypto');

// VNPay configuration
const vnpayConfig = {
  vnp_TmnCode: process.env.VNPAY_TMN_CODE || '',
  vnp_HashSecret: process.env.VNPAY_HASH_SECRET || '',
  vnp_Url: process.env.VNPAY_URL || 'https://sandbox.vnpayment.vn/paymentv2/vpcpay.html',
  vnp_ReturnUrl: process.env.VNPAY_RETURN_URL || 'http://localhost:3000/payment/callback'
};

// Momo configuration
const momoConfig = {
  partnerCode: process.env.MOMO_PARTNER_CODE || '',
  accessKey: process.env.MOMO_ACCESS_KEY || '',
  secretKey: process.env.MOMO_SECRET_KEY || '',
  endpoint: process.env.MOMO_ENDPOINT || 'https://test-payment.momo.vn/v2/gateway/api/create',
  returnUrl: process.env.MOMO_RETURN_URL || 'http://localhost:3000/payment/callback',
  notifyUrl: process.env.MOMO_NOTIFY_URL || 'http://localhost:5000/api/payment/momo/callback'
};

// Sort object by key
const sortObject = (obj) => {
  const sorted = {};
  const keys = Object.keys(obj).sort();
  keys.forEach(key => {
    sorted[key] = obj[key];
  });
  return sorted;
};

// Create VNPay payment URL
const createVNPayPaymentUrl = (order, ipAddr) => {
  try {
    const date = new Date();
    const createDate = date.toISOString().slice(0, 19).replace(/[-:T]/g, '');
    const expireDate = new Date(date.getTime() + 15 * 60000).toISOString().slice(0, 19).replace(/[-:T]/g, '');

    let vnp_Params = {
      vnp_Version: '2.1.0',
      vnp_Command: 'pay',
      vnp_TmnCode: vnpayConfig.vnp_TmnCode,
      vnp_Locale: 'vn',
      vnp_CurrCode: 'VND',
      vnp_TxnRef: order.order_number,
      vnp_OrderInfo: `Thanh toan don hang ${order.order_number}`,
      vnp_OrderType: 'other',
      vnp_Amount: order.total * 100, // VNPay requires amount in smallest unit
      vnp_ReturnUrl: vnpayConfig.vnp_ReturnUrl,
      vnp_IpAddr: ipAddr,
      vnp_CreateDate: createDate,
      vnp_ExpireDate: expireDate
    };

    vnp_Params = sortObject(vnp_Params);

    const signData = new URLSearchParams(vnp_Params).toString();
    const hmac = crypto.createHmac('sha512', vnpayConfig.vnp_HashSecret);
    const signed = hmac.update(Buffer.from(signData, 'utf-8')).digest('hex');
    vnp_Params['vnp_SecureHash'] = signed;

    const paymentUrl = vnpayConfig.vnp_Url + '?' + new URLSearchParams(vnp_Params).toString();

    return {
      success: true,
      paymentUrl
    };
  } catch (error) {
    console.error('VNPay error:', error);
    return {
      success: false,
      message: 'Lỗi tạo link thanh toán VNPay',
      error: error.message
    };
  }
};

// Verify VNPay callback
const verifyVNPayCallback = (vnp_Params) => {
  try {
    const secureHash = vnp_Params['vnp_SecureHash'];
    delete vnp_Params['vnp_SecureHash'];
    delete vnp_Params['vnp_SecureHashType'];

    const sortedParams = sortObject(vnp_Params);
    const signData = new URLSearchParams(sortedParams).toString();
    const hmac = crypto.createHmac('sha512', vnpayConfig.vnp_HashSecret);
    const signed = hmac.update(Buffer.from(signData, 'utf-8')).digest('hex');

    if (secureHash === signed) {
      return {
        success: true,
        isValid: true,
        orderNumber: vnp_Params['vnp_TxnRef'],
        amount: vnp_Params['vnp_Amount'] / 100,
        responseCode: vnp_Params['vnp_ResponseCode']
      };
    } else {
      return {
        success: false,
        isValid: false,
        message: 'Chữ ký không hợp lệ'
      };
    }
  } catch (error) {
    return {
      success: false,
      message: 'Lỗi xác thực callback VNPay',
      error: error.message
    };
  }
};

// Create Momo payment
const createMomoPayment = async (order) => {
  try {
    const orderId = order.order_number;
    const requestId = orderId + new Date().getTime();
    const amount = order.total.toString();
    const orderInfo = `Thanh toan don hang ${order.order_number}`;
    const requestType = 'captureWallet';

    const rawSignature = `accessKey=${momoConfig.accessKey}&amount=${amount}&extraData=&ipnUrl=${momoConfig.notifyUrl}&orderId=${orderId}&orderInfo=${orderInfo}&partnerCode=${momoConfig.partnerCode}&redirectUrl=${momoConfig.returnUrl}&requestId=${requestId}&requestType=${requestType}`;
    
    const signature = crypto
      .createHmac('sha256', momoConfig.secretKey)
      .update(rawSignature)
      .digest('hex');

    const requestBody = {
      partnerCode: momoConfig.partnerCode,
      accessKey: momoConfig.accessKey,
      requestId: requestId,
      amount: amount,
      orderId: orderId,
      orderInfo: orderInfo,
      redirectUrl: momoConfig.returnUrl,
      ipnUrl: momoConfig.notifyUrl,
      requestType: requestType,
      extraData: '',
      lang: 'vi',
      signature: signature
    };

    // Note: In production, you would make actual HTTP request to Momo
    // const response = await axios.post(momoConfig.endpoint, requestBody);

    return {
      success: true,
      paymentUrl: `${momoConfig.endpoint}?orderId=${orderId}`, // Mock URL
      requestId: requestId
    };
  } catch (error) {
    console.error('Momo error:', error);
    return {
      success: false,
      message: 'Lỗi tạo link thanh toán Momo',
      error: error.message
    };
  }
};

// Verify Momo callback
const verifyMomoCallback = (momoParams) => {
  try {
    const {
      partnerCode,
      accessKey,
      requestId,
      amount,
      orderId,
      orderInfo,
      orderType,
      transId,
      message,
      localMessage,
      responseTime,
      errorCode,
      payType,
      extraData,
      signature
    } = momoParams;

    const rawSignature = `accessKey=${accessKey}&amount=${amount}&extraData=${extraData}&message=${message}&orderId=${orderId}&orderInfo=${orderInfo}&orderType=${orderType}&partnerCode=${partnerCode}&payType=${payType}&requestId=${requestId}&responseTime=${responseTime}&resultCode=${errorCode}&transId=${transId}`;
    
    const calculatedSignature = crypto
      .createHmac('sha256', momoConfig.secretKey)
      .update(rawSignature)
      .digest('hex');

    if (signature === calculatedSignature) {
      return {
        success: true,
        isValid: true,
        orderNumber: orderId,
        amount: amount,
        transactionId: transId,
        errorCode: errorCode
      };
    } else {
      return {
        success: false,
        isValid: false,
        message: 'Chữ ký không hợp lệ'
      };
    }
  } catch (error) {
    return {
      success: false,
      message: 'Lỗi xác thực callback Momo',
      error: error.message
    };
  }
};

// COD - Cash on Delivery
const createCODPayment = (order) => {
  return {
    success: true,
    method: 'COD',
    message: 'Thanh toán khi nhận hàng',
    orderId: order.order_number
  };
};

module.exports = {
  createVNPayPaymentUrl,
  verifyVNPayCallback,
  createMomoPayment,
  verifyMomoCallback,
  createCODPayment
};