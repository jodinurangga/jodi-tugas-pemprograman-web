// Shared JS for index, order and admin pages
async function initParticles() {
  await tsParticles.load("tsparticles", {
    fullScreen: {
      enable: true,
      zIndex: 1
    },
    particles: {
      number: {
        value: 160,
        density: {
          enable: true,
          value_area: 800
        }
      },
      color: {
        value: "#ffffff"
      },
      shape: {
        type: "circle"
      },
      opacity: {
        value: 0.5,
        random: true,
        anim: {
          enable: true,
          speed: 1,
          opacity_min: 0.1,
          sync: false
        }
      },
      size: {
        value: 3,
        random: true,
        anim: {
          enable: true,
          speed: 2,
          size_min: 0.1,
          sync: false
        }
      },
      line_linked: {
        enable: false
      },
      move: {
        enable: true,
        speed: 1,
        direction: "none",
        random: true,
        straight: false,
        out_mode: "out",
        bounce: false,
      }
    },
    interactivity: {
      detect_on: "canvas",
      events: {
        onhover: {
          enable: true,
          mode: "bubble"
        },
        resize: true
      },
      modes: {
        bubble: {
          distance: 200,
          size: 4,
          duration: 2,
          opacity: 0.8,
          speed: 3
        }
      }
    },
    retina_detect: true,
    background: {
      color: "transparent"
    }
  });
}

const api = {
  getHalls: () => fetch('/api/halls').then(r=>r.json()),
  getOrders: () => fetch('/api/orders').then(r=>r.json()),
  postOrder: (data) => fetch('/api/orders', {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(data)}).then(r=>r.json()),
  putOrder: (id, data) => fetch(`/api/orders/${id}`, {method:'PUT', headers:{'Content-Type':'application/json'}, body:JSON.stringify(data)}).then(r=>r.json()),
  deleteOrder: (id) => fetch(`/api/orders/${id}`, {method:'DELETE'}).then(r=>r.json())
}

function initIndex(){
  const tbody = document.querySelector('#halls-table tbody');
  if(!tbody) return;
  api.getHalls().then(halls=>{
    tbody.innerHTML = halls.map(h=>`<tr>
      <td>${h.name}</td>
      <td>${h.capacity}</td>
      <td>${h.price}</td>
      <td>${h.status||'Available'}</td>
      <td><a class="btn neon" href="/order?hall=${h._id}" data-id="${h._id}">Pesan Sekarang</a></td>
    </tr>`).join('')
  }).catch(e=>{tbody.innerHTML='<tr><td colspan="5">Tidak dapat memuat data gedung.</td></tr>'})
}

function initOrder(){
  const form = document.getElementById('order-form');
  const select = document.getElementById('hall-select');
  const msg = document.getElementById('msg');

  api.getHalls().then(halls=>{
    select.innerHTML = `<option value="">-- Pilih Gedung --</option>` + halls.map(h=>`<option value="${h._id}" data-name="${h.name}">${h.name} — (${h.capacity}) — Rp ${h.price}</option>`).join('')
    // Preselect from query param
    const params = new URLSearchParams(location.search);
    if(params.get('hall')) select.value = params.get('hall');
  })

  // restore last name
  const lastName = localStorage.getItem('last_name');
  if(lastName) document.getElementById('name').value = lastName;

  form.addEventListener('submit', e=>{
    e.preventDefault();
    const fd = new FormData(form);
    const hallSelect = select.options[select.selectedIndex];
    const payload = {
      name: fd.get('name'),
      email: fd.get('email'),
      phone: fd.get('phone'),
      hall_id: fd.get('hall_id'),
      hall_name: hallSelect ? hallSelect.textContent : '',
      date: fd.get('date'),
      duration: fd.get('duration')
    }
    api.postOrder(payload).then(res=>{
      if(res && res.success){
        msg.textContent = 'Pemesanan Berhasil!';
        localStorage.setItem('last_name', payload.name);
        form.reset();
        setTimeout(()=>msg.textContent='','3500')
      }else{
        msg.textContent = 'Gagal mengirim pemesanan.'
      }
    }).catch(err=>{msg.textContent='Gagal mengirim pemesanan.'})
  })
}

function initAdmin(){
  const loginForm = document.getElementById('login-form');
  const loginMsg = document.getElementById('login-msg');
  const adminPanel = document.getElementById('admin-panel');

  const showPanel = ()=>{
    document.getElementById('login-card').style.display='none';
    adminPanel.style.display='block';
    loadOrders();
  }

  loginForm.addEventListener('submit', e=>{
    e.preventDefault();
    const user = document.getElementById('username').value;
    const pass = document.getElementById('password').value;
    // Simple client-side check - in real app do server auth
    if(user==='admin' && pass==='password'){
      sessionStorage.setItem('isAdmin','1');
      showPanel();
    }else{
      loginMsg.textContent='Kredensial salah.'
    }
  })

  if(sessionStorage.getItem('isAdmin')) showPanel();

  function loadOrders(){
    const tbody = document.querySelector('#orders-table tbody');
    api.getOrders().then(orders=>{
      tbody.innerHTML = orders.map(o=>`<tr>
        <td>${o.name}</td>
        <td>${o.hall_name||o.hall_id}</td>
        <td>${o.date}</td>
        <td>${o.duration}</td>
        <td>
          <select data-id="${o._id}" class="status-select">
            <option ${o.status==='Pending'?'selected':''}>Pending</option>
            <option ${o.status==='Diterima'?'selected':''}>Diterima</option>
            <option ${o.status==='Ditolak'?'selected':''}>Ditolak</option>
          </select>
        </td>
        <td>
          <button class="btn neon delete-btn" data-id="${o._id}">Hapus</button>
        </td>
      </tr>`).join('')

      // bind actions
      document.querySelectorAll('.status-select').forEach(sel=>{
        sel.addEventListener('change', ()=>{
          const id = sel.getAttribute('data-id');
          api.putOrder(id, {status: sel.value}).then(()=>loadOrders())
        })
      })
      document.querySelectorAll('.delete-btn').forEach(btn=>{
        btn.addEventListener('click', ()=>{
          if(!confirm('Hapus pesanan ini?')) return;
          const id = btn.getAttribute('data-id');
          api.deleteOrder(id).then(()=>loadOrders())
        })
      })
    })
  }
}

document.addEventListener('DOMContentLoaded', ()=>{
  initParticles();
  initIndex();
  initOrder();
  initAdmin();
})
