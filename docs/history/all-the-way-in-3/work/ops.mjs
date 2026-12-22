// counts scalar operations by the plan's rule: 1 for each arithmetic operation a component, 4 for a root or a normalize, 8 for pow, reads 0
import fs from 'node:fs';
const src=fs.readFileSync(process.argv[2]||'look.glsl','utf8').replace(/\/\/.*$/gm,'').split('\n').reduce((A,l)=>{const m=l.match(/^#(ifdef|else|endif)\s*(\w*)/);if(m){if(m[1]==='ifdef')A.st.push((process.argv[3]||'').split(',').includes(m[2]));else if(m[1]==='else')A.st.push(!A.st.pop());else A.st.pop();}else if(A.st.every(Boolean))A.o.push(l);return A;},{st:[],o:[]}).o.join('\n');
const T=src.match(/[A-Za-z_]\w*|\d*\.?\d+(?:e-?\d+)?|<=|>=|==|!=|&&|\|\||[+\-*\/]=|[-+*\/(){};,.<>?:=!\[\]]/g);let i=0;
const pk=()=>T[i],nx=()=>T[i++],eat=x=>{if(T[i]!==x)throw Error('want '+x+' got '+T.slice(i-5,i+5).join(' '));i++;};
const W={float:1,bool:1,int:1,vec2:2,vec3:3,vec4:4,mat3:9,void:0},structs={},glob={gl_FragDepth:1,gl_FragCoord:4},fns={};let env;
const same={abs:1,min:1,max:1,step:1,floor:1,fract:1,sqrt:4,exp2:4,inversesqrt:4,sin:4,cos:4,pow:8,sign:1};
const R=(w,o,c)=>({w,o,c}); // width, ops, constant
const bin=(a,b)=>{const w=a.w==='s'||b.w==='s'?a.w:Math.max(a.w,b.w);return R(w,a.o+b.o+(a.c&&b.c?0:w),a.c&&b.c);};
function prim(){let t=nx();if(t==='('){const e=expr();eat(')');return post(e);}if(t==='-'){const e=un();return R(e.w,e.o,e.c);}if(t==='!'){return un();}
 if(/^[\d.]/.test(t))return R(1,0,true);
 if(pk()==='('){nx();const a=[];while(pk()!==')'){a.push(expr());if(pk()===',')nx();}eat(')');const o=a.reduce((s,x)=>s+x.o,0),w=a.length?Math.max(...a.map(x=>x.w)):0,c=a.every(x=>x.c);let r;
  if(W[t]!==undefined)r=R(W[t],o,c);else if(t==='dot')r=R(1,o+2*w-1);else if(t==='length'||t==='distance')r=R(1,o+2*w-1+4+(t==='distance'?w:0));else if(t==='normalize')r=R(w,o+4);
  else if(t==='mix')r=R(w,o+3*w);else if(t==='clamp')r=R(w,o+2*w);else if(t==='smoothstep')r=R(w,o+7*w);else if(t==='texture2D'||t==='texture')r=R(4,o);else if(same[t])r=R(w,o+(c?0:same[t]*w),c);
  else if(t==='cross')r=R(3,o+9);else if(fns[t])r=R(fns[t].w,o+fns[t].o);else throw Error('fn '+t);return post(r);}
 const v=env[t]??glob[t];if(v===undefined)throw Error('var '+t+' '+T.slice(i-6,i+3).join(' '));return post(typeof v==='string'?{w:'s',o:0,s:v}:R(v,0,false));}
function post(e){while(pk()==='.'){nx();const f=nx();if(e.s){e=R(structs[e.s][f],e.o);}else e=R(f.length,e.o,e.c);}return e;}
const un=()=>prim();
function lv(ops,next){return()=>{let a=next();while(ops.includes(pk())){nx();a=bin(a,next());}return a;};}
const mul=lv(['*','/'],un),add=lv(['+','-'],mul),cmp=()=>{let a=add();while(['<','>','<=','>=','==','!='].includes(pk())){nx();const b=add();a=R(1,a.o+b.o+1);}return a;},log=lv(['&&','||'],cmp);
function expr(){const a=log();if(pk()==="?"){nx();const b=expr();eat(":");const c=expr();return R(Math.max(b.w,c.w),a.o+Math.max(b.o,c.o));}return a;}
function stmt(){const t=pk();if(t==='{')return block();if(t==='if'){nx();eat('(');const c=expr();eat(')');const a=stmt();let b=0;if(pk()==='else'){nx();b=stmt();}return c.o+Math.max(a,b);}
 if(t==='return'){nx();const e=expr();eat(';');return e.o;}if(t==='discard'){nx();eat(';');return 0;}
 if((W[t]!==undefined||structs[t])&&/^[A-Za-z_]/.test(T[i+1])&&T[i+1]!=='('){nx();let s=0;for(;;){const n=nx();env[n]=structs[t]?t:W[t];if(pk()==='='){nx();s+=expr().o;}if(pk()===','){nx();continue;}eat(';');return s;}}
 // assignment
 const e=prim();const op=nx();if(op===';')return e.o;const r=expr();eat(';');return r.o+(op==='='?0:Math.max(e.w,r.w));}
function block(){eat('{');let s=0;while(pk()!=='}')s+=stmt();eat('}');return s;}
while(i<T.length){const t=nx();if(t==='struct'){const n=nx();eat('{');const f={};while(pk()!=='}'){const y=nx();do{if(pk()===',')nx();f[nx()]=W[y];}while(pk()===',');eat(';');}eat('}');eat(';');structs[n]=f;continue;}
 if(t==='uniform'||t==='varying'){const y=nx();do{if(pk()===',')nx();glob[nx()]=W[y];}while(pk()===',');eat(';');continue;}
 const n=nx();eat('(');env={};while(pk()!==')'){let y=nx();if(['in','out','inout'].includes(y))y=nx();env[nx()]=structs[y]?y:W[y];if(pk()===',')nx();}eat(')');fns[n]={w:W[t],o:0};fns[n].o=block();}
for(const k in fns)console.log(k.padEnd(12),fns[k].o);
export {fns};
