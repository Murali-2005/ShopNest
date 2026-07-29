// const { response } = require('express');
const User= require('../models/User');
const bcrypt=require("bcryptjs");
const jwt=require("jsonwebtoken");
const sendEmail = require('../utils/sendEmail.js');  

const generateToken = (id) =>{
  return jwt.sign({id},process.env.JWT_SECRET,{
    expiresIn:"7d",
  });
}


//Register User
const registerUser = async (req, res) => {
    const { username, name, email, password } = req.body;
    const finalUsername = username || name;
    
    if (!finalUsername) {
        return res.status(400).json({ error: 'Username is required', message: 'Username is required' });
    }

    try {
        const existingUser = await User.findOne({ email });
        if (existingUser) {
          return res.status(400).json({ error: 'User already exists', message: 'User already exists' });
        }

        const existingUsername = await User.findOne({ username: finalUsername });
        if (existingUsername) {
          return res.status(400).json({ error: 'Username already exists', message: 'Username already exists' });
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const user = await User.create({ username: finalUsername, email, password: hashedPassword });
        if (user) {
          const otp = Math.floor(100000 + Math.random() * 900000); // Generate a 6-digit OTP
          const message = `Welcome to our platform, ${finalUsername}! Your registration was successful.\nYour OTP for registration is: ${otp}`;
          
          try {
            await sendEmail(email, 'Welcome to Our Platform - Your OTP for Registration', message);
          } catch (emailError) {
            console.error('Email sending failed during registration, but user was created:', emailError);
          }

          res.status(201).json({ 
            _id: user._id,
            username: user.username,
            name: user.username,
            email: user.email,
            role: user.role,
            token: generateToken(user._id)
           });
        } else {
          res.status(400).json({ error: 'Invalid user data', message: 'Invalid user data' }); 
        }
    } 
    catch (error) {
       res.status(500).json({ error: error.message, message: error.message });    
    }
};

//Login User
const loginUser = async (req, res) => { 
  const { email, password } = req.body;
  try {
    const user = await User.findOne({ email });
    if (user && (await bcrypt.compare(password, user.password))) {
      res.json({
        _id: user._id,
        username: user.username,
        name: user.username,
        email: user.email,
        role: user.role,
        token: generateToken(user._id)
      });
    } else {
      res.status(400).json({ error: 'Invalid credentials', message: 'Invalid credentials' });
    }
  } catch (error) {
    res.status(500).json({ error: error.message, message: error.message });
  }
};

const getUser = async (req, res) => {
  try {
    const user = await User.find({}).select('-password'); 
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: error.message, message: error.message });
  }   
}

module.exports={
  registerUser,
  loginUser,
  getUser
};