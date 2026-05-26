 const User = require('../models/User');
const otpStore = require('../utils/otpStrore');
const { generateToken } = require('../utils/jwt');
const { successResponse, errorResponse } = require('../utils/response');
const nodemailer = require('nodemailer');

// ─── Generate random 6-digit OTP ────────────────────────────
const generateOTP = () =>
  Math.floor(100000 + Math.random() * 900000).toString();

// ─── Nodemailer Transporter ─────────────────────────────────
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

// ─── Send OTP via Gmail ─────────────────────────────────────
const sendEmailOTP = async (email, otp) => {
  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: email,
    subject: 'Your OTP Code',
    html: `
      <div style="font-family: Arial, sans-serif;">
        <h2>OTP Verification</h2>
        <p>Your OTP is:</p>
        <h1 style="color: blue;">${otp}</h1>
        <p>
          This OTP will expire in
          ${process.env.OTP_EXPIRY_MINUTES || 5} minutes.
        </p>
      </div>
    `,
  };

  await transporter.sendMail(mailOptions);

  console.log(`✅ OTP sent successfully to ${email}`);
};

// ─── POST /api/auth/send-otp ────────────────────────────────
const sendOTP = async (req, res) => {
  try {
    const { name, email } = req.body;

    if (!name || !email) {
      return errorResponse(
        res,
        400,
        'Name aur email required hain.'
      );
    }

    const emailRegex = /^\S+@\S+\.\S+$/;

    if (!emailRegex.test(email)) {
      return errorResponse(
        res,
        400,
        'Valid email address dein.'
      );
    }

    // Check if email already registered
    const existingUser = await User.findOne({
      email: email.toLowerCase(),
    });

    if (existingUser) {
      return errorResponse(
        res,
        409,
        'Yeh email already registered hai. Login karein.'
      );
    }

    const otp = generateOTP();

    const expiryMinutes = parseInt(
      process.env.OTP_EXPIRY_MINUTES || 5
    );

    // Save OTP using email
    otpStore.save(email.toLowerCase(), otp, expiryMinutes);

    // Send Email
    await sendEmailOTP(email, otp);

    return successResponse(
      res,
      200,
      `OTP ${email} pe bheja gaya.`,
      {
        debug_otp:
          process.env.NODE_ENV === 'development'
            ? otp
            : undefined,
      }
    );
  } catch (error) {
    console.log(error);

    return errorResponse(
      res,
      500,
      'OTP bhejne mein error aaya.'
    );
  }
};

// ─── POST /api/auth/verify-otp ──────────────────────────────
const verifyOTP = async (req, res) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      return errorResponse(
        res,
        400,
        'Email aur OTP required hain.'
      );
    }

    const result = otpStore.verify(
      email.toLowerCase(),
      otp
    );

    if (!result.success) {
      return errorResponse(res, 400, result.message);
    }

    return successResponse(res, 200, result.message);
  } catch (error) {
    return errorResponse(
      res,
      500,
      'OTP verify karne mein error aaya.'
    );
  }
};

// ─── POST /api/auth/register ────────────────────────────────
const register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return errorResponse(
        res,
        400,
        'Saari fields required hain.'
      );
    }

    if (password.length < 8) {
      return errorResponse(
        res,
        400,
        'Password kam se kam 8 characters ka hona chahiye.'
      );
    }

    // Ensure OTP verified
    if (!otpStore.isVerified(email.toLowerCase())) {
      return errorResponse(
        res,
        403,
        'OTP verified nahi hai.'
      );
    }

    // Duplicate check
    const existingUser = await User.findOne({
      email: email.toLowerCase(),
    });

    if (existingUser) {
      return errorResponse(
        res,
        409,
        'Yeh email already registered hai.'
      );
    }

    const user = await User.create({
      name,
      email: email.toLowerCase(),
      password,
      isVerified: true,
    });

    // Delete OTP after registration
    otpStore.delete(email.toLowerCase());

    const token = generateToken({
      id: user._id,
      email: user.email,
    });

    return successResponse(
      res,
      201,
      'Registration ho gaya! 🎉',
      {
        token,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
        },
      }
    );
  } catch (error) {
    console.log(error);

    if (error.code === 11000) {
      return errorResponse(
        res,
        409,
        'Yeh email already registered hai.'
      );
    }

    return errorResponse(res, 500, error.message);
  }
};

// ─── POST /api/auth/login ───────────────────────────────────
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return errorResponse(
        res,
        400,
        'Email aur password required hain.'
      );
    }

    const user = await User.findOne({
      email: email.toLowerCase(),
    }).select('+password');

    if (!user) {
      return errorResponse(
        res,
        401,
        'Email ya password galat hai.'
      );
    }

    const isMatch = await user.comparePassword(password);

    if (!isMatch) {
      return errorResponse(
        res,
        401,
        'Email ya password galat hai.'
      );
    }

    const token = generateToken({
      id: user._id,
      email: user.email,
    });

    return successResponse(
      res,
      200,
      'Login successful ✅',
      {
        token,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
        },
      }
    );
  } catch (error) {
    return errorResponse(
      res,
      500,
      'Login mein error aaya.'
    );
  }
};

// ─── GET /api/auth/me ───────────────────────────────────────
const getMe = async (req, res) => {
  return successResponse(
    res,
    200,
    'User profile fetched.',
    {
      user: {
        id: req.user._id,
        name: req.user.name,
        email: req.user.email,
      },
    }
  );
};

module.exports = {
  sendOTP,
  verifyOTP,
  register,
  login,
  getMe,
};