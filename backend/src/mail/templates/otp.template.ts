/**
 * Returns a clean HTML email for OTP delivery.
 * Keeps everything inline for maximum email-client compatibility.
 */
export function buildOtpEmail(otp: string, email: string): string {
  return `
<!DOCTYPE html>
<html>
<head><meta charset="UTF-8"><title>Your verification code</title></head>
<body style="margin:0;padding:0;background:#09090b;font-family:Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="padding:40px 16px;">
    <tr>
      <td align="center">
        <table width="480" cellpadding="0" cellspacing="0"
               style="background:#18181b;border-radius:16px;border:1px solid #27272a;padding:40px;">
          <tr>
            <td>
              <h2 style="color:#ffffff;margin:0 0 8px;font-size:22px;">
                Mini Jira
              </h2>
              <p style="color:#a1a1aa;margin:0 0 32px;font-size:14px;">
                Workspace &amp; task management
              </p>

              <p style="color:#d4d4d8;font-size:15px;margin:0 0 8px;">
                Your verification code is:
              </p>

              <div style="background:#09090b;border:1px solid #3f3f46;
                          border-radius:12px;padding:24px;text-align:center;
                          margin:0 0 24px;">
                <span style="font-size:42px;font-weight:700;
                             letter-spacing:12px;color:#ffffff;">
                  ${otp}
                </span>
              </div>

              <p style="color:#71717a;font-size:13px;margin:0 0 8px;">
                This code expires in <strong style="color:#a1a1aa;">5 minutes</strong>.
              </p>
              <p style="color:#71717a;font-size:13px;margin:0 0 32px;">
                Requested for: <strong style="color:#a1a1aa;">${email}</strong>
              </p>

              <hr style="border:none;border-top:1px solid #27272a;margin:0 0 24px;">
              <p style="color:#52525b;font-size:12px;margin:0;">
                If you did not request this code, you can safely ignore this email.
                Someone may have entered your email address by mistake.
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
`.trim();
}
