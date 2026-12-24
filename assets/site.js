// Site settings: fill these in, everything else follows.
window.GLOW_SITE = {
  // The iPhone list (Google Forms): the form's "Get pre-filled link", with "/formResponse" for "/viewform", and the
  // "entry.123456" for each question. Android needs no sign-up: every button goes to Google Play (open testing, Dec 24).
  iphone: { action: 'https://docs.google.com/forms/d/e/1FAIpQLSda9Tr7MVfzAi8-secygXotVYRhbRutwRvuCdI3-MAUsNwslg/formResponse',
            fields: { email: 'entry.2017772158', car: 'entry.989577901', kit: 'entry.1012979735' } },
  // Community subreddit, e.g. 'https://www.reddit.com/r/slashglow'. Empty = the button stays hidden.
  reddit: ''
};
const DONE = 'Thanks! We’ll email you when /Glow for iPhone is ready to test.';
// A link to a folded sign-up or question opens it
const openHash = () => { const t = location.hash.length > 1 && document.getElementById(location.hash.slice(1)), d = t && t.closest('details'); if(d){ d.open = true; d.scrollIntoView(); } };
addEventListener('hashchange', openHash);
document.addEventListener('DOMContentLoaded', () => {
  const S = window.GLOW_SITE, shown = performance.now();
  openHash();
  for(const f of document.querySelectorAll('form[data-form]')){
    const cfg = S[f.dataset.form] || {}, btn = f.querySelector('button[type=submit]'), msg = f.querySelector('[data-form-msg]');
    if(!cfg.action){ btn.disabled = true; btn.style.opacity = '0.55'; btn.style.cursor = 'default'; btn.textContent = 'Sign-ups open soon'; f.addEventListener('submit', e => e.preventDefault()); continue; }
    f.addEventListener('submit', async e => {
      e.preventDefault();
      // The forms only ever collected spam (27 bot entries by Dec 24): a filled hidden box, or a form done within 3 seconds, isn't a person
      const bot = f.elements.website?.value || performance.now() - shown < 3000;
      if(bot){ btn.textContent = 'Sent ✓'; btn.disabled = true; if(msg) msg.textContent = DONE; return; }
      const body = new URLSearchParams();   // sent form-encoded, the way Google Forms expects
      for(const [name, entry] of Object.entries(cfg.fields || {})){
        if(!entry) continue;
        // checkboxes send one value per ticked box; text fields send their text
        const boxes = [...f.querySelectorAll(`input[type=checkbox][name="${name}"]`)];
        if(boxes.length){ boxes.filter(b => b.checked).forEach(b => body.append(entry, b.value)); continue; }
        const el = f.elements[name]; if(el && el.value.trim()) body.append(entry, el.value.trim());
      }
      btn.disabled = true; const label = btn.textContent; btn.textContent = 'Sending…';
      try{
        // Google Forms accepts the post but doesn't let a page read its answer, so a sent request counts as done
        await fetch(cfg.action, { method: 'POST', mode: 'no-cors', body });
        f.reset(); btn.textContent = 'Sent ✓';
        if(msg) msg.textContent = DONE;
      }catch(err){ btn.disabled = false; btn.textContent = label; if(msg) msg.textContent = 'Couldn’t send that. Check your connection and try again.'; }
    });
  }
  for(const a of document.querySelectorAll('a[data-link="reddit"]')) if(S.reddit){ a.href = S.reddit; a.hidden = false; a.target = '_blank'; a.rel = 'noopener'; }
});
