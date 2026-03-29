import mongoose, { Schema } from "mongoose";
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';

const userSchema = new Schema(
    {
        avatar: {//tyring to store img
            type: {
                url: String, localPath: String,
            },
            default: {
                url: `https://placehold.co/200x200`,
                localPath: ""
            }
        },
        username: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true,
            index: true,
        },
        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true
        },
        fullName: {
            type: String,
            trim: true,
        },
        password: {
            type: String,
            required: [true, "Password is required"]
        },
        isEmailVerified: {
            type: Boolean,
            default: false,
        },
        refreshToken: {
            type: String
        },
        forgotPasswordToken: {
            type: String
        },
        forgetPasswordExpiry: {
            type: Date
        },
        emailVerificationToken: {
            type: String
        },
        emailVerificationExpiry: {
            type: Date
        }
    },
    {
        timestamps: true,//created at , updated at
    },
);

userSchema.pre("save", async function () {// no arrow as context needed
    if (!this.isModified("password")) return;// this help us to stop whole function from firing for each task ;

    this.password = await bcrypt.hash(this.password, 10)// .hash -> 2 para -> a. parameter to use -> b. how many round of encryption -> 10 is standard  
})


userSchema.methods.isPasswordCorrect = async function (password) {
    return await bcrypt.compare(password, this.password);
}


userSchema.methods.generateAccessToken = function () {
   return jwt.sign(
        {
            _id: this._id,
            email: this.email,
            username: this.username
        },
        process.env.Access_Token_Secret,
        {expiresIN:process.env.Access_Token_Expiry}

    )
}

userSchema.methods.generateRefreshToken = function () {
   return jwt.sign(
        {
            _id: this._id,
            email: this.email,
            username: this.username
        },
        process.env.Refresh_Token_Secret,
        {expiresIN:process.env.Refresh_Token_Expiry}

    )
}


userSchema.methods.generateTemporaryToken=function(){
       const unHashedToken=crypto.randomBytes(20).toString("hex")

       const hashedToken=crypto
            .createHash("sha256")
            .update(unHashedToken)
            .digest("hex")
       
        const tokenExpiry=Date.now()+(20*60*1000);// 20 min

        return {unHashedToken,hashedToken,tokenExpiry}
};

export const User = mongoose.model("User", userSchema)// mongoose make it small case and plural (model); 