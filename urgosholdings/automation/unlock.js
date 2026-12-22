(function () {
  const $ = s => document.querySelector(s);
  const b = s => Uint8Array.from(atob(s), ch => ch.charCodeAt(0));
  async function open(pw) {
    const blob = await fetch('data.enc', {cache: 'no-store'}).then(r => { if (!r.ok) throw new Error('missing'); return r.json(); });
    const enc = new TextEncoder();
    const base = await crypto.subtle.importKey('raw', enc.encode(pw), 'PBKDF2', false, ['deriveKey']);
    const key = await crypto.subtle.deriveKey({name: 'PBKDF2', salt: b(blob.salt), iterations: blob.iter, hash: 'SHA-256'}, base, {name: 'AES-GCM', length: 256}, false, ['decrypt']);
    const pt = await crypto.subtle.decrypt({name: 'AES-GCM', iv: b(blob.iv)}, key, b(blob.ct));
    return JSON.parse(new TextDecoder().decode(pt));
  }
  $('#lockform').addEventListener('submit', async e => {
    e.preventDefault();
    const pw = $('#pw').value, msg = $('#lockmsg'), btn = $('#unlockbtn');
    if (!pw) return;
    btn.disabled = true; msg.textContent = 'Unlocking…';
    try {
      window.__D = await open(pw);
      $('#pw').value = '';
      document.body.classList.remove('locked');
      $('#lock').remove();
      // the layout and the code are encrypted with the data, so nothing readable is public
      const code = window.__D.__code; document.body.insertAdjacentHTML('afterbegin', window.__D.__shell);
      delete window.__D.__code; delete window.__D.__shell;
      const s = document.createElement('script'); s.src = URL.createObjectURL(new Blob([code], {type: 'text/javascript'})); document.body.appendChild(s);
      let idle; const relock = () => { clearTimeout(idle); idle = setTimeout(() => location.reload(), 30 * 60 * 1000); };
      ['click', 'keydown', 'scroll'].forEach(ev => addEventListener(ev, relock, {passive: true})); relock();
    } catch (err) {
      btn.disabled = false;
      msg.textContent = err && err.message === 'missing' ? 'No published data yet.' : 'Wrong password.';
      $('#pw').select();
    }
  });
  $('#pw').focus();
})();
