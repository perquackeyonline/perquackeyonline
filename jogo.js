'use strict';
{
const $=i=>document.getElementById(i),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const ROLA=4000,FOLGA=3000,calmo=matchMedia('(prefers-reduced-motion:reduce)').matches;
const TELAS=['aviso','criar','codigo','entrar','espera','jogo','result'];
let db,eu,cod='',sala=null,fora={},desvio=0,minhas=[],chave='',vista='',fase='',palavras={},conferindo={},ultimo='',entrando=false,avisoT=0;
const agora=()=>Date.now()+desvio,ref=p=>db.ref(p),raiz=()=>`salas/${cod}`;
const mostra=t=>{for(const x of TELAS)$('t-'+x).hidden=x!==t};
function avisar(m){$('aviso').textContent=m;$('aviso').hidden=false;clearTimeout(avisoT);avisoT=setTimeout(()=>$('aviso').hidden=true,5000)}
function parede(t,m,b){mostra('aviso');$('av-t').textContent=t;$('av-m').textContent=m;$('av-b').hidden=!b;$('mesa').hidden=true;$('relogio').hidden=true}
$('av-b').onclick=()=>location.href=location.pathname;
const sorte=n=>{const a=new Uint8Array(1),lim=256-256%n;do crypto.getRandomValues(a);while(a[0]>=lim);return a[0]%n};
const sortear=()=>{const a=DADOS.map(f=>f[sorte(6)]);for(let i=9;i>0;i--){const j=sorte(i+1);[a[i],a[j]]=[a[j],a[i]]}return a.join('')};
const nomeSalvo=v=>{try{if(v)localStorage.setItem('pq-nome',v);return localStorage.getItem('pq-nome')||''}catch{return v||''}};

/* ---------- som ---------- */
let som=null,trava=null;
function preparar(){try{som??=new(window.AudioContext||window.webkitAudioContext)();if(som.state!=='running')som.resume()}catch{}}
addEventListener('pointerdown',preparar,true);addEventListener('keydown',preparar,true); // o navegador só libera som depois de um toque
function alarme(){try{navigator.vibrate?.([300,120,300,120,700])}catch{}preparar();if(!som)return;try{const t0=som.currentTime+.03;for(const[a,q]of[[0,.25],[.35,.25],[.7,.25],[1.05,.9]]){const g=som.createGain(),o=som.createOscillator(),v=som.createOscillator(),m=som.createGain(),t=t0+a;
  o.type='square';o.frequency.value=2350;v.frequency.value=32;m.gain.value=140;v.connect(m).connect(o.frequency);o.connect(g).connect(som.destination);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.3,t+.02);g.gain.setValueAtTime(.3,t+q-.05);g.gain.linearRampToValueAtTime(0,t+q);o.start(t);v.start(t);o.stop(t+q);v.stop(t+q)}}catch{}}
async function acordada(){try{if(!trava||trava.released)trava=await navigator.wakeLock.request('screen')}catch{}}

/* ---------- dados 3D: caem grandes e depois se enfileiram no alto ---------- */
const GIRO=[[0,0],[0,180],[0,-90],[0,90],[-90,0],[90,0]],LADO=['rotateY(0)','rotateY(180deg)','rotateY(90deg)','rotateY(-90deg)','rotateX(90deg)','rotateX(-90deg)'];
let D=[],quadro=0;
function montarDados(l){cancelAnimationFrame(quadro);D=montarFaces(l,sorte);
  $('cena').innerHTML=D.map(c=>`<div class="dado"><div class="cubo">${c.fs.map((x,k)=>`<div class="face${k===c.lado?' cima':''}" style="transform:${LADO[k]} translateZ(calc(var(--d)/2))">${x}</div>`).join('')}</div></div>`).join('');
  const sg=()=>Math.random()<.5?-1:1;[...$('cena').children].forEach((e,i)=>Object.assign(D[i],{e,c:e.firstChild,dx:Math.random()-.5,gx:sg()*(700+Math.random()*700),gy:sg()*(700+Math.random()*700),gz:sg()*400,inc:Math.random()*14-7,atr:i*55+Math.random()*90}))}
