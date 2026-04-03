import {User} from "../models/user.models.js";
import {ApiResponse} from "../utils/api-response.js";
import {ApiError} from "../utils/api-error.js";
import {asyncHandler} from "../utils/aysnc-handler.js";
import {emailVerificationMailgenContent,forgotPasswordMailgenContent, sendEmail} from "../utils/mail.js";
import jwt from "jsonwebtoken";
import crypto from 'crypto';


//2
const generateAccessAndRefreshTokens=async (userId)=>{
    try{
        const user=await User.findById(userId);
        const accessToken=user.generateAccessToken();
        const refreshToken=user.generateRefreshToken();

        user.refreshToken=refreshToken;
        
        await user.save({validateBeforeSave:false});

        return {accessToken,refreshToken}

    }catch(error){
       throw new ApiError(
        500,
        "Something went wrong  while generating access token"
       )
    }
};

//1
const registerUser = asyncHandler   (async (req,res) => {

    const {email,username,password,role}=req.body // taking a request then destructure
    
    console.log(await User.find());

    const existedUser= await User.findOne({
        $or:[{username},{email}]
    });

    if(existedUser){
        throw new ApiError(409,"User with email or username already exists",[]);
    }
    
    const user=await User.create({
        email,
        password,
        username,
        isEmailVerified:false,
    })

    const {unHashedToken,hashedToken,tokenExpiry}= user.generateTemporaryToken();

    user.emailVerificationToken=hashedToken;
    user.emailVerificationExpiry=tokenExpiry;

    await user.save({validateBeforeSave:false});

    await sendEmail({
        email:user?.email,
        subject:"Please verify your Email",
        mailgenContent:emailVerificationMailgenContent(
            user.username,
            `${req.protocol}://${req.get("host")}/api/v1/users/verify-email/${unHashedToken}`
        ),
    });

   const createdUser= await User.findById(user._id).select(
        "-password -refreshToken -emailVerificationToken -emailVerificationExpiry"
    );

    if(!createdUser){
        throw new ApiError(500,"Something went wrong while registering a user")
    }

    return res
       .status(201)
       .json(
        new ApiResponse(
            200,
            {user:createdUser},
            "User registered successfully and verification email has been sent on your email"
        )
       );

});

//3  
const login=asyncHandler ( async (req,res)=>{

    const {email,password,username}=req.body;

    if(!email){
        throw new ApiError(400, "Username or Email is required for login");
    }

     const user=await User.findOne({email});// based on email user check

     if(!user){
        throw new ApiError(400,"User doesnot exist");
     }

     const isPasswordValid=await user.isPasswordCorrect(password);

     if(!isPasswordValid){
        throw new ApiError(400,"Password is not correct");
     }


     const {accessToken , refreshToken}= await generateAccessAndRefreshTokens(user._id);

     const loggedInUser= await User.findById(user._id).select("-password -refreshToken -emailVerificationToken -emailVerificationExpiry");

     const options={
        httpOnly:true,
        secure:true,
     }

     return res
            .status(200)
            .cookie("accessToken", accessToken ,options)
            .cookie("refreshToken", refreshToken ,options)
            .json(
                new ApiResponse(
                200,
                  {
                  user:loggedInUser,
                  accessToken,
                  refreshToken,
                  },
                  "User loggedIN successfully"
                )
           )
});

//4
const logoutUser=asyncHandler (async (req,res)=>{
     await User.findByIdAndUpdate(
        req.user._id,

        {
            $set:{
                refreshToken:"",
            },
        },
            
        {
            new:true,
        },
    );
    const options={
        httpOnly:true,
        secure:true,
    }

    return res
           .status(200)
           .clearCookie("accessToken",options)
           .clearCookie("refreshToken",options)
           .json(
            new ApiResponse(
                200,{},"User logged out",
            )
           );
});

//5
const  getCurrentUser=asyncHandler( async (req,res)=>{
    return res
          .status(200)
          .json(
            new ApiResponse(
                200,
                req.user,
                "Current User fetched successfully"
            )
          )
});

//6
const  verifyEmail=asyncHandler( async (req,res)=>{
    const {verificationToken}=req.params;

    if(!verificationToken){
       throw new ApiError(400,"verification token is missing")
    }
    
    let hashedToken = crypto
                      .createHash("sha256")
                      .update(verificationToken)
                      .digest("hex")
    
    const user=await User.findOne({
        emailVerificationToken:hashedToken,
        emailVerificationExpiry:{$gt:Date.now()},
    })

    if(!user){
        throw new ApiError(400,"Token is invalid or expired");
    }
    
    user.emailVerificationToken=undefined;
    user.emailVerificationExpiry=undefined;

    user.isEmailVerified=true;

    await user.save({validateBeforeSave:false});


    return res
          .status(200)
          .json(
            new ApiResponse(
                200,
                {
                    isEmailVerified:user.isEmailVerified
                },
                "email is verified successfully"
            )
          )
});

