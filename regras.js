// Regras puras: dados, pontuação, dicionário e julgamento. Sem tela e sem rede.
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
function singulares(n){const r=[];if(n.endsWith('s'))r.push(n.slice(0,-1));if(n.endsWith('es'))r.push(n.slice(0,-2));if(n.endsWith('ies'))r.push(n.slice(0,-3)+'y');
  if(n.endsWith('ves'))r.push(n.slice(0,-3)+'f',n.slice(0,-3)+'fe');if(n.endsWith('men'))r.push(n.slice(0,-3)+'man');return r}
// O arquivo guarda as palavras em ordem; cada uma começa com uma maiúscula que diz
// quantas letras repete da anterior (A=0). "*" marca plural.
class Dic{constructor(t){this.t=t;this.i=[];let k=0;for(const p of this.ler(0))if(k++%256===0)this.i.push([p.n,p.pos]);this.total=k}
  *ler(pos,ant=''){const t=this.t,N=t.length;while(pos<N){let e=pos+1;while(e<N){const c=t.charCodeAt(e);if(c>64&&c<91)break;e++}
    let s=t.slice(pos+1,e),pl=false,f=null;if(s.endsWith('*')){pl=true;s=s.slice(0,-1)}const q=s.indexOf('=');if(q>=0){f=s.slice(q+1);s=s.slice(0,q)}
    const n=ant.slice(0,t.charCodeAt(pos)-65)+s;yield{n,pos,pl,f};ant=n;pos=e}}
  achar(n){let a=0,b=this.i.length-1;while(a<b){const m=(a+b+1)>>1;this.i[m][0]<=n?a=m:b=m-1}
    const[w,p]=this.i[a];if(w>n)return null;for(const x of this.ler(p,w)){if(x.n===n)return{formas:x.f?x.f.split(','):[n],plural:x.pl};if(x.n>n)return null}return null}
}
const qtd=l=>{const c={};for(const x of l)c[x]=(c[x]||0)+1;return c};
function falta(n,c){const u={};for(const x of n){u[x]=(u[x]||0)+1;if(u[x]>(c[x]||0))return x}return''}
// Julga a lista na ordem em que foi escrita. Devolve cada palavra com veredito e o total.
function avaliar(texto,dados,dic){const letras=[...dados.toLowerCase()],c=qtd(letras),boas=[],r=[];
  for(const w of(texto||'').split('\n')){if(!w)continue;const n=norm(w);let m='';
    if(!/^[a-z]+$/.test(n)||n.length<3)m='menos de 3 letras';else if(falta(n,c))m='letras que não saíram';else if(!dic.achar(n))m='fora do dicionário';
    else if(boas.some(x=>x.n===n))m='repetida';else if(dic.achar(n).plural){const s=boas.find(x=>singulares(n).includes(x.n));if(s)m='plural de '+s.n}
    if(!m)boas.push({n});r.push({w:n,ok:!m,m,pts:m?0:VALOR[n.length]})}
  const t=contar(boas);return{lista:r,total:t.total,bonus:t.bonus}}
// Monta os cubos a partir das letras sorteadas: a letra x sempre fica na face de cima (lado).
function montarFaces(l,sorte){const livre=DADOS.map((_,i)=>i);
  return[...l].map(x=>{const k=Math.max(0,livre.findIndex(i=>DADOS[i].includes(x))),fs=[...DADOS[livre.splice(k,1)[0]]],lado=sorte(6),p=fs.indexOf(x);if(p>=0)fs[p]=fs[lado];fs[lado]=x;return{fs,lado}})}