// ms = tempo desde o início da rolagem; depois de ROLA ficam na fila
function desenhar(ms){const w=$('mesa').clientWidth,alto=Math.min(innerHeight*.62,460),umaFila=w>=640,cols=umaFila?10:5,lin=umaFila?1:2,
  g=Math.min(92,(w-36)/5.9),f=umaFila?Math.min(68,(w-40)/11.4):Math.min(innerHeight<520?38:54,(w-40)/5.9),hf=lin*f*1.13+22,
  k=Math.max(0,Math.min(1,(ms-2900)/900)),s=calmo?(k>0?1:0):k*k*(3-2*k),d=g+(f-g)*s,H=alto+(hf-alto)*s;
  $('mesa').style.height=H+'px';$('cena').style.setProperty('--d',g+'px');$('cena').classList.toggle('parado',ms>2500);
  D.forEach((o,i)=>{const t=calmo?1:Math.max(0,Math.min(1,(ms-o.atr)/1700)),r=(1-t)**3,x1=w/2+((i%5)-2)*g*1.17-g/2,y1=alto/2+(Math.floor(i/5)-.5)*g*1.45-g/2,
    x2=w/2+(i%cols-(cols-1)/2)*f*1.13-f/2,y2=8+Math.floor(i/cols)*f*1.13,x=x1+(x2-x1)*s+r*o.dx*w,y=y1+(y2-y1)*s+r*alto*1.2,z=t>=1?0:Math.abs(Math.cos(t*Math.PI*3.5))*(1-t)**1.6*g*3,[a,b]=GIRO[o.lado];
    o.e.style.transform=`translate3d(${x}px,${y}px,${z}px) scale(${d/g})`;o.c.style.transform=`rotateZ(${o.inc*(1-s)+r*o.gz}deg) rotateX(${a+r*o.gx}deg) rotateY(${b+r*o.gy}deg)`})}
function animar(t0){cancelAnimationFrame(quadro);const q=()=>{const ms=agora()-t0;desenhar(ms);if(ms<ROLA)quadro=requestAnimationFrame(q)};q()}
addEventListener('resize',()=>{if(!$('mesa').hidden&&sala?.estado)desenhar(agora()-sala.estado.t0)});

/* ---------- conexão ---------- */
async function iniciar(){
  if(!Object.values(FIREBASE).every(v=>v&&v!=='COLE_AQUI'))return parede('Falta ligar ao Firebase','Abra o arquivo config.js e cole os dados do seu projeto. O passo a passo está no LEIA-ME.');
  parede('Conectando…','');for(const[i,o,p]of[['c-rod',[[1,'1'],[2,'2'],[3,'3'],[5,'5'],[7,'7'],[10,'10'],[15,'15'],[20,'20']],5],['c-tempo',[[60,'1 min'],[120,'2 min'],[180,'3 min'],[240,'4 min'],[300,'5 min']],180],['c-max',[2,3,4,5,6,7,8,9,10].map(n=>[n,n]),6]])$(i).innerHTML=o.map(([v,t])=>`<option value="${v}"${v===p?' selected':''}>${t}</option>`).join('');
  $('c-nome').value=$('e-nome').value=nomeSalvo();
  try{const app=firebase.initializeApp(FIREBASE);db=app.database();if(FIREBASE.teste){db.useEmulator('127.0.0.1',9000);app.auth().useEmulator('http://127.0.0.1:9099',{disableWarnings:true})}
    ref('.info/serverTimeOffset').on('value',s=>desvio=s.val()||0);
    // espera a sessão guardada, para quem recarrega voltar como a mesma pessoa
    const u=await new Promise(ok=>{const sai=app.auth().onAuthStateChanged(x=>{sai();ok(x)})});eu=(u||(await app.auth().signInAnonymously()).user).uid}
  catch(e){console.error(e);return parede('Não consegui conectar','Confira a internet. Se o app é novo, confira se o login anônimo está ativado no Firebase ('+(e.code||e.message)+').',true)}
  cod=(new URLSearchParams(location.search).get('sala')||'');
  if(!cod)return mostra('criar');abrir()}
