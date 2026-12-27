/* Låtsas-Firebase som minns: konton och data ligger i localStorage (__fdb, __fuser), så att man kan ladda om, logga ut och in igen */
const W=window;const load=()=>{try{return JSON.parse(localStorage.getItem('__fdb')||'{}')}catch(e){return {}}};
const db=W.__fdb||(W.__fdb={data:load(),subs:[],log:[]});
const gp=p=>p.split('/').reduce((o,k)=>o==null?undefined:o[k],db.data);
const clean=v=>{if(Array.isArray(v))return v.length?v.map(clean):null;if(v&&typeof v==='object'){const o={};for(const k in v){const c=clean(v[k]);if(c!=null)o[k]=c}return Object.keys(o).length?o:null}if(v===undefined)throw new Error('undefined value');return v};
function sp(p,v){db.log.push([p,v]);const ks=p.split('/');let o=db.data;ks.slice(0,-1).forEach(k=>{o[k]=o[k]||{};o=o[k]});v=v==null?null:clean(v);if(v==null)delete o[ks[ks.length-1]];else o[ks[ks.length-1]]=JSON.parse(JSON.stringify(v));localStorage.setItem('__fdb',JSON.stringify(db.data));db.subs.forEach(s=>setTimeout(()=>s.cb(snap(s.path)),0))}
W.__fset=sp;W.__fload=d=>{db.data=d;localStorage.setItem('__fdb',JSON.stringify(d));db.subs.forEach(s=>setTimeout(()=>s.cb(snap(s.path)),0))};
function snap(p){const v=gp(p);return {exists:()=>v!=null,val:()=>v==null?null:JSON.parse(JSON.stringify(v))}}
const wait=()=>new Promise(r=>setTimeout(r,W.__flat||30));
const chk=()=>{if(W.__ffail)throw Object.assign(new Error('net'),{code:'network'})};
let au={currentUser:null,cbs:[]};const cur=()=>{try{return JSON.parse(localStorage.getItem('__fuser')||'null')}catch(e){return null}};
const setU=u=>{if(u)localStorage.setItem('__fuser',JSON.stringify(u));else localStorage.removeItem('__fuser');au.currentUser=u;au.cbs.forEach(c=>c(u))};W.__setU=setU;
const mk=(id,n)=>({uid:id,displayName:n||null,email:id+'@x.se',emailVerified:true,providerData:[{providerId:'password'}]});
export function initializeApp(){return {}}
export function getAuth(){return au}
export function onAuthStateChanged(a,cb){au.cbs.push(cb);setTimeout(()=>{au.currentUser=cur();cb(au.currentUser)},W.__fauthDelay||50)}
export class GoogleAuthProvider{}
export async function signInWithPopup(){await wait();setU(mk(W.__fgoogle||'u1',W.__fgname||'Adam Lindberg'))}
export async function signInWithEmailAndPassword(a,m){await wait();setU(mk(m.split('@')[0],W.__fgname||'Adam Lindberg'))}
export async function createUserWithEmailAndPassword(a,m){await wait();const u=mk(m.split('@')[0]);setU(u);return {user:u}}
export async function updateProfile(u,o){await wait();Object.assign(u,o);localStorage.setItem('__fuser',JSON.stringify(u))}
export async function sendEmailVerification(){}
export async function sendPasswordResetEmail(){}
export async function signOut(){await wait();setU(null)}
export async function deleteUser(){await wait();if(W.__frecent)throw {code:'auth/requires-recent-login'};setU(null)}
export function getDatabase(){return {}}
export function ref(d,path){return {path}}
export async function get(r){await wait();return snap(r.path)}
export async function set(r,v){await wait();chk();sp(r.path,v)}
export async function update(r,o){await wait();chk();for(const k in o)sp(r.path+'/'+k,o[k])}
export async function remove(r){await wait();chk();sp(r.path,null)}
export function onValue(r,cb){const s={path:r.path,cb};db.subs.push(s);setTimeout(()=>{if(!W.__fslow)cb(snap(r.path))},0);return ()=>{db.subs=db.subs.filter(x=>x!==s)}}
export const EmailAuthProvider={credential:(e,p)=>({e,p})};
export async function reauthenticateWithCredential(u,c){await wait();if(c.p!=='hemligt')throw {code:'auth/wrong-password'}}
export async function reauthenticateWithPopup(){await wait();if(W.__fnopop)throw {code:'auth/popup-closed-by-user'}}
