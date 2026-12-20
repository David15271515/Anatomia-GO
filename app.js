const $=s=>document.querySelector(s), root=$('#root'),names=['Aprender','Identificar','Localizar'],title=q=>q.es.split('/')[0],norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim(),key='anatomiaGO:'+location.pathname.replace(/index.html$/,'')
let log=JSON.parse(localStorage.getItem(key)||'{}'),all=[],queue=[],mode,L,Q,score,idx,wrong,selected,zoom,answered,prev,typing=true,scope=-1
plates.forEach((l,i)=>{l.i=i;l.q.forEach(q=>{q.i=i;q.k=l.id+'_'+q.n;all.push(q)})})
const record=q=>log[q.k]||{hits:0,count:0,run:0,due:0},done=q=>record(q).run>=3,due=q=>record(q).count&&record(q).due<=Date.now(),pct=(a,b)=>Math.round(100*a/(b||1))+'%', shuffle=a=>{a=[...a];for(let j=a.length-1;j>0;j--){let k=Math.floor(Math.random()*(j+1));[a[j],a[k]]=[a[k],a[j]]}return a}
function show(html){root.innerHTML=html;scrollTo(0,0)}
function modes(i){return '<div class="cards">'+names.map((n,m)=>'<button onclick="start('+m+','+i+')"><i>'+['◎','Aa','⌖'][m]+'</i>'+n+'<span>'+['Explora los números','Escribe o elige','Toca la lámina'][m]+'</span></button>').join('')+'</div>'}
function home(){
 let d=all.filter(done).length,p=pct(d,all.length),r=all.filter(due).length
 show(`<section class="dark"><small>Enfermería · 1.er curso</small><div class="row"><div><h1>Tu atlas de anatomía</h1><p>${d} de 297 dominadas · ${r} por repasar</p></div><div class="ring" style="--v:${p}"><b>${p}</b></div></div><button onclick="start(1,-1,true)">${r?'Repasar ahora':'Practicar 10 preguntas'} →</button></section>
 ${modes(-1)}<div class="row"><h2>Mis láminas</h2><small id="count"></small></div><div class="tools"><input type=search placeholder="Buscar lámina…" aria-label="Buscar lámina" oninput="list()" id="search"><select id="group" onchange="list()" aria-label="Región"><option value="0">Todas</option><option value="1">Tronco, cuello y pelvis</option><option value="2">Miembro inferior</option><option value="3">Miembro superior</option><option value="4">Cabeza y cuello</option><option value="5">Tórax y vasos</option></select></div><div class="grid" id="list"></div><p id="cache"></p><p>Material personal · Netter’s Anatomy Coloring Book, Updated Edition. Traducciones de estudio. En la lámina 41 solo se evalúan 1 y 2.</p>`)
 list();cacheInfo()
}
function list(){
 const a=plates.filter(l=>(!+$('#group').value||+$('#group').value==(+l.id<10?1:+l.id<22?2:+l.id<29?3:+l.id<35||l.id=='41'?4:5))&&norm(l.id+' '+l.title).includes(norm($('#search').value)))
 $('#count').textContent=a.length+' / 41'
 $('#list').innerHTML=a.map(l=>`<button class="entry" onclick="detail(${l.i})"><img loading="lazy" src="laminas/${l.file}" alt=""><div><small>Lámina ${l.id}</small><br>${l.title}<span>${l.q.filter(done).length} / ${l.q.length} dominadas</span></div>›</button>`).join('')||'<p>Prueba con otra búsqueda.</p>'
}
function detail(i){
 let l=plates[i]
 show(`<button class="plain" onclick="home()">← Todas las láminas</button><section><small>Lámina ${l.id} · ${l.q.length} preguntas</small><h2>${l.title}</h2>${modes(i)}${warning(l)}<button class="wide" onclick="big('laminas/${l.file}')">Ampliar original ↗</button><img style="display:block;width:100%;max-width:510px;margin:auto" src="laminas/${l.file}">${captures(l)}</section>`)
}
function warning(l){return l.id=='41'?'<p class="bad">La edición inglesa tiene 9 códigos y la española llega al 8. Solo se evalúan 1 y 2 de la figura A. El 2 de la figura B queda fuera. Usa el resto como referencia.</p>':''}
function captures(l){return `<div class="answer"><small>${l.id=='41'?'Referencia inglesa · Numeración distinta':'Solución original · Netter '+l.page.join(', ')}</small>${l.sol.map(f=>`<button class="wide" onclick="big('claves/${f}')"><img alt="Captura del libro" src="claves/${f}">Ampliar captura ↗</button>`).join('')}</div>`}
function big(f){let d=document.createElement('dialog');document.body.append(d);d.innerHTML=`<button style="position:sticky;top:0;left:0" onclick="this.parentNode.close()">Cerrar ×</button><img style="width:max(100%,min(1400px,180vw))" src="${f}">`;d.onclose=()=>d.remove();d.showModal()}
function start(m,i,smart=false,custom=null){
 mode=m;scope=i;idx=score=0;wrong=[]
 let pool=i<0?all:plates[i].q
 queue=custom||(m===0?[...pool]:shuffle(pool))
 if(smart)queue.sort((a,b)=>(record(a).due||Date.now())-(record(b).due||Date.now()))
 if(i<0&&m&&!custom)queue=queue.slice(0,10)
 render()
}
function render(){
 Q=queue[idx];L=plates[Q.i];answered=false;zoom=1
 show(`<div class="row"><button class="plain" onclick="${scope<0?'home()':'detail('+scope+')'}">← Salir</button><small>${names[mode]} · ${idx+1}/${queue.length}</small></div><progress max="${queue.length}" value="${idx+1}"></progress><h2>${mode===2?'Localiza '+title(Q):mode===1?'¿Qué indica el '+Q.n+'?':L.title}</h2><p>${L.id} ${L.id=='41'?'· Solo figura A ':''}· ${mode?L.title:'Toca un número para ver la respuesta.'}</p>
 <div class="study"><div><div class="viewer"><div class="paper"><img id="plate" alt="${L.title}" src="laminas/${L.file}"><div id="pins"></div></div></div><div class="tools"><button onclick="scale(-1)">−</button><button onclick="scale(1)">＋</button><button onclick="big('laminas/${L.file}')">Original ↗</button><button onclick="togglePins()">Marcas</button></div></div><section id="panel"></section></div>`)
 pins();panel();let el=$('#plate');el.onload=focusQ;if(el.complete)focusQ()
}
function togglePins(){$('#pins').hidden=!$('#pins').hidden}
function focusQ(){let v=$('.viewer'),p=$('.paper'),[x,y]=mode===2&&!answered?[50,0]:Q.p[0];v.scrollTop=p.clientHeight*y/100-v.clientHeight/2;v.scrollLeft=p.clientWidth*x/100-v.clientWidth/2}
function scale(d){zoom=Math.min(5,Math.max(1,zoom+d*.75));$('.paper').style.width=zoom*100+'%';focusQ()}
function pins(){
 $('#pins').innerHTML=L.q.map((q,j)=>mode===1&&!answered&&q!==Q?'':q.p.map(([x,y])=>`<button aria-label="Número ${q.n}" class="pin ${q===Q&&(mode!==2||answered)?'focus':''}" style="left:${x}%;top:${y}%" onclick="choose(${j})">${q.n}</button>`).join('')).join('')
}
function choose(j){if(answered)return;let q=L.q[j];if(mode===0){idx=queue.indexOf(q);render()}else if(mode===2)grade(q===Q,'Número '+q.n)}
function panel(){
 let p=$('#panel')
 if(!mode){p.innerHTML=nextBtn()+result();return}
 if(mode===2){p.innerHTML='<b>Toca el número de la estructura.</b><p>Si aparece varias veces, vale cualquiera de sus marcas. Puedes ampliar y desplazar la imagen.</p><div class="chips">'+L.q.map((q,j)=>`<button onclick="choose(${j})">${q.n}</button>`).join('')+'</div>'}
 else{
 let opts=shuffle([Q,...shuffle(L.q.filter(q=>q!==Q)).slice(0,3)])
 p.innerHTML=`<div class="row"><b>Respuesta</b><button onclick="typing=!typing;panel()">${typing?'Ver opciones':'Escribir'}</button></div>`+(typing?`<form onsubmit="event.preventDefault();check()"><input autocomplete="off" class="wide" id="text" required placeholder="Nombre en español"><button class="primary wide">Comprobar</button></form>`:opts.map(q=>`<button class="wide" onclick="grade(${Q===q},this.textContent)">${title(q)}</button>`).join(''))
 }
 p.innerHTML+='<button class="plain wide" onclick="grade(false,\'Sin respuesta\')">No lo sé · Ver solución</button>'
}
function clean(s){return norm(s).replace(/\b(de|del|la|los|el|las|musculo|musculos)\b/g,' ').trim().replace(/ +/g,' ')}
function check(){let s=$('#text').value.trim(),v=clean(s);if(!v)return;grade(Q.es.split('/').concat(Q.en).some(a=>[clean(a),clean(a).replace(/^(arteria|vena|hueso|triangulo|cartilago|tunica|ligamento) /,'')].includes(v)),s,true)}
function nextBtn(){return `<div class="row">${!mode&&idx?'<button onclick="idx--;render()">←</button>':''}<button class="primary grow" onclick="advance()">${idx===queue.length-1?'Terminar':'Siguiente →'}</button></div>`}
function result(){return `<div class="answer"><h2>${Q.n} · ${title(Q)}</h2><p>EN · ${Q.en}</p>${warning(L)}<button class="wide" onclick="big('laminas/${L.file}')">Ver lámina original ↗</button><br><br>${captures(L)}</div>`}
function save(ok){
 const run=ok?Math.min(5,prev.run+1):0
 log[Q.k]={hits:prev.hits+Number(ok),count:prev.count+1,run,due:Date.now()+[10,1440,4320,10080,21600,43200][run]*60000}
 try{localStorage.setItem(key,JSON.stringify(log))}catch{alert('No se pudo guardar el progreso en este navegador.')}
}
function grade(ok,s,written=false){
 if(answered)return;answered=true;prev=record(Q);save(ok);if(ok)score++;else wrong.push(Q)
 pins();$('#pins').hidden=false;focusQ()
 $('#panel').innerHTML=`<div id="feedback" class="${ok?'good':'bad'}" style="padding:12px;border-radius:12px;margin-bottom:12px"><b>${ok?'¡Correcto!':'Para repasar'}</b><div id="given"></div>${!ok&&written?'<button class="wide" onclick="overrideAnswer()">Aceptar mi variante</button>':''}</div>${nextBtn()}${result()}`
 $('#given').textContent='Tu respuesta · '+s
 if(innerWidth<681)$('#panel').scrollIntoView({block:'start'})
}
function overrideAnswer(){save(true);score++;wrong.pop();$('#feedback').className='good';$('#feedback').textContent='Respuesta aceptada en este intento.'}
function advance(){if(++idx<queue.length)return render();if(!mode)return scope<0?home():detail(scope)
 show(`<section class="dark"><small>Sesión completada</small><h1>${score} de ${queue.length} aciertos</h1><p>${pct(score,queue.length)} · ${wrong.length} para repasar</p>${wrong.length?'<button onclick="start(mode,scope,false,[...wrong])">Repetir errores →</button>':''}</section><button class="wide" onclick="home()">Volver al inicio</button>${wrong.map(q=>`<button class="wide" onclick="detail(${q.i})">${plates[q.i].id} · Nº ${q.n} · ${title(q)} ↗</button>`).join('')}`)}
