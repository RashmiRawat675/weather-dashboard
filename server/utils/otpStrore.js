// In-memory OTP store — use Redis in production for scalability
const store = new Map();

const otpStore = {
  /**
   * Save OTP for a phone number with expiry
   */
  save(phone, otp, expiryMinutes = 5) {
    store.set(phone, {
      otp,
      expiresAt: Date.now() + expiryMinutes * 60 * 1000,
      verified: false,
      attempts: 0,
    });
  },

  /**
   * Get OTP record for a phone
   */
  get(phone) {
    return store.get(phone) || null;
  },

  /**
   * Verify OTP — returns { success, message }
   */
  verify(phone, enteredOtp) {
    const record = store.get(phone);

    if (!record) {
      return { success: false, message: 'OTP nahi mila. Pehle OTP bhejein.' };
    }

    if (Date.now() > record.expiresAt) {
      store.delete(phone);
      return { success: false, message: 'OTP expire ho gaya. Dobara bhejein.' };
    }

    if (record.attempts >= 3) {
      store.delete(phone);
      return { success: false, message: 'Zyada galat attempts. Nayi OTP request karein.' };
    }

    if (record.otp !== enteredOtp) {
      record.attempts += 1;
      return { success: false, message: `Galat OTP. ${3 - record.attempts} attempts bache hain.` };
    }

    record.verified = true;
    return { success: true, message: 'OTP verify ho gaya ✅' };
  },

  /**
   * Check if phone is verified (before registration)
   */
  isVerified(phone) {
    const record = store.get(phone);
    return record && record.verified === true;
  },

  /**
   * Delete OTP after use
   */
  delete(phone) {
    store.delete(phone);
  },
};

module.exports = otpStore;