function abrir(){if(!/^[0-9]{6}$/.test(cod))return parede('Convite inválido','O link parece incompleto. Peça outro a quem criou a sala.',true);
  ref(raiz()).on('value',s=>{sala=s.val();if(!sala)return parede('Sala não encontrada','Confira o link com quem criou a sala.',true);tela()},e=>parede('Não consegui abrir a sala',e.message,true));
  ref('.info/connected').on('value',s=>{if(s.val())presenca()});}
function presenca(){const j=sala?.jogadores?.[eu];if(!j)return;const r=ref(`${raiz()}/jogadores/${eu}/on`);r.onDisconnect().set(false).then(()=>r.set(true)).catch(()=>{})}
$('f-criar').onsubmit=async e=>{e.preventDefault();const nome=$('c-nome').value.trim();if(!nome||entrando)return;entrando=true;nomeSalvo(nome);
  const max=+$('c-max').value,nova={dono:eu,criada:firebase.database.ServerValue.TIMESTAMP,cfg:{rodadas:+$('c-rod').value,tempo:+$('c-tempo').value},vagas:Object.fromEntries(Array.from({length:max},(_,i)=>[i,true]))};
  // código de 6 números; se já estiver em uso, o banco recusa e sorteamos outro
  try{for(let n=0;;n++){cod=String(sorte(9)+1)+Array.from({length:5},()=>sorte(10)).join('');try{await ref(raiz()).set(nova);break}catch(x){if(n>=4)throw x}}
    history.replaceState(null,'','?sala='+cod);await ocupar(nome,Array.from({length:max},(_,i)=>i),{});abrir()}
  catch(x){console.error(x);avisar('Não consegui criar a sala. Confira se as regras do banco foram publicadas no Firebase.')}entrando=false};
$('ir-cod').onclick=()=>{mostra('codigo');$('cod').focus()};$('volta-cod').onclick=()=>mostra('criar');
$('f-cod').onsubmit=async e=>{e.preventDefault();const c=$('cod').value.replace(/\D/g,'');if(c.length!==6)return avisar('O código tem 6 números.');if(entrando)return;entrando=true;
  try{const s=await ref('salas/'+c).once('value');if(!s.exists())avisar('Não existe sala com esse código. Confira os números.');else{cod=c;history.replaceState(null,'','?sala='+cod);entrando=false;abrir()}}catch(x){console.error(x);avisar('Não consegui procurar a sala. Confira a internet.')}entrando=false};
// Cada lugar só pode ser ocupado uma vez: as regras do banco recusam quem passar do limite.
async function ocupar(nome,vagas,lug){let l=Object.keys(lug).find(i=>lug[i]===eu);
  if(l===undefined)for(const i of vagas){if(lug[i])continue;try{await ref(`${raiz()}/lugares/${i}`).set(eu);l=String(i);break}catch{}}
  if(l===undefined)return false;const r=ref(`${raiz()}/jogadores/${eu}`);await r.set({nome,lugar:l,on:true});r.child('on').onDisconnect().set(false);return true}
$('f-entrar').onsubmit=async e=>{e.preventDefault();const nome=$('e-nome').value.trim();if(!nome||entrando)return;entrando=true;nomeSalvo(nome);
  const js=Object.values(sala.jogadores||{}).filter(Boolean);if(js.some(j=>j.nome.toLowerCase()===nome.toLowerCase())){entrando=false;return avisar('Já tem alguém com esse nome. Escolha outro.')}
  try{if(!await ocupar(nome,Object.keys(sala.vagas),sala.lugares||{}))avisar('A sala está cheia.')}catch(x){console.error(x);avisar('Não consegui entrar. Tente de novo.')}entrando=false;tela()};

