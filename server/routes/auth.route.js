import express from 'express'
import { registerUser } from '../controller/auth.cotroller.js'

const authRouter  = express.Router()

authRouter.post('/register',registerUser)

export default authRouter