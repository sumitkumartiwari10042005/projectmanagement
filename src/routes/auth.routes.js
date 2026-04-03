import {Router} from 'express'
import { changeCurrentPassword, forgotPasswordRequest, getCurrentUser, login, logoutUser, refreshAccessToken, registerUser, resendEmailVerification, resetForgotPassword, verifyEmail } from '../controllers/auth.controllers.js'
import { validate } from '../middlewares/validator.middleware.js';
import { userChangeCurrentPasswordValidator, userLoginValidator, userRegisterValidator,userForgotPasswordValidator,userResetForgotPasswordValidator } from '../validators/index.js';
import {verifyJWT} from '../middlewares/auth.middleware.js'


const router=Router();

//secure route as only be when already logged in
router.route('/logout').post(verifyJWT , logoutUser)

router.route('/current-user').get(verifyJWT , getCurrentUser);

router.route('/resend-email-verification').post(verifyJWT , resendEmailVerification);

router.route('/change-password').post(verifyJWT , userChangeCurrentPasswordValidator(),validate, changeCurrentPassword);




// unsecure route
router.route('/register').post(userRegisterValidator(),validate, registerUser);// userregis.. is function call as it need to return all errors and it do not take parameter while validate is not as it just need to collect those errors , registeruser works after all these;

router.route('/login').post(userLoginValidator(), validate ,login)

router.route('/verify-email/:verificationToken').get(verifyEmail);

router.route('/refresh-token').post(refreshAccessToken);

router.route('/forgot-password').post(userForgotPasswordValidator(),validate,forgotPasswordRequest);// reset password are basically same

router.route('/reset-password/:resetToken').post(userResetForgotPasswordValidator(),validate,resetForgotPassword);


export default router;