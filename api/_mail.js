import nodemailer from "nodemailer";
export async function gonder(to, subject, html) {
  const user = "hizlidil.destek@gmail.com";
  const t = nodemailer.createTransport({ service: "gmail", auth: { user, pass: String(process.env.GMAIL_APP_PASSWORD || "").replace(/\s/g, "") } });
  await t.sendMail({ from: "Lisan Öğren <" + user + ">", to, subject, html });
}
