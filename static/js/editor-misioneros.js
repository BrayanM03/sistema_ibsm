(() => {
  'use strict';
  const root = document.getElementById('ibsmEditor');
  if (!root) return;
  const $ = id => document.getElementById(id);
  const api = root.dataset.api;
  const csrf = root.dataset.csrf;
  let currentId = null;
  let original = null;
  let searchController = null;
  let debounceTimer = null;
  let changed = false;
  const S = (value) => value == null ? '' : String(value);
  const escapeHtml = value => S(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  const fields = [
    ['nombre','Nombre completo','text',6,200], ['edad','Edad','number',2,3], ['cargo','Cargo','text',4,100],
    ['numero_telefono','Teléfono','tel',4,80], ['telefono_2','Teléfono alternativo','tel',4,20], ['correo','Correo','email',4,100],
    ['alergias','Alergias','text',6,250], ['patologias','Patologías','text',6,250],
    ['nombre_iglesia','Iglesia','text',6,350], ['direccion_iglesia','Dirección de iglesia','text',6,500],
    ['medio_transporte','Medio de transporte','text',4,100], ['talla_camisa','Talla camisa','text',4,50],
    ['acompanantes','Viaja con','text',4,200], ['acompanantes_extra','Acompañantes extra','text',6,30],
    ['dias_visita','Días de visita (ej. 19, 20, 21)','text',6,60],
    ['primera_vez','Primera vez','text',4,5], ['soporte_llegada','Requiere apoyo llegada','text',4,3],
    ['hotel','Hospedaje','hotel',4,60], ['confirmacion','Confirmación','confirm',4,1],
    ['comentarios','Comentarios','textarea',12,500]
  ];
  const familyDefs = {
    esposas: {node:'ibsmEsposas',fields:[['nombre','Nombre','text'],['edad','Edad','number'],['alergias','Alergias','text'],['talla_vestido','Talla vestido','text']]},
    hijos: {node:'ibsmHijos',fields:[['nombre','Nombre','text'],['edad','Edad','number'],['numero_calzado','Número calzado','number'],['sistema','Sistema de calzado','shoe']]},
    acompanantes: {node:'ibsmAcompanantes',fields:[['nombre','Nombre','text'],['edad','Edad','number']]}
  };
  let family = {esposas:[],hijos:[],acompanantes:[]};
  const notify = (message, isError=false) => {
    $('ibsmSaveStatus').textContent = message;
    $('ibsmSaveStatus').className = isError ? 'small text-danger' : 'small text-muted';
    if (window.Swal) Swal.fire({icon:isError?'error':'success',title:isError?'No se pudo guardar':'Guardado',text:message});
  };
  const request = async (action, params={}, body=null, signal=undefined) => {
    const query = new URLSearchParams({action,...params});
    const res = await fetch(`../${api}?${query}`, {method:body?'POST':'GET',credentials:'same-origin',headers:body?{'Content-Type':'application/json','X-CSRF-Token':csrf}:{},body:body?JSON.stringify(body):undefined,signal});
    const json = await res.json();
    if (!res.ok || !json.ok) throw new Error(json.mensaje || `Error HTTP ${res.status}`);
    return json.data ?? json;
  };
  const markChanged = () => {changed=true;$('ibsmSaveStatus').textContent='Cambios pendientes de guardar';};
  async function search() {
    const q = $('ibsmSearch').value.trim();
    $('ibsmResults').replaceChildren();
    if (q.length < 2) { $('ibsmSearchStatus').textContent='Escribe al menos 2 caracteres.';return; }
    searchController?.abort();
    searchController = new AbortController();
    $('ibsmSearchStatus').textContent='Buscando...';
    try {
      const rows = await request('search',{q,year:2026},null,searchController.signal);
      $('ibsmSearchStatus').textContent = `${rows.length} coincidencia(s)${rows.length===30?' (primeras 30)':''}`;
      for (const m of rows) {
        const button=document.createElement('button');
        button.type='button';button.className='list-group-item list-group-item-action ibsm-result text-start';
        button.innerHTML=`<div class="d-flex justify-content-between gap-2"><strong>${escapeHtml(m.nombre)}</strong><span class="text-muted">#${escapeHtml(m.id)}</span></div><div class="small text-muted">${escapeHtml(m.nombre_iglesia || 'Sin iglesia')} · ${escapeHtml(m.fecha_registro)}</div>`;
        button.onclick=()=>load(m.id);
        $('ibsmResults').append(button);
      }
      if (!rows.length) $('ibsmSearchStatus').textContent='Sin resultados. Intenta otra parte del nombre o folio.';
    } catch(err) { if (err.name!=='AbortError') $('ibsmSearchStatus').textContent=err.message; }
  }
  function inputHtml(name,label,type,value,max,options) {
    const safe=escapeHtml(value);
    if (type==='textarea') return `<label class="ibsm-label" for="m_${name}">${escapeHtml(label)}</label><textarea class="form-control ibsm-input" id="m_${name}" name="${name}" maxlength="${max}" rows="3">${safe}</textarea>`;
    if (type==='confirm') return `<label class="ibsm-label" for="m_${name}">${escapeHtml(label)}</label><select class="form-select" id="m_${name}" name="${name}">${[[0,'Sin confirmar'],[1,'Confirmado'],[2,'Pendiente']].map(([val,text])=>`<option value="${val}" ${S(value)===S(val)?'selected':''}>${text}</option>`).join('')}</select>`;
    if (type==='hotel') return `<label class="ibsm-label" for="m_${name}">${escapeHtml(label)}</label><select class="form-select" id="m_${name}" name="${name}"><option value="">Sin hospedaje asignado</option>${options.map(o=>`<option value="${escapeHtml(o.id)}" ${S(value)===S(o.id)?'selected':''}>${escapeHtml(o.nombre)}</option>`).join('')}${value && !options.some(o=>S(o.id)===S(value))?`<option value="${safe}" selected>Hospedaje anterior #${safe}</option>`:''}</select>`;
    const min=type==='number'?' min="0" max="120" step="1"':'';
    const req=name==='nombre'||name==='edad'?' required':'';
    return `<label class="ibsm-label" for="m_${name}">${escapeHtml(label)}</label><input class="form-control ibsm-input" id="m_${name}" type="${type}" name="${name}" maxlength="${max}" value="${safe}"${min}${req}>`;
  }
  function renderMain(m, posadas) {
    $('ibsmMisioneroFields').innerHTML=fields.map(([name,label,type,width,max])=>`<div class="col-12 col-md-${width}">${inputHtml(name,label,type,m[name],max,posadas)}</div>`).join('');
    $('ibsmFolio').textContent=`Folio #${m.id} · ${m.fecha_registro}`;
    $('ibsmNombre').textContent=m.nombre;
    $('ibsmIglesia').textContent=m.nombre_iglesia||'Sin iglesia';
    const confirmation={0:['Sin confirmar','bg-secondary'],1:['Confirmado','bg-success'],2:['Pendiente','bg-warning text-dark']}[m.confirmacion]||['Sin confirmar','bg-secondary'];
    $('ibsmEstado').textContent=confirmation[0];$('ibsmEstado').className=`badge ${confirmation[1]}`;
  }
  function renderFamily(type) {
    const def=familyDefs[type], target=$(def.node);
    target.replaceChildren();
    const active=family[type].map((row,index)=>({row,index})).filter(x=>!x.row._eliminar);
    if (!active.length) target.innerHTML='<p class="text-muted mb-0">Sin registros activos.</p>';
    for (const {row,index} of active) {
      const card=document.createElement('div');card.className='ibsm-family';
      const header=document.createElement('div');header.className='d-flex justify-content-between align-items-center mb-2';
      const title=document.createElement('strong');title.textContent=`${type==='esposas'?'Esposa':type==='hijos'?'Hijo/a':'Acompañante'} ${index+1}`;
      const remove=document.createElement('button');remove.className='btn btn-outline-danger btn-sm';remove.type='button';remove.textContent='Quitar';
      remove.onclick=()=>{ if (!window.confirm('¿Quitar este registro? Se marcará inactivo cuando guardes.')) return;row._eliminar=true;renderFamily(type);markChanged(); };
      header.append(title,remove);card.append(header);
      const grid=document.createElement('div');grid.className='row g-2';
      for (const [key,label,fieldType] of def.fields) {
        const group=document.createElement('div');group.className='col-12 col-md-6';
        const fieldId=`${type}_${index}_${key}`;
        const lab=document.createElement('label');lab.className='ibsm-label';lab.htmlFor=fieldId;lab.textContent=label;group.append(lab);
        let inp;
        if (fieldType==='shoe') {
          inp=document.createElement('select');inp.className='form-select';
          for (const [v,text] of [['','No especificado'],['mx','Mexicana'],['usa','Americana']]) {
            const opt=document.createElement('option');opt.value=v;opt.textContent=text;inp.append(opt);
          }
          inp.value=row.calzado_talla_mx==1?'mx':row.calzado_talla_usa==1?'usa':'';
          inp.onchange=()=>{row.calzado_talla_mx=inp.value==='mx'?1:0;row.calzado_talla_usa=inp.value==='usa'?1:0;markChanged();};
        } else {
          inp=document.createElement('input');inp.className='form-control ibsm-input';inp.type=fieldType;inp.value=S(row[key]);
          if (fieldType==='number') {inp.min='0';inp.max=key==='edad'?'120':'60';inp.step=key==='edad'?'1':'0.01';}
          if (key==='nombre'||key==='edad') inp.required=true;
          inp.maxLength=key==='nombre'?200:key==='alergias'?250:50;
          inp.oninput=()=>{row[key]=inp.value;markChanged();};
        }
        inp.id=fieldId;group.append(inp);grid.append(group);
      }
      card.append(grid);target.append(card);
    }
  }
  async function load(id) {
    if (changed && !window.confirm('Tienes cambios sin guardar. ¿Descartarlos?')) return;
    $('ibsmSearchStatus').textContent='Cargando ficha...';
    try {
      const data=await request('get',{id});
      currentId=Number(data.misionero.id); original=data;
      family={esposas:data.esposas.map(x=>({...x})),hijos:data.hijos.map(x=>({...x})),acompanantes:data.acompanantes.map(x=>({...x}))};
      renderMain(data.misionero,data.posadas);
      Object.keys(familyDefs).forEach(renderFamily);
      $('ibsmEmpty').hidden=true;$('ibsmDetails').hidden=false;
      $('ibsmSearchStatus').textContent='Ficha cargada.';
      $('ibsmResults').replaceChildren();
      $('ibsmDetails').scrollIntoView({behavior:'smooth',block:'start'});
      changed=false;$('ibsmSaveStatus').textContent='Los cambios no se guardan hasta presionar Guardar.';
    } catch(err) {$('ibsmSearchStatus').textContent=err.message;}
  }
  function addFamily(type) {
    if (type==='esposas' && family.esposas.some(x=>!x._eliminar)) {notify('Ya hay una esposa activa. Edita el registro existente.',true);return;}
    const row={id:null,nombre:'',edad:'',alergias:'',talla_vestido:'',numero_calzado:'',calzado_talla_mx:0,calzado_talla_usa:0};
    family[type].push(row);renderFamily(type);markChanged();
  }
  async function save(e) {
    e.preventDefault();
    const form=$('ibsmForm');
    if (!form.reportValidity()) return;
    const m={};
    for (const [key] of fields) m[key]=form.elements.namedItem(key).value;
    for (const [type,def] of Object.entries(familyDefs)) {
      for (const row of family[type]) {
        if (row._eliminar) continue;
        if (!row.nombre.trim() || row.edad==='' || !Number.isInteger(Number(row.edad)) || Number(row.edad)<0 || Number(row.edad)>120) {
          notify(`Revisa nombre y edad en ${type}.`,true);return;
        }
      }
    }
    const button=$('ibsmSave');button.disabled=true;button.textContent='Guardando...';
    try {
      await request('save',{}, {id:currentId,misionero:m,...family});
      changed=false;
      notify('Registro y familia actualizados correctamente.');
      await load(currentId);
    } catch(err) {notify(err.message,true);} finally {button.disabled=false;button.textContent='Guardar cambios';}
  }
  $('ibsmSearch').addEventListener('input',()=>{clearTimeout(debounceTimer);debounceTimer=setTimeout(search,300);});
  $('ibsmSearch').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();clearTimeout(debounceTimer);search();}});
  $('ibsmSearchBtn').onclick=search;
  $('ibsmAddEsposa').onclick=()=>addFamily('esposas');
  $('ibsmAddHijo').onclick=()=>addFamily('hijos');
  $('ibsmAddAc').onclick=()=>addFamily('acompanantes');
  $('ibsmForm').addEventListener('submit',save);
  $('ibsmMisioneroFields').addEventListener('input',markChanged);
  $('ibsmMisioneroFields').addEventListener('change',markChanged);
  window.addEventListener('beforeunload',e=>{if(changed){e.preventDefault();e.returnValue='';}});
})();