/* ---------- telas ---------- */
const jogadores=()=>Object.entries(sala.jogadores||{}).map(([id,j])=>({id,...j})).sort((a,b)=>a.lugar-b.lugar);
const fim=()=>sala.estado.t0+ROLA+sala.cfg.tempo*1000,dono=()=>sala.dono===eu,donoFora=()=>sala.jogadores?.[sala.dono]?.on!==true;
const kRod=()=>sala.estado?`${sala.estado.partida}-${sala.estado.rodada}`:'';
function tela(){if(!sala||entrando)return;const ej=sala.jogadores?.[eu],E=sala.estado;
  if(!ej){fase='entrar';const n=Object.values(sala.lugares||{}).filter(Boolean).length,m=Object.keys(sala.vagas).length;if(n>=m)return parede('A sala está cheia',`Ela aceita ${m} jogadores.`,true);
    $('e-info').textContent=`${sala.jogadores?.[sala.dono]?.nome||'Alguém'} criou esta sala. São ${sala.cfg.rodadas} rodada${sala.cfg.rodadas>1?'s':''} de ${sala.cfg.tempo/60>=1?sala.cfg.tempo/60+' min':sala.cfg.tempo+' s'}. Lugares ocupados: ${n} de ${m}.`;return mostra('entrar')}
  if(ej.on===false)presenca();
  if(!E){fase='espera';return pintarEspera()}
  if(vista!==kRod()+E.dados){vista=kRod()+E.dados;chave=kRod();fase='';ultimo='';minhas=[];$('pal').value='';$('dica').textContent='';montarDados(E.dados);acordada();
    const k=chave;ref(`palavras/${cod}/${k}/${eu}`).once('value').then(s=>{if(k===chave&&s.val()&&!minhas.length){minhas=s.val().split('\n');lista()}}).catch(()=>{});lista()}
  passo()}
function passo(){if(!sala?.estado||!sala.jogadores?.[eu])return;const E=sala.estado,t=agora(),f=t<E.t0+ROLA?'rola':t<fim()?'jogo':'result';
  $('rodada').textContent=`Rodada ${E.rodada} de ${sala.cfg.rodadas}`;
  if(f!==fase){const antes=fase;fase=f;$('mesa').hidden=false;
    if(f==='rola'){mostra('');$('relogio').hidden=true;scrollTo(0,0);animar(E.t0)}
    if(f==='jogo'){mostra('jogo');$('relogio').hidden=false;$('pal').disabled=$('ok').disabled=false;desenhar(ROLA);if(antes!=='rola')animar(E.t0);$('pal').focus({preventScroll:true})}
    if(f==='result'){$('pal').disabled=$('ok').disabled=true;$('pal').value='';$('pal').blur();$('relogio').hidden=false;desenhar(ROLA);if(antes==='jogo')alarme();mostra('result');scrollTo(0,0);pintarResultado()}
  }else if(f==='result')pintarResultado();
  if(f!=='rola'){const s=Math.max(0,Math.ceil((fim()-t)/1000)),h=Math.floor(s/60)+':'+String(s%60).padStart(2,'0');if(h!==ultimo){ultimo=h;$('relogio').textContent=h;$('relogio').classList.toggle('pouco',s<=15)}}}
setInterval(()=>{if(fase==='rola'||fase==='jogo')passo()},100);document.addEventListener('visibilitychange',()=>{if(!document.hidden){acordada();passo()}});

function pintarEspera(){mostra('espera');$('mesa').hidden=true;const js=jogadores(),m=Object.keys(sala.vagas).length,u=location.origin+location.pathname+'?sala='+cod,c=cod.slice(0,3)+' '+cod.slice(3),t=`Vem jogar Perquackey comigo! ${u}\nCódigo da sala: ${cod}`;$('num').textContent=c;
  $('link').value=u;$('zap').href='https://wa.me/?text='+encodeURIComponent(t);$('mail').href='mailto:?subject='+encodeURIComponent('Vem jogar Perquackey')+'&body='+encodeURIComponent(t);$('mais').hidden=!navigator.share;$('mais').onclick=()=>navigator.share({title:'Perquackey',text:'Vem jogar Perquackey comigo! Código da sala: '+cod,url:u}).catch(()=>{});
  $('q-t').textContent=`Na sala: ${js.length} de ${m}`;$('quem').innerHTML=js.map(j=>`<li class="${j.on?'':'fora'}">${esc(j.nome)}<small>${j.id===sala.dono?'criou a sala':j.on?'pronto':'desconectado'}${j.id===eu?', você':''}</small></li>`).join('');
  acoes('ac-espera',`Começar com ${js.length} jogador${js.length>1?'es':''}`,'comecar')}