function stats(){
 const sum=k=>all.reduce((a,q)=>a+record(q)[k],0),r=all.filter(due)
 show(`<h1>Mi progreso</h1><section class="dark"><small>Acierto acumulado</small><h1>${pct(sum('hits'),sum('count'))}</h1><p>${sum('hits')} aciertos en ${sum('count')} intentos · ${all.filter(q=>record(q).count).length} de 297 practicadas</p><button onclick="start(1,-1,true)">Repasar · ${r.length} pendientes →</button></section><section><h2>${all.filter(done).length} dominadas</h2><p>Tres aciertos seguidos consolidan una estructura. Los fallos vuelven en 10 minutos. Los aciertos se repasan en 1, 3, 7, 15 y 30 días. El progreso se guarda en este navegador.</p><button onclick="home()">Volver al inicio</button></section>${plates.map(l=>`<button class="entry wide" onclick="detail(${l.i})"><div>${l.id} · ${l.title}<progress max="${l.q.length}" value="${l.q.filter(done).length}"></progress></div>${l.q.filter(done).length}/${l.q.length}</button>`).join('')}`)
}
async function cacheInfo(){let el=$('#cache');el.textContent='Preparando el modo sin conexión…';try{await navigator.serviceWorker.register('./sw.js');await Promise.race([navigator.serviceWorker.ready,new Promise((_,fail)=>setTimeout(fail,180000))]);el.textContent='✓ Material disponible sin conexión'}catch{el.textContent='Sin conexión no disponible. Usa HTTPS y revisa el espacio libre.'}}
home()
