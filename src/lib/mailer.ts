// Dev-mode "mailer" — since no SMTP/email provider is configured, we log the
// message to the server console and return the payload so API responses can
// surface it during local development/demo usage.
export function sendDevEmail(to: string, subject: string, body: string) {
  console.log(`\n----- DEV EMAIL -----\nTo: ${to}\nSubject: ${subject}\n${body}\n----------------------\n`);
  return { to, subject, body };
}
