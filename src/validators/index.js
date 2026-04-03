import {body,param } from "express-validator"

const userRegisterValidator = () => {
   
    return[

        body("email")
            .trim()
            .notEmpty()
            .withMessage("Email is required")
            .isEmail()
            .withMessage("Email is invalid"),
        body("username")
            .trim()
            .notEmpty()
            .withMessage("Username is required")
            .isLowercase()
            .withMessage("Username must be in lowercase")
            .isLength({min:3})
            .withMessage("Username must be at least 3 characters long"),
        body("password")
            .trim()
            .notEmpty()
            .withMessage("Password is required"),
        body("fullName")
            .optional()
            .trim(),
    ]

}

const userLoginValidator=()=>{

    return [

        body("email")
            .optional()
            .isEmail()
            .withMessage("Email is invalid"),
        body("password")
           .notEmpty()
           .withMessage("password is required")
           .isLength({min : 5})
           .withMessage("password most be of 6 characters long")
    ];

}

const  userChangeCurrentPasswordValidator=()=>{
    return [
     
        body("oldPassword")
         .notEmpty()
         .withMessage("Old Password is required"),
        body("newPassword")
          .notEmpty()
          .withMessage("new Password is required")
          .isLength({min:5})
          .withMessage("password should be of at least 5 characters")
          //.matches(/(?=.*[\W])/)
          //.withMessage("password must contain at least 1 special character")
          //.matches(/(?=.*[A-Z])/)
          //.withMessage("Password must contain at least one uppercase letter")

    ]
}

const  userForgotPasswordValidator=()=>{
    return [
        body("email")
          .notEmpty()
          .withMessage("Email is required")
          .isEmail()
          .withMessage("Email is invalid")
    ]
}

const  userResetForgotPasswordValidator=()=>{
    return [
         body("newPassword")
          .notEmpty()
          .withMessage("new Password is required")
          .isLength({min:5})
          .withMessage("password should be of at least 5 characters")
    ]
}

export {
    userRegisterValidator , userLoginValidator ,userChangeCurrentPasswordValidator, userForgotPasswordValidator,userResetForgotPasswordValidator
}