//7
const  resendEmailVerification=asyncHandler( async (req,res)=>{
    
    const user=await User.findById(req.user?._id);
    
    if(!user){
        throw new ApiError(404,"user does not exsit");
    }

    if(user.isEmailVerified){
        throw new ApiError(409,"Email is already verified");
    }
    
    const {unHashedToken,hashedToken,tokenExpiry}= user.generateTemporaryToken();

    user.emailVerificationToken=hashedToken;
    user.emailVerificationExpiry=tokenExpiry;

    await user.save({validateBeforeSave:false});

    await sendEmail({
        email:user?.email,
        subject:"Please verify your Email",
        mailgenContent:emailVerificationMailgenContent(
            user.username,
            `${req.protocol}://${req.get("host")}/api/v1/users/verify-email/${unHashedToken}`
        ),
    });

    return res
          .status(200)
          .json(
            new ApiResponse(
                200,
                {},
                "email has been sent to your email id"
            )
          )
});

//8
const refreshAccessToken=asyncHandler (async (req,res)=>{
   const incomingRefreshToken=req.cookies.refreshToken || req.body.refreshToken;

   if(!incomingRefreshToken){
    throw new ApiError(401,"Unauthorized access")
   }
  
   try{

    const decodedToken=jwt.verify(incomingRefreshToken,process.env.Refresh_Token_Secret);

    const decoded = jwt.decode(incomingRefreshToken);

   const user= await User.findById(decodedToken?._id)

   if(!user){
    throw new ApiError(401,"Invalid Refresh Token")
   }

    if(incomingRefreshToken !==user?.refreshToken){
        throw new ApiError(401,"Refresh Token is Expired")
    }
    
   const options={
    httpOnly:true,
    secure:true,
   }

   const {accessToken , refreshToken :newRefreshToken}=await generateAccessAndRefreshTokens(user._id)

//     user.refreshToken = newRefreshToken;

 //    await user.save({validateBeforeSave:false});

   return res
          .status(200)
          .cookie("accessToken",accessToken,options)
          .cookie("refreshToken", newRefreshToken ,options)
          .json(
           new ApiResponse( 200,
            {
                accessToken:accessToken,
                refreshToken:newRefreshToken,
            },
            "access token refresh"
          )
      )

   }catch(error){
        // throw new ApiError(401,"Refresh Token is Expired")

    console.log("JWT ERROR:", error.name, error.message);

    if(error.name === "TokenExpiredError"){
        throw new ApiError(401,"Token Expired");
    }

    throw new ApiError(401,"Invalid Token");
    }

});

//9
const forgotPasswordRequest=asyncHandler(async (req,res)=>{
    const {email} =req.body;

    const user= await User.findOne({email})

    if(!user){
        throw  new ApiError(404,"User does not exist",[])
    }

    const {unHashedToken,hashedToken,tokenExpiry}=user.generateTemporaryToken();

    user.forgotPasswordToken=hashedToken;
    user.forgetPasswordExpiry=tokenExpiry;

    await user.save({validateBeforeSave:false})
    
    await sendEmail({
        email:user?.email,
        subject:"Password reset request",
        mailgenContent:forgotPasswordMailgenContent(
            user.username,
            `${process.env.FORGOT_PASSWORD_REDIRECT_URL}/${unHashedToken},`
        ),
    });

    return res
           .status(200)
           .json(
            new ApiResponse(
                200,
                {},
                "Password reset mail has been sent on your mail"
            )
           )

});

//10
const resetForgotPassword = asyncHandler( async (req,res)=>{
    const {resetToken} =req.params;
    const {newPassword} =req.body;

    let hashedToken=crypto
                    .createHash("sha256")
                    .update(resetToken)
                    .digest("hex")
    
    const user=await User.findOne({
        forgotPasswordToken:hashedToken,
        forgetPasswordExpiry:{$gt:Date.now()}
    })
    
    if(!user){
        throw new ApiError(400,"Token is invalid or expired");
    }

    user.forgetPasswordExpiry=undefined
    user.forgotPasswordToken=undefined

    user.password=newPassword

    await user.save({validateBeforeSave:false})

    return res
           .status(200)
           .json(
            new ApiResponse(
                200,
                {},
                "password reset successfully"
            )
           )
});

//11
const changeCurrentPassword= asyncHandler( async (req,res)=>{
   const {oldPassword ,newPassword} =req.body

   const user=await User.findById(req.user?._id);

   const isOldPasswordValid=await user.isPasswordCorrect(oldPassword)

   if(!isOldPasswordValid){
    throw new ApiError(400,"Invalid old Password")
   }

   user.password=newPassword

   await user.save({validateBeforeSave:false});

   return res
          .status(200)
          .json(
            new ApiResponse(
                200,
                {},
                "Password changed successfully"
            )
          );
});

export { registerUser , login , logoutUser ,getCurrentUser ,verifyEmail, resendEmailVerification, refreshAccessToken ,forgotPasswordRequest, resetForgotPassword , changeCurrentPassword};