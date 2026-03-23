// Register User
import User from "../model/auth.model.js";
import dotenv from 'dotenv'
dotenv.config()
import bcryptjs from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { sendOTPEmail } from "../utils/email.js";
import OTP from "../model/otp.model.js";


export const registerUser = async (req, res) => {
    try {

        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({ message: "all fields are required" })
        }

        let userExits = await User.findOne({ email })

        if (userExits) {
            return res.status(400).json({ message: "User with Email is already exists" })
        }
        const hashPassword = await bcryptjs.hash(password, 10)

        const user = await User.create({
            name,
            email,
            password: hashPassword,
            role: 'user',
            isVerified: false
        })

        const payload = { id: user._id };
        // Creating token
        const token = jwt.sign(payload, process.env.SECRET_KEY, {
            expiresIn: "7d"
        });

        res.cookie("token", token, {
            httpOnly: true,
            secure: false, // Set to true when you deploy to HTTPS
            sameSite: "strict",
            maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days in milliseconds
        });


        // generate otp
        const otp = Math.floor(Math.random() * 1000000).toString().padStart(6, '0');
        console.log(`otp  for ${email} is :  ${otp}`);
        await OTP.create({
            email,
            otp,
            action:'account_verification',
        })

        await sendOTPEmail(email, otp, 'account_verification')

        res.status(201).json({
            message: "User created successfully",
            user: { id: user._id, name: user.name, email: user.email }
        });

    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: `Error in Register Controller ${error}` })
    }
}


export const loginUser  = async (req,res)=>{
    try {
        const {email,password} = req.body;
        const isUserExists = await User.findOne(email)
        if(!isUserExists){
            return res.status(400).json({message:"User does not exists"})
        }

        const isMatched = await bcryptjs.compare(password,isUserExists.password)
        if(!isMatched){
           return res.status(400).json({message:"Password or email is incorrect"})
        }

        res.status(200).json({
            message:"Login Successfull",
            user:{
                email:isUserExists.email,
                name:isUserExists.name,
                id:isUserExists._id
            }
        })
    } catch (error) {
        console.log("Error in Login",error);
        res.status(500).json({message:"Error in Login",error:error.message})
    }
}