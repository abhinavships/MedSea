const {
    registerUser,
    loginUser,
    requestPasswordReset,
    resetUserPassword,
    getCurrentUser
  } = require("../services/authService");
  
  const register = async (req, res) => {
    const { email, password, role, firstName, lastName, specialty, dateOfBirth, emergencyContact } = req.body;
  
    if (!email || !password) {
      return res.status(400).json({ 
        error: "Email and password are required." 
    });
    }
  
    try {
      const result = await registerUser({ email, password, role, firstName, lastName, specialty, dateOfBirth, emergencyContact });
      
      if (!result.success) {
        return res.status(result.status).json({ 
            error: result.error 
        });
      }
      
      res.status(201).json(result.data);
    } catch (err) {
      console.error("Registration error:", err);
      res.status(500).json({ error: "Registration failed." });
    }
  };
  
  const login = async (req, res) => {
    const { email, password } = req.body;
  
    if (!email || !password) {
      return res.status(400).json({ 
        error: "Email and password are required." 
    });
    }
  
    try {
      const result = await loginUser({ email, password });
      
      if (!result.success) {
        return res.status(result.status).json({ error: result.error });
      }
      
      res.json(result.data);
    } catch (err) {
      console.error("Login error:", err);
      res.status(500).json({ error: "Login failed." });
    }
  };
  
  const forgotPassword = async (req, res) => {
    const { email } = req.body;
  
    if (!email) {
      return res.status(400).json({ 
        error: "Email is required." 
    });
    }
  
    try {
      const result = await requestPasswordReset({ email });
      res.json(result.data);
    } catch (err) {
      console.error("Forgot password error:", err);
      res.status(500).json({ error: "Failed to process request." });
    }
  };
  
  const resetPassword = async (req, res) => {
    const { token, newPassword } = req.body;
  
    if (!token || !newPassword) {
      return res.status(400).json({ 
        error: "Token and new password are required." 
    });
    }
  
    if (newPassword.length < 8) {
      return res.status(400).json({ 
        error: "Password must be at least 8 characters." 
    });
    }
  
    try {
      const result = await resetUserPassword({ token, newPassword });
      
      if (!result.success) {
        return res.status(result.status).json({ 
            error: result.error 
        });
      }
      
      res.json(result.data);
    } catch (err) {
      console.error("Reset password error:", err);
      res.status(500).json({ error: "Failed to reset password." });
    }
  };
  
  const getMe = async (req, res) => {
    try {
      const result = await getCurrentUser(req.user.id);
      
      if (!result.success) {
        return res.status(result.status).json({ 
            error: result.error 
        });
      }
      
      res.json(result.data);
    } catch (err) {
      console.error("Get profile error- ", err);
      res.status(500).json({ error: "Failed to fetch profile." });
    }
  };
  
  module.exports = { 
    register, 
    login, 
    forgotPassword, 
    resetPassword, 
    getMe 
};