// Privacy, terms and support pages, which every app directory asks for.
// DRAFT texts: the owner has to check them, ideally with a German lawyer, before the service goes public.
const escape = (s) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const NAME = 'BaZi & Lunar Calendar Converter';

const page = (title, body) => `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title} | ${escape(NAME)}</title>
<style>body{font:17px/1.6 Georgia,serif;max-width:42rem;margin:3rem auto;padding:0 1.25rem;color:#222}h1,h2{line-height:1.25}</style>
</head><body><h1>${title}</h1>${body}
<p><a href="/">Converter</a> | <a href="/privacy">Privacy</a> | <a href="/terms">Terms</a> | <a href="/support">Support</a></p>
</body></html>`;

export function pages({ operator, address, email }) {
  const contact = `<p>${escape(operator)}<br>${escape(address).replaceAll('\n', '<br>')}<br><a href="mailto:${escape(email)}">${escape(email)}</a></p>`;
  return {
    '/privacy': page('Privacy policy', `
<h2>Who is responsible</h2>${contact}
<h2>On the web page</h2><p>The converter runs in your browser. The birth details you enter there are not sent to us.</p>
<h2>In an AI assistant</h2><p>When you use the converter in ChatGPT, Claude or Gemini, the assistant sends us the birth date, and where you give them the birth time, time zone, longitude of the birthplace and the choice of day boundary. We use them only to calculate the answer. We do not ask for a name.</p>
<h2>Storage and sharing</h2><p>Birth details are processed in memory and are not stored, logged, sold or shared. They leave our server only in the answer to the assistant that asked. The assistant's provider handles your conversation under its own privacy policy.</p>
<h2>Technical data</h2><p>Our server and its hosting provider process the IP address of each connection in order to deliver the answer. Requests from an AI assistant normally come from the provider's address, not yours. The converter keeps no access log.</p>
<h2>Purpose and legal basis</h2><p>We process this data to provide the result you ask for (Art. 6(1)(b) GDPR) and to run the service securely (Art. 6(1)(f) GDPR).</p>
<h2>Your rights</h2><p>You can ask for access, correction, deletion, restriction or a copy of your data, object to its processing, and complain to a data protection authority. As we keep no birth details, we normally hold nothing that could be linked to you.</p>`),
    '/terms': page('Terms of use', `
<p>The ${escape(NAME)} is free to use.</p>
<p>${'The results and suggestions are based on traditional Chinese BaZi. They are for general information and personal interest only, are not scientifically proven, and do not predict or guarantee any outcome.'}</p>
<p>They are not medical, psychological, legal, financial or career advice. Please do not base important decisions on them alone.</p>
<p>The service may change or be unavailable at times. Please do not overload it or use it unlawfully. Your statutory rights are not affected.</p>
<h2>Provider</h2>${contact}`),
    '/support': page('Support', `
<h2>How to use it</h2><p>Add the converter in your AI assistant and ask in your own words. Give the birth date, the birth time if you know it, and the city of birth.</p>
<ul><li>What is my BaZi chart? I was born on 15 May 1990 at 10:30 in Berlin.</li>
<li>Which Chinese zodiac animal am I? I was born on 2 February 1992 in Paris.</li>
<li>What was the Chinese lunar date on 8 August 1988 in Lisbon?</li></ul>
<p>No account is needed and there is nothing to pay.</p>
<h2>Contact</h2>${contact}`),
  };
}
