(function () {
  const target = document.getElementById('site-footer');
  if (!target) return;

  const LINKS = [
    { href: 'index.html',      label: 'HOME' },
    { href: 'mission.html',    label: 'MISSION' },
    { href: 'collective.html', label: 'COLLECTIVE' },
    { href: 'journal.html',    label: 'JOURNAL' },
    { href: 'join.html',       label: 'JOIN', red: true },
  ];

  const current = window.location.pathname.split('/').pop() || 'index.html';

  const navHTML = LINKS.map(({ href, label, red }) => {
    const active  = current === href || (current === '' && href === 'index.html');
    const color   = red ? '#d12a1c' : '#1c1b19';
    const border  = active ? `border-bottom:2px solid ${color}; padding-bottom:3px;` : '';
    return `<a href="${href}" style="color:${color}; text-decoration:none; ${border}
      font-family:'JetBrains Mono',monospace; font-size:12px; letter-spacing:0.18em;">${label}</a>`;
  }).join('');

  target.outerHTML = `
<div style="padding:0 56px;" data-fade>
  <div style="border-top:1.5px solid #1c1b19; margin-bottom:56px;"></div>
  <div style="display:grid; grid-template-columns:1fr auto; gap:80px; padding-bottom:52px; align-items:start;">
    <div>
      <div style="font-family:'Newsreader',Georgia,serif; font-size:32px; font-weight:400; line-height:0.92; letter-spacing:-0.01em;">
        Educa <em style="font-style:italic;">Collective</em>
      </div>
      <p style="font-family:'JetBrains Mono',monospace; font-size:13px; line-height:1.75; color:#6e6c64; max-width:300px; margin-top:22px; letter-spacing:0.01em;">
        A global collective of ambitious students building real things.
      </p>
      <a href="mailto:hello@educacollective.org"
         style="display:inline-block; font-family:'JetBrains Mono',monospace; font-size:12px; letter-spacing:0.08em; color:#1c1b19; text-decoration:none; border-bottom:1px solid #cbc9c3; margin-top:28px;">
        hello@educacollective.org
      </a>
    </div>
    <nav style="display:flex; flex-direction:column; align-items:flex-end; gap:14px; padding-top:6px;">
      ${navHTML}
    </nav>
  </div>
  <div style="display:flex; justify-content:space-between; align-items:center; padding:20px 0 44px; border-top:1px solid #e6e4e0;">
    <span style="font-family:'JetBrains Mono',monospace; font-size:11px; letter-spacing:0.14em; color:#9a988f;">© 2026 EDUCA COLLECTIVE</span>
    <span style="font-family:'JetBrains Mono',monospace; font-size:11px; letter-spacing:0.14em; color:#9a988f;">BUILD GLOBALLY</span>
  </div>
</div>`;
})();
