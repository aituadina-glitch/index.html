// Simple app.js covering required behaviors (uses jQuery for convenience)
(function () {
  // Utilities
  function el(q){return document.querySelector(q)}
  function els(q){return Array.from(document.querySelectorAll(q))}
  const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  // Year injection
  ['#year','#year2','#year3','#year4','#year5'].forEach(id=>{
    const el = document.querySelector(id);
    if(el) el.textContent = new Date().getFullYear();
  });

  // --------------------
  // Subscribe modal: form validation with password strength and confirmation
  // --------------------
  const subscribeForm = document.getElementById('subscribeForm');
  if(subscribeForm){
    const nameI = document.getElementById('subName');
    const emailI = document.getElementById('subEmail');
    const passI = document.getElementById('subPass');
    const pass2I = document.getElementById('subPass2');
    const passStrength = document.getElementById('passStrength');

    function strengthText(p){
      if(p.length < 6) return 'Weak';
      const hasNum = /\d/.test(p);
      const hasUp = /[A-Z]/.test(p);
      const hasSym = /[^A-Za-z0-9]/.test(p);
      if(hasNum && hasUp && hasSym) return 'Strong';
      if((hasNum && hasUp) || (hasNum && hasSym)) return 'Medium';
      return 'Weak';
    }
    passI.addEventListener('input', ()=> {
      passStrength.textContent = 'Strength: ' + strengthText(passI.value);
    });

    subscribeForm.addEventListener('submit', function(e){
      e.preventDefault();
      let ok = true;
      // name
      if(!nameI.value.trim()){ nameI.classList.add('is-invalid'); ok=false } else nameI.classList.remove('is-invalid');
      // email
      if(!emailRe.test(emailI.value)){ emailI.classList.add('is-invalid'); ok=false } else emailI.classList.remove('is-invalid');
      // passwords
      if(passI.value.length < 6){ passI.classList.add('is-invalid'); ok=false } else passI.classList.remove('is-invalid');
      if(passI.value !== pass2I.value){ pass2I.classList.add('is-invalid'); ok=false } else pass2I.classList.remove('is-invalid');

      if(!ok){
        return;
      }
      // success feedback
      const bs = bootstrap.Modal.getInstance(document.getElementById('subscribeModal'));
      bs.hide();
      alert('Subscribed — thank you!');
      subscribeForm.reset();
      passStrength.textContent = '';
    });
  }

  // --------------------
  // Contact form validation (contact.html and quick contact modal)
  // --------------------
  function hookupContactForm(selector){
    const form = document.querySelector(selector);
    if(!form) return;
    form.addEventListener('submit', function(e){
      e.preventDefault();
      const name = form.querySelector('[name=name]');
      const email = form.querySelector('[name=email]');
      const message = form.querySelector('[name=message]');
      let ok = true;
      if(!name.value.trim()){ name.classList.add('is-invalid'); ok=false } else name.classList.remove('is-invalid');
      if(!emailRe.test(email.value)){ email.classList.add('is-invalid'); ok=false } else email.classList.remove('is-invalid');
      if(!message.value.trim()){ message.classList.add('is-invalid'); ok=false } else message.classList.remove('is-invalid');

      if(!ok) return;

      // show simple success
      if(form.closest('.modal')) {
        bootstrap.Modal.getInstance(form.closest('.modal')).hide();
      }
      alert('Message sent. We will contact you soon.');
      form.reset();
    });
  }
  hookupContactForm('#contactForm');
  hookupContactForm('#contactQuickForm');

  // --------------------
  // Menu: data, dynamic search, CRUD table
  // --------------------
  const defaultItems = [
    {id:1,name:'Espresso',category:'Coffee',price:2.5},
    {id:2,name:'Cappuccino',category:'Coffee',price:3.5},
    {id:3,name:'Green Tea',category:'Tea',price:2.0},
    {id:4,name:'Almond Croissant',category:'Pastry',price:2.8}
  ];
  let items = JSON.parse(localStorage.getItem('menuItems') || 'null') || defaultItems.slice();
  const menuGrid = document.getElementById('menuGrid');
  const itemsTableBody = document.querySelector('#itemsTable tbody');
  const menuSearch = document.getElementById('menuSearch');
  const categoryFilter = document.getElementById('categoryFilter');

  function saveItems(){ localStorage.setItem('menuItems', JSON.stringify(items)); }
  function renderMenuGrid(filterText = '', cat = ''){
    if(!menuGrid) return;
    const text = filterText.trim().toLowerCase();
    menuGrid.innerHTML = '';
    items.filter(i=>{
      const matchText = i.name.toLowerCase().includes(text);
      const matchCat = cat ? i.category === cat : true;
      return matchText && matchCat;
    }).forEach(i=>{
      const div = document.createElement('div');
      div.className = 'menu-card';
      div.innerHTML = `<h4>${i.name}</h4><p class="small">${i.category}</p><div class="d-flex justify-between align-center"><strong>$${i.price.toFixed(2)}</strong><button class="btn btn-sm btn-outline-primary order-btn" data-id="${i.id}">Order</button></div>`;
      menuGrid.appendChild(div);
    });
  }

  function renderTable(){
    if(!itemsTableBody) return;
    itemsTableBody.innerHTML = '';
    items.forEach((it, idx)=>{
      const tr = document.createElement('tr');
      tr.innerHTML = `<td>${idx+1}</td>
                      <td>${it.name}</td>
                      <td>${it.category}</td>
                      <td>$${it.price.toFixed(2)}</td>
                      <td>
                        <button class="btn btn-sm btn-secondary edit-btn" data-id="${it.id}">Edit</button>
                        <button class="btn btn-sm btn-danger del-btn" data-id="${it.id}">Delete</button>
                      </td>`;
      itemsTableBody.appendChild(tr);
    });
    // hook actions
    els('.del-btn').forEach(b=>{
      b.onclick = function(){
        const id = +this.dataset.id;
        if(!confirm('Delete this item?')) return;
        // animation using jQuery fadeOut for requirement
        $(this).closest('tr').fadeOut(300, ()=>{
          items = items.filter(it=>it.id !== id);
          saveItems();
          renderTable();
          renderMenuGrid(menuSearch?.value || '', categoryFilter?.value || '');
        });
      };
    });
    els('.edit-btn').forEach(b=>{
      b.onclick = function(){
        const id = +this.dataset.id;
        const it = items.find(x=>x.id===id);
        if(!it) return;
        el('#itemId').value = it.id;
        el('#itemName').value = it.name;
        el('#itemCategory').value = it.category;
        el('#itemPrice').value = it.price;
        el('#itemModalTitle').textContent = 'Edit Item';
        new bootstrap.Modal(document.getElementById('itemModal')).show();
      };
    });
  }

  // initial render
  renderMenuGrid();
  renderTable();

  // search and filter
  if(menuSearch){
    menuSearch.addEventListener('input', ()=> renderMenuGrid(menuSearch.value, categoryFilter.value));
  }
  if(categoryFilter){
    categoryFilter.addEventListener('change', ()=> renderMenuGrid(menuSearch.value, categoryFilter.value));
  }

  // add / open modal
  const addItemBtn = document.getElementById('addItemBtn');
  if(addItemBtn){
    addItemBtn.addEventListener('click', ()=> {
      el('#itemForm').reset();
      el('#itemId').value = '';
      el('#itemModalTitle').textContent = 'Add Item';
      new bootstrap.Modal(document.getElementById('itemModal')).show();
    });
  }

  // handle add/edit submit
  const itemForm = document.getElementById('itemForm');
  if(itemForm){
    itemForm.addEventListener('submit', function(e){
      e.preventDefault();
      const idV = el('#itemId').value;
      const name = el('#itemName').value.trim();
      const category = el('#itemCategory').value;
      const price = parseFloat(el('#itemPrice').value) || 0;
      if(!name || !category || price<=0) return alert('Please enter valid values');
      if(idV){
        const id = +idV;
        const idx = items.findIndex(x=>x.id===id);
        if(idx>=0) items[idx] = {id,name,category,price};
      } else {
        const newId = (items.reduce((m,x)=>Math.max(m,x.id),0) || 0) + 1;
        items.push({id:newId,name,category,price});
        // jQuery slideDown animation for new item row in table after save
      }
      saveItems();
      renderTable();
      renderMenuGrid(menuSearch?.value || '', categoryFilter?.value || '');
      bootstrap.Modal.getInstance(document.getElementById('itemModal')).hide();
    });
  }

  // Order button inside menu cards -> show a bootstrap modal confirmation
  document.addEventListener('click', function(e){
    if(e.target.matches('.order-btn')){
      const id = +e.target.dataset.id;
      const it = items.find(x=>x.id===id);
      if(!it) return;
      // use simple confirm modal
      if(confirm(`Add "${it.name}" to your order?`)){
        alert(`${it.name} added to order.`);
      }
    }
  });

  // --------------------
  // Gallery: filtering + lightbox
  // --------------------
  (function(){
    const filterBtns = els('.filter-btn');
    const galleryItems = els('.gallery-item');
    let index = 0;
    let currentList = galleryItems;
    function applyFilter(cat){
      galleryItems.forEach((g,i)=>{
        const match = !cat || g.dataset.cat === cat;
        if(match) $(g).fadeIn(180); else $(g).fadeOut(120);
      });
    }
    filterBtns.forEach(b=>{
      b.addEventListener('click', ()=>{
        filterBtns.forEach(x=>x.classList.remove('active'));
        b.classList.add('active');
        applyFilter(b.dataset.cat);
      });
    });

    // lightbox
    const lb = document.getElementById('lightbox');
    const lbImg = document.getElementById('lbImage');
    const lbClose = document.getElementById('lbClose');
    const lbPrev = document.getElementById('lbPrev');
    const lbNext = document.getElementById('lbNext');

    function showLightbox(idx){
      const visible = els('.gallery-item').filter(g=>g.style.display !== 'none');
      if(!visible.length) return;
      index = idx;
      lbImg.src = visible[index].querySelector('img').src;
      lb.style.display = 'flex';
      lb.setAttribute('aria-hidden','false');
    }
    function hideLightbox(){ lb.style.display = 'none'; lb.setAttribute('aria-hidden','true') }

    els('.gallery-item').forEach((g,i)=>{
      g.addEventListener('click', ()=>{
        const visible = els('.gallery-item').filter(x=>x.style.display !== 'none');
        const all = visible;
        index = all.indexOf(g);
        if(index < 0) index = 0;
        showLightbox(index);
      });
    });

    lbClose?.addEventListener('click', hideLightbox);
    lbPrev?.addEventListener('click', ()=> {
      const visible = els('.gallery-item').filter(x=>x.style.display !== 'none');
      index = (index - 1 + visible.length) % visible.length;
      lbImg.src = visible[index].querySelector('img').src;
    });
    lbNext?.addEventListener('click', ()=> {
      const visible = els('.gallery-item').filter(x=>x.style.display !== 'none');
      index = (index + 1) % visible.length;
      lbImg.src = visible[index].querySelector('img').src;
    });
    // close on backdrop click
    lb.addEventListener('click', function(e){ if(e.target === lb) hideLightbox(); });
  })();

  // --------------------
  // Simple animation usage (CSS transitions + jQuery)
  // --------------------
  // Fade in some elements on load
  $(function(){
    $('.menu-card').hide().fadeIn(400);
  });
})();
