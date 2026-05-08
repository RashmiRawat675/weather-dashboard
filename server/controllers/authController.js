 const User = require('../models/User');
const otpStore = require('../utils/otpStrore');
const { generateToken } = require('../utils/jwt');
const { successResponse, errorResponse } = require('../utils/response');

// ─── Generate random 6-digit OTP ────────────────────────────
const generateOTP = () => Math.floor(100000 + Math.random() * 900000).toString();

// ─── Send OTP via SMS (demo: console log) ───────────────────
const sendSMS = async (phone, otp) => {
  // DEMO MODE: print to console
  console.log(`\n📱 ============================`);
  console.log(`   OTP for ${phone}: ${otp}`);
  console.log(`   Expires in ${process.env.OTP_EXPIRY_MINUTES || 5} minutes`);
  console.log(`==============================\n`);
 
};

// ─── POST /api/auth/send-otp ────────────────────────────────
const sendOTP = async (req, res) => {
  try {
    const { name, email, phone } = req.body;

    if (!name || !email || !phone) {
      return errorResponse(res, 400, 'Name, email aur phone required hain.');
    }

    const emailRegex = /^\S+@\S+\.\S+$/;
    if (!emailRegex.test(email)) {
      return errorResponse(res, 400, 'Valid email address dein.');
    }

    const phoneClean = phone.replace(/\s/g, '');
    const phoneRegex = /^(\+91)?[6-9]\d{9}$/;
    if (!phoneRegex.test(phoneClean)) {
      return errorResponse(res, 400, 'Valid Indian mobile number dein.');
    }

    // Check if email already registered
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return errorResponse(res, 409, 'Yeh email already registered hai. Login karein.');
    }

    const otp = generateOTP();
    const expiryMinutes = parseInt(process.env.OTP_EXPIRY_MINUTES || 5);
    otpStore.save(phoneClean, otp, expiryMinutes);

    await sendSMS(phoneClean, otp);

    return successResponse(res, 200, `OTP ${phoneClean} pe bheja gaya.`, {
      // Remove debug_otp in production!
      debug_otp: process.env.NODE_ENV === 'development' ? otp : undefined,
    });
  } catch (error) {
    return errorResponse(res, 500, 'OTP bhejne mein error aaya. Dobara try karein.');
  }
};

// ─── POST /api/auth/verify-otp ──────────────────────────────
const verifyOTP = async (req, res) => {
  try {
    const { phone, otp } = req.body;

    if (!phone || !otp) {
      return errorResponse(res, 400, 'Phone aur OTP required hain.');
    }

    const phoneClean = phone.replace(/\s/g, '');
    const result = otpStore.verify(phoneClean, otp);

    if (!result.success) {
      return errorResponse(res, 400, result.message);
    }

    return successResponse(res, 200, result.message);
  } catch (error) {
    return errorResponse(res, 500, 'OTP verify karne mein error aaya.');
  }
};

// ─── POST /api/auth/register ────────────────────────────────
const register = async (req, res) => {
  try {
    const { name, email, phone, password } = req.body;

    if (!name || !email || !phone || !password) {
      return errorResponse(res, 400, 'Saari fields required hain.');
    }

    if (password.length < 8) {
      return errorResponse(res, 400, 'Password kam se kam 8 characters ka hona chahiye.');
    }

    const phoneClean = phone.replace(/\s/g, '');

    // Ensure OTP was verified before allowing registration
    if (!otpStore.isVerified(phoneClean)) {
      return errorResponse(res, 403, 'OTP verified nahi hai. Pehle OTP verify karein.');
    }

    // Check duplicate email
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return errorResponse(res, 409, 'Yeh email already registered hai.');
    }

    const user = await User.create({
      name,
      email: email.toLowerCase(),
      phone: phoneClean,
      password,
      isVerified: true,
    });

    // Clean up OTP after successful registration
    otpStore.delete(phoneClean);

    const token = generateToken({ id: user._id, email: user.email });

    return successResponse(res, 201, 'Registration ho gaya! Welcome 🎉', {
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
      },
    });
  } catch (error) {
  console.error("REGISTER ERROR:", error);

  if (error.code === 11000) {
    return errorResponse(res, 409, 'Yeh email already registered hai.');
  }

  return errorResponse(res, 500, error.message);
}
}


// ─── POST /api/auth/login ───────────────────────────────────
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return errorResponse(res, 400, 'Email aur password required hain.');
    }

    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
    if (!user) {
      return errorResponse(res, 401, 'Email ya password galat hai.');
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return errorResponse(res, 401, 'Email ya password galat hai.');
    }

    const token = generateToken({ id: user._id, email: user.email });

    return successResponse(res, 200, 'Login successful ✅', {
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
      },
    });
  } catch (error) {
    return errorResponse(res, 500, 'Login mein error aaya. Dobara try karein.');
  }
};

// ─── GET /api/auth/me ───────────────────────────────────────
const getMe = async (req, res) => {
  return successResponse(res, 200, 'User profile fetched.', {
    user: {
      id: req.user._id,
      name: req.user.name,
      email: req.user.email,
      phone: req.user.phone,
    },
  });
};

module.exports = { sendOTP, verifyOTP, register, login, getMe };