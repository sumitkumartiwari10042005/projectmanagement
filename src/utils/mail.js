import Mailgen  from "mailgen";
import nodemailer from "nodemailer";

//mailtrap-sandbox->
const sendEmail=async (options)=>{
    // mailgen->
   const mailGenerator=new Mailgen  ({
    theme:"default",
    product:{
        name:"Task Manager",
        link:"https://taskmanagerlink.com",
    },
   });


   const emailTextual=mailGenerator.generatePlaintext(options.mailgenContent);

   const emailHtml=mailGenerator.generate(options.mailgenContent);


// nodemailer->send email

  const transporter =nodemailer.createTransport({
    host:process.env.MAILTRAP_SMTP_HOST,
    port:process.env.MAILTRAP_SMTP_PORT,
    auth:{
        user:process.env.MAILTRAP_SMTP_USER,
        pass:process.env.MAILTRAP_SMTP_PASS
    }
   })

   const mail={
    from:"mail.taskmanager@example.com",
    to:options.email,
    subject:options.subject,
    text:emailTextual,
    html:emailHtml,
   }

   try{
    await transporter.sendMail(mail)
   }
   catch(error){
    console.error("Email service failed silently. Make sure that you have provide your MAILTRAP credentials in the .env file")
    console.error("Error",error)
   }
}


// Mailgen->
const emailVerificationMailgenContent=(username,verificationUrl)=>{
    return {
        body:{
            name:username,
            intro:"Welcome to our APP! we're excited to have on board.",
            action:{
                instructions:"To verify your email please click on the following button",
                button:{
                    color:"#5fff5a",
                    text:"Verify your email",
                    link:verificationUrl
                }
            },
            outro:"Need help, or have questions? Just reply to this email, we'd love to help",
        }
    }
}

const forgotPasswordMailgenContent=(username,passwordResetUrl)=>{
    return {
        body:{
            name:username,
            intro:"We got a request to reset the password of your account",
            action:{
                instructions:"To reset your email please click on the following button",
                button:{
                    color:"#22BC66",
                    text:"Verify your email",
                    link:passwordResetUrl,
                },
            },
            outro:"Need help, or have questions? Just reply to this email, we'd love to help",
        },
    };
};


export {
    emailVerificationMailgenContent,forgotPasswordMailgenContent,sendEmail
};