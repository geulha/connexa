async function loadGroups(q='') {
  const url = '/api/groups' + (q ? '?q='+encodeURIComponent(q) : ''); // CORRIGIDO
  const res = await fetch(url);
  const groups = await res.json();
  const board = document.getElementById('board');
  if (!board) return;
  board.innerHTML = '';
  const plus = document.createElement('div');
  plus.className = 'card';
  plus.innerHTML = '<a href="create_group.html">+ Criar novo grupo</a>';
  board.appendChild(plus);
  groups.forEach(g => {
    const c = document.createElement('div');
    c.className = 'card';
    c.innerHTML = '<h3>'+g.name+'</h3><p>'+g.subject+' • '+(g.meeting_type||'')+'</p><a href="group.html?id='+g.id+'">Abrir</a>';
    board.appendChild(c);
  });
}

const search = document.getElementById('search');
if (search) search.addEventListener('input', e => loadGroups(e.target.value));
if (document.getElementById('board')) loadGroups();
