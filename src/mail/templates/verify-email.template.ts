// Templaten til verifikationsmailen. Ret tekst og design her.
// Returnerer både HTML og ren tekst (ren tekst hjælper mod spamfiltre).

type Params = { name: string; link: string };

// Brugerens navn sættes ind i HTML'en, så det escapes
const escape = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

export function verifyEmailTemplate({ name, link }: Params) {
  const subject = 'Bekræft din email til JoinIn';

  const html = `<!DOCTYPE html>
<html lang="da">
  <body style="margin:0;padding:24px;background:#f4f4f5;font-family:Arial,Helvetica,sans-serif;color:#18181b">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
      <tr><td align="center">
        <table role="presentation" width="480" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:16px;padding:32px">
          <tr><td style="font-size:24px;font-weight:bold;color:#7c3aed">JoinIn</td></tr>
          <tr><td style="padding-top:16px;font-size:16px">Hej ${escape(name)} 👋</td></tr>
          <tr><td style="padding-top:8px;font-size:15px;line-height:22px;color:#52525b">
            Tryk på knappen for at bekræfte din email og aktivere din konto. Linket virker i 24 timer.
          </td></tr>
          <tr><td style="padding-top:24px">
            <a href="${link}" style="display:inline-block;background:#7c3aed;color:#ffffff;text-decoration:none;font-weight:bold;padding:12px 24px;border-radius:10px">Bekræft email</a>
          </td></tr>
          <tr><td style="padding-top:24px;font-size:12px;color:#a1a1aa">
            Virker knappen ikke? Kopiér linket ind i din browser:<br>${link}
          </td></tr>
        </table>
      </td></tr>
    </table>
  </body>
</html>`;

  const text = `Hej ${name}\n\nBekræft din email til JoinIn ved at åbne linket (virker i 24 timer):\n${link}\n`;

  return { subject, html, text };
}