function acoes(id,txt,a){const n=sala.jogadores?.[sala.dono]?.nome||'Quem criou a sala';$(id).innerHTML=dono()?`<button class="vai" data-a="${a}">${txt}</button>`:donoFora()?`<p>${esc(n)} saiu da sala.</p><button class="vai" data-a="assumir">Assumir o comando da sala</button>`:`<p>Esperando ${esc(n)} ${a==='comecar'?'começar':a==='nova'?'abrir outra partida':'chamar a próxima rodada'}…</p>`}
$('copiar').onclick=async()=>{try{await navigator.clipboard.writeText($('link').value)}catch{$('link').select();document.execCommand('copy')}$('copiar').textContent='Link copiado!';setTimeout(()=>$('copiar').textContent='Copiar link',2000)};
// "todos" guarda os dados de cada rodada da partida, para refazer a tabela em qualquer aparelho
const rodar=(partida,rodada)=>{const dados=sortear(),todos=[...(rodada>1?sala.estado.todos.split('-'):[]),dados].join('-');return ref(raiz()+'/estado').set({partida,rodada,dados,todos,t0:firebase.database.ServerValue.TIMESTAMP}).catch(e=>{console.error(e);avisar('Não consegui rolar os dados. Tente de novo.')})};
for(const i of['ac-espera','ac-result'])$(i).onclick=e=>{const b=e.target.closest('button');if(!b||b.disabled)return;b.disabled=true;setTimeout(()=>b.disabled=false,1500);const E=sala.estado;
  ({comecar:()=>rodar(1,1),proxima:()=>rodar(E.partida,E.rodada+1),nova:()=>rodar(E.partida+1,1),assumir:()=>ref(raiz()+'/dono').set(eu).catch(()=>avisar('Outra pessoa já assumiu.'))})[b.dataset.a]()};

/* ---------- escrita ---------- */
function lista(){$('lista').innerHTML=minhas.map((w,i)=>`<li><span lang="en">${esc(w)}</span><button type="button" data-i="${i}" aria-label="Apagar ${esc(w)}">×</button></li>`).join('')}
const gravar=()=>ref(`palavras/${cod}/${chave}/${eu}`).set(minhas.length?minhas.join('\n'):null).catch(()=>{if(agora()<fim())avisar('Uma palavra não foi salva. Confira a internet.')});
$('f-pal').onsubmit=e=>{e.preventDefault();if(fase!=='jogo'||agora()>=fim())return passo();const w=norm($('pal').value.trim()),d=m=>{$('dica').textContent=m;$('pal').select()};if(!w)return;
  if(!/^[a-z]+$/.test(w))return d('Use só letras.');if(w.length<3)return d('Só valem palavras de 3 letras ou mais.');const f=falta(w,qtd(sala.estado.dados.toLowerCase()));if(f)return d(`Os dados não têm letra ${f.toUpperCase()} suficiente.`);
  if(minhas.includes(w))return d('Você já escreveu essa.');minhas.push(w);$('pal').value='';$('dica').textContent='';lista();gravar();$('pal').focus();$('linha').scrollIntoView({block:'nearest'})};
$('ok').onpointerdown=e=>e.preventDefault(); // não fecha o teclado do celular
$('lista').onclick=e=>{const b=e.target.closest('button');if(!b||fase!=='jogo'||agora()>=fim())return;minhas.splice(+b.dataset.i,1);lista();gravar();$('pal').focus()};

/* ---------- resultado: cada aparelho soma todas as listas; cada pessoa tira as próprias palavras que não valem ---------- */
async function buscar(k){if(palavras[k]||conferindo[k])return;conferindo[k]=true;
  const espera=k===kRod()?Math.max(0,fim()+FOLGA+400-agora()):0;await new Promise(r=>setTimeout(r,espera));
  for(let n=0;n<8;n++)try{const s=await ref(`palavras/${cod}/${k}`).once('value');palavras[k]=s.val()||{};break}catch{await new Promise(r=>setTimeout(r,900))}
  conferindo[k]=false;if(fase==='result')palavras[k]?pintarResultado():avisar('Não consegui buscar as palavras. Recarregue a página.')}
