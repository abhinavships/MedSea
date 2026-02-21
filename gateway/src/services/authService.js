const { ROLES } = require("../constants/roles").default;
const {
  findUserByEmail,
  findUserByResetToken,
  createUserWithProfile,
  setPasswordResetToken,
  resetPasswordAndClearToken,
  getUserWithProfile
} = require("../models/userModel");
const { 
    hashPassword, 
    comparePassword, 
    generateResetToken, 
    hashResetToken, 
    getResetTokenExpiry 
} = require("../utils/password");
const { generateToken } = require("../utils/jwt");

const registerUser = async ({ email, password, role, firstName, lastName, specialty, dateOfBirth, emergencyContact }) => {
  const existingUser = await findUserByEmail(email);
  if (existingUser) {
    return { 
        success: false, 
        status: 409, 
        error: "User with this email already exists." 
    };
  }

  const validRoles = [ROLES.PATIENT, ROLES.CLINICIAN];
  const userRole = validRoles.includes(role) ? role : ROLES.PATIENT;

  if (userRole === ROLES.CLINICIAN && (!firstName || !lastName || !specialty)) {
    return { 
        success: false, 
        status: 400, 
        error: "Clinician requires firstName, lastName, and specialty." 
    };
  }
  if (userRole === ROLES.PATIENT && (!firstName || !lastName)) {
    return { 
        success: false, 
        status: 400, 
        error: "Patient requires firstName and lastName." 
    };
  }

  const passwordHash = await hashPassword(password);

  const user = await createUserWithProfile({
    email,
    passwordHash,
    role: userRole,
    profileData: { 
        firstName, 
        lastName, 
        specialty, 
        dateOfBirth, 
        emergencyContact 
    }
  });

  const token = generateToken(user);

  return {
    success: true,
    data: {
      message: "User registered successfully.",
      user: { 
        id: user.id, 
        email: user.email, 
        role: user.role 
    },
      token
    }
  };
};

const loginUser = async ({ email, password }) => {
  const user = await findUserByEmail(email);

  if (!user) {
    return { 
        success: false, 
        status: 401, 
        error: "Invalid email or password." 
    };
  }

  if (!user.password_hash) {
    return { 
        success: false, 
        status: 401, 
        error: "Please login with Google or reset your password." 
    };
  }

  const isValidPassword = await comparePassword(password, user.password_hash);
  if (!isValidPassword) {
    return { 
        success: false, 
        status: 401, 
        error: "Invalid email or password." 
    };
  }

  const token = generateToken(user);
  const userWithProfile = await getUserWithProfile(user.id);

  return {
    success: true,
    data: {
      message: "Login successful.",
      user: userWithProfile,
      token
    }
  };
};

const requestPasswordReset = async ({ email }) => {
  const user = await findUserByEmail(email);

  if (!user) {
    return {
      success: true,
      data: { 
        message: "If the email exists, a reset link has been sent." 
    }
    };
  }

  const { token, hash } = generateResetToken();
  const expiresAt = getResetTokenExpiry(parseInt(process.env.RESET_TOKEN_EXPIRES_MINUTES) || 15);

  await setPasswordResetToken(user.id, hash, expiresAt);

  return {
    success: true,
    data: {
      message: "If the email exists, a reset link has been sent.",
      resetToken: token,
      resetUrl: `http://${process.env.CLIENT_URL}/reset-password?token=${token}`
    }
  };
};

const resetUserPassword = async ({ token, newPassword }) => {
  const tokenHash = hashResetToken(token);
  const user = await findUserByResetToken(tokenHash);

  if (!user) {
    return { 
        success: false, 
        status: 400, 
        error: "Invalid or expired reset token." 
    };
  }

  const passwordHash = await hashPassword(newPassword);
  await resetPasswordAndClearToken(user.id, passwordHash);

  return {
    success: true,
    data: { 
        message: "Password reset successful. You can now login." 
    }
  };
};

const getCurrentUser = async (userId) => {
  const user = await getUserWithProfile(userId);

  if (!user) {
    return { 
        success: false, 
        status: 404, 
        error: "User not found." 
    };
  }

  return {
    success: true,
    data: { 
        user 
    }
  };
};

module.exports = {
  registerUser,
  loginUser,
  requestPasswordReset,
  resetUserPassword,
  getCurrentUser
};