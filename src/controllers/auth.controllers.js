import {User} from "../models/user.models.js";
import {ApiResponse} from "../utils/api-response.js";
import {ApiError} from "../utils/api-error.js";
import {asyncHandler} from "../utils/aysnc-handler.js";
import {emailVerificationMailgenContent, sendEmail} from "../utils/mail.js";


//2
const generateAccessAndRefreshTokens=async (userId)=>{
    try{
        const user=await User.findById(userId);
        const acessToken=user.generateAccessToken();
        const refreshToken=user.generateRefreshToken();

        user.refreshToken=refreshToken;
        
        await user.save({validateBeforeSave:false});

        return {acessToken,refreshToken}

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


export { registerUser };