function pintarResultado(){const E=sala.estado,k=kRod(),js=jogadores(),ult=E.rodada>=sala.cfg.rodadas,rs=Array.from({length:E.rodada},(_,i)=>i+1);
  for(const r of rs){const q=`${E.partida}-${r}`;buscar(q);if(!(q in fora)){fora[q]={};ref(`fora/${cod}/${q}`).on('value',s=>{fora[q]=s.val()||{};if(fase==='result')pintarResultado()})}}
  const pronto=rs.every(r=>palavras[`${E.partida}-${r}`]);$('ac-result').hidden=$('minhas').hidden=$('revisao').hidden=!pronto;$('tab').closest('.cartao').hidden=!pronto;
  if(!pronto){$('r-t').textContent='Tempo! Recebendo as palavras…';return}
  const av={};for(const j of js)av[j.id]=rs.map(r=>avaliar(palavras[`${E.partida}-${r}`][j.id],E.todos.split('-')[r-1],fora[`${E.partida}-${r}`]?.[j.id]));
  const tot=Object.fromEntries(js.map(j=>[j.id,av[j.id].reduce((s,a)=>s+a.total,0)])),mx=Math.max(...Object.values(tot)),g=js.filter(j=>tot[j.id]===mx),nomes=g.map(j=>j.nome).join(' e ');
  $('r-t').textContent=ult?g.length>1?`Empate entre ${nomes}!`:`${nomes} venceu o jogo!`:`Fim da rodada ${E.rodada}`;
  $('tab').innerHTML=`<thead><tr><th>Rodada</th>${js.map(j=>`<th>${esc(j.nome)}</th>`).join('')}</tr></thead><tbody>${rs.map((r,i)=>`<tr><th>${r}</th>${js.map(j=>`<td>${fmt(av[j.id][i].total)}</td>`).join('')}</tr>`).join('')}</tbody><tfoot><tr><th>Total</th>${js.map(j=>`<th class="${tot[j.id]===mx&&mx?'lider':''}">${fmt(tot[j.id])}</th>`).join('')}</tr></tfoot>`;
  const bon=a=>a.bonus.map(([L,b])=>`<p class="nota">Bônus por 5 palavras de ${L} e 5 de ${L+1} letras: ${b}</p>`).join(''),cab=(n,a)=>`<h2><span>${n}</span><span>${fmt(a.total)}</span></h2>`,m=av[eu].at(-1);
  $('minhas').innerHTML=`<div class="cartao">${cab('Suas palavras',m)}<p class="nota">${m.lista.length?'Alguma não vale? Toque nela para tirar da conta. Toque de novo para devolver.':'Você não escreveu nenhuma palavra.'}</p><div class="pals">${m.lista.map(x=>x.m?`<span class="nao"><s>${esc(x.w)}</s> <small>${x.m}</small></span>`:`<button data-w="${esc(x.w)}" aria-pressed="${x.ex}">${esc(x.w)} <small>${x.pts}</small></button>`).join('')}</div>${bon(m)}</div>`;
  $('revisao').innerHTML=js.filter(j=>j.id!==eu).map(j=>{const a=av[j.id].at(-1);return`<div class="cartao">${cab(esc(j.nome),a)}<div class="pals">${a.lista.map(x=>x.ok?`<span>${esc(x.w)} <small>${x.pts}</small></span>`:`<span class="nao"><s>${esc(x.w)}</s> <small>${x.m||'tirada'}</small></span>`).join('')||'Nenhuma palavra.'}</div>${bon(a)}</div>`}).join('');
  acoes('ac-result',ult?'Jogar outra partida':`Rolar a rodada ${E.rodada+1}`,ult?'nova':'proxima');if(dono())$('ac-result').insertAdjacentHTML('beforeend',`<p class="nota">Antes de ${ult?'abrir outra partida':'rolar'}, espere todos tirarem as palavras que não valem. Depois não dá mais para mudar.</p>`)}
$('minhas').onclick=e=>{const b=e.target.closest('button');if(!b||fase!=='result')return;const k=kRod(),l=new Set((fora[k]?.[eu]||'').split('\n').filter(Boolean)),w=b.dataset.w;l.has(w)?l.delete(w):l.add(w);
  ref(`fora/${cod}/${k}/${eu}`).set(l.size?[...l].join('\n'):null).catch(()=>avisar('A rodada seguinte já começou. Não dá mais para mudar.'))};
iniciar();
}
