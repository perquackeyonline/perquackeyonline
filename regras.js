// Regras puras: dados, pontuação e contagem. Sem tela e sem rede.
const DADOS=['AAEEIO','AEEIOU','AEIOOU','ENRSTL','TSRNHD','LNDRCM','BFGPWM','EHTSRA','CKPVYB','DGLMNO'];
const VALOR={3:6,4:12,5:20,6:30,7:50,8:75,9:100,10:150}; // pontos de cada palavra
const BONUS={3:30,4:50,5:80,6:120,7:185}; // 5 ou mais palavras em dois tamanhos seguidos
const norm=w=>w.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const fmt=n=>(n<0?'−':'')+String(Math.abs(n)).replace(/\B(?=(\d{3})+$)/g,'.');
const linha=(L,q)=>q*(VALOR[L]||0);
function contar(pal){const c={};for(const p of pal)(c[p.n.length]??=[]).push(p);
  let t=0;const b=[];for(const L in c)t+=linha(+L,c[L].length);
  for(const L in BONUS)if(c[L]?.length>=5&&c[+L+1]?.length>=5){b.push([+L,BONUS[L]]);t+=BONUS[L]}
  return{total:t,cols:c,bonus:b}}
const qtd=l=>{const c={};for(const x of l)c[x]=(c[x]||0)+1;return c};
function falta(n,c){const u={};for(const x of n){u[x]=(u[x]||0)+1;if(u[x]>(c[x]||0))return x}return''}
// Soma a lista de uma pessoa. Não confere dicionário: cada um tira as próprias palavras que não valem ("fora").
function avaliar(texto,dados,fora){const c=qtd(dados.toLowerCase()),tirou=new Set((fora||'').split('\n')),vistas=new Set(),boas=[],r=[];
  for(const w of(texto||'').split('\n')){if(!w)continue;const n=norm(w);let m='';
    if(!/^[a-z]{3,}$/.test(n))m='menos de 3 letras';else if(falta(n,c))m='letras que não saíram';else if(vistas.has(n))m='repetida';
    vistas.add(n);const ex=!m&&tirou.has(n);if(!m&&!ex)boas.push({n});r.push({w:n,ok:!m&&!ex,ex,m,pts:VALOR[n.length]||0})}
  const t=contar(boas);return{lista:r,total:t.total,bonus:t.bonus}}
// Monta os cubos a partir das letras sorteadas: a letra x sempre fica na face de cima (lado).
function montarFaces(l,sorte){const livre=DADOS.map((_,i)=>i);
  return[...l].map(x=>{const k=Math.max(0,livre.findIndex(i=>DADOS[i].includes(x))),fs=[...DADOS[livre.splice(k,1)[0]]],lado=sorte(6),p=fs.indexOf(x);if(p>=0)fs[p]=fs[lado];fs[lado]=x;return{fs,lado}})}
