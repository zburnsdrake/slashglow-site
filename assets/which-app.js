// which-app.html: looks a Bluetooth name up in the list on the page. Everything stays in the browser.
(function(){
  var box = document.getElementById('look'), inp = document.getElementById('nm'), ans = document.getElementById('ans'), list = document.getElementById('list');
  if(!box || !inp || !ans || !list) return;
  box.hidden = false;
  var rows = Array.prototype.slice.call(list.children), start = ans.innerHTML;
  function find(q){   // the longest start that fits wins: SP630E before SP63
    var best = null, len = 0, part = [];
    rows.forEach(function(li){ li.getAttribute('data-n').split(',').forEach(function(p){
      if(q.indexOf(p) === 0 && p.length > len){ best = li; len = p.length; }
      else if(p.indexOf(q) === 0 && part.indexOf(li) < 0) part.push(li); }); });
    return best ? [best].concat(part) : part;
  }
  function p(html){ return '<p>' + html + '</p>'; }
  inp.addEventListener('input', function(){
    var q = inp.value.trim().toUpperCase().replace(/\s+/g, ''), hits = q.length > 1 ? find(q) : [];
    rows.forEach(function(li){ li.classList.toggle('hit', hits.length === 1 && hits[0] === li); });
    if(q.length < 2){ ans.innerHTML = start; return; }
    if(!hits.length){ ans.innerHTML = p('<b>That one isn’t on our list.</b>') + p('It may be the wrong device, so check that the name goes away when you unplug the lights. If it’s the right one, <a href="mailto:support@slashglow.com?subject=My%20light%27s%20Bluetooth%20name">send us the name</a>.'); return; }
    if(hits.length > 1){ ans.innerHTML = p('That could be a few kinds: <b>' + hits.map(function(li){ return li.children[0].textContent; }).join('</b>, <b>') + '</b>. Add another letter or number.'); return; }
    var li = hits[0], app = li.children[1].cloneNode(true), note = app.querySelector('small'); if(note) note.remove();
    var say = {ok: '<b>/Glow runs it, tested on our own lights.</b> <a href="#join">Try it free</a>',
      soon: '<b>/Glow may run it.</b> We have commands for this kind but haven’t tested one ourselves. It’s free, so trying it is the quickest way to find out.',
      no: '<b>/Glow can’t run this one.</b> Use the maker’s app.'}[li.getAttribute('data-s')];
    ans.innerHTML = p('<b>' + li.children[0].textContent + '</b>') + p('Its own app: ' + app.innerHTML.trim()) + (note ? p(note.textContent + '.') : '') + p(say);
  });
})();
