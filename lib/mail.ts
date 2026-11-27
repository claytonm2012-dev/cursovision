import nodemailer from "nodemailer";
export function mailReady(){
  return !!(process.env.SMTP_URL&&process.env.SMTP_FROM&&process.env.APP_URL);
}
export async function sendMail(to:string,subject:string,text:string){
  if(!mailReady())return;
  const transport=nodemailer.createTransport({url:process.env.SMTP_URL,connectionTimeout:4000,greetingTimeout:4000,socketTimeout:8000});
  await transport.sendMail({from:process.env.SMTP_FROM,to,subject,text});
}
