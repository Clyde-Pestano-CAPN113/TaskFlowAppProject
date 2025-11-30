const nodemailer = require('nodemailer');

async function createTestTransport(){
  const testAccount = await nodemailer.createTestAccount();
  const transporter = nodemailer.createTransport({
    host: testAccount.smtp.host,
    port: testAccount.smtp.port,
    secure: testAccount.smtp.secure,
    auth: {
      user: testAccount.user,
      pass: testAccount.pass
    }
  });
  return { transporter, testAccount };
}

async function sendMail({ to, subject, html }){
  const { transporter } = await createTestTransport();
  const info = await transporter.sendMail({
    from: '"TaskFlow" <no-reply@taskflow.local>',
    to, subject, html
  });
  return nodemailer.getTestMessageUrl(info);
}

module.exports = { sendMail };
