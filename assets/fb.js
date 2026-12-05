const V='https://www.gstatic.com/firebasejs/10.14.1/';
const {initializeApp}=await import(V+'firebase-app.js');
const {getAuth,onAuthStateChanged,signInWithEmailAndPassword,createUserWithEmailAndPassword,signInWithPopup,GoogleAuthProvider,signOut,updateProfile,sendEmailVerification}=await import(V+'firebase-auth.js');
const {initializeFirestore,doc,collection,setDoc,deleteDoc,addDoc,getDocs,getDoc,onSnapshot}=await import(V+'firebase-firestore.js');
const OWNER='theoneandonlymenace9650@gmail.com';
const app=initializeApp({apiKey:"AIzaSyDTOLoCALUvQcMM0oRjW9LB9csOCohjTM0",authDomain:"kitsune-talent.firebaseapp.com",projectId:"kitsune-talent",storageBucket:"kitsune-talent.firebasestorage.app",messagingSenderId:"659462322562",appId:"1:659462322562:web:25b57189ca4855e717f79b"});
const auth=getAuth(app),fs=initializeFirestore(app,{ignoreUndefinedProperties:true});
let user=null;
const ready=new Promise(r=>onAuthStateChanged(auth,u=>{user=u;if(u)setDoc(doc(fs,'users',u.uid),{name:u.displayName||'Member',at:Date.now()},{merge:true}).catch(()=>{});r()}));
const wd=d=>({id:d.id,exists:d.exists(),data:()=>d.data()});
const wc=s=>({docs:s.docs.map(d=>({id:d.id,data:()=>d.data()})),metadata:s.metadata,size:s.size,empty:s.empty});
const db={doc:p=>{const r=doc(fs,p);return{set:d=>setDoc(r,d),delete:()=>deleteDoc(r),get:async()=>wd(await getDoc(r)),onSnapshot:(n,e)=>onSnapshot(r,s=>n(wd(s)),e)}},
collection:c=>{const r=collection(fs,c);return{add:d=>addDoc(r,d),get:async()=>wc(await getDocs(r)),onSnapshot:(n,e)=>onSnapshot(r,s=>n(wc(s)),e)}}};
const U={rename:async n=>{await ready;if(!user)return;await updateProfile(user,{displayName:n});await setDoc(doc(fs,'users',user.uid),{name:n,at:Date.now()},{merge:true})},id:async()=>{await ready;return user?user.uid:null},
isOwner:async()=>{await ready;return !!user&&user.email===OWNER&&user.emailVerified===true},
search:async q=>{const s=await getDocs(collection(fs,'users'));q=(q||'').toLowerCase();return s.docs.map(d=>({id:d.id,name:d.data().name||'User'})).filter(h=>!q||h.name.toLowerCase().includes(q))},
profiles:async ids=>{const o={};await Promise.all(ids.map(async i=>{try{const s=await getDoc(doc(fs,'users',i));if(s.exists())o[i]={name:s.data().name}}catch(e){}}));return o}};
const hex=()=>[...crypto.getRandomValues(new Uint8Array(16))].map(b=>b.toString(16).padStart(2,'0')).join('');
const A={upload:async(f,o)=>{await ready;if(!user)throw 0;const{put}=await import('https://cdn.jsdelivr.net/npm/@vercel/blob@0.27.3/+esm');const id=hex(),pn='blobs/'+id,t=await user.getIdToken(),type=(o&&o.type)||f.type||'application/octet-stream';const r=await fetch('/api/blob-upload',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+t},body:JSON.stringify({type:'blob.generate-client-token',payload:{pathname:pn,callbackUrl:location.origin+'/api/blob-upload',clientPayload:null,multipart:false}})});if(!r.ok)throw 0;const{clientToken}=await r.json();if(!clientToken)throw 0;await put(pn,f,{access:'public',token:clientToken,contentType:type});return{id}}};
const sample={json:async p=>{await ready;if(!user)throw 0;const t=await user.getIdToken();const r=await fetch('/api/generate',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+t},body:JSON.stringify({prompt:p})});if(!r.ok)throw 0;return r.json()}};
const downloads={save:async({filename,data})=>{const b=data instanceof Blob?data:new Blob([data],{type:'text/csv'});const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=filename;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000)}};
window.ktSignOut=()=>signOut(auth).finally(()=>location.reload());
window.ktAuth=m=>{
const o=document.createElement('div');o.className='ov';o.style.zIndex=200;
o.innerHTML='<div class="pc"><h3 style="margin:0 0 8px">Sign in</h3><p class="mt" id="kae" style="margin:0 0 8px"></p><input id="kan" placeholder="Your name (new accounts)" autocomplete="name"><input id="kam" type="email" placeholder="Email" autocomplete="email"><input id="kap" type="password" placeholder="Password (6+ characters)" autocomplete="current-password"><div class="rw"><button class="btn a" id="kas">Sign in</button><button class="btn" id="kac">Create account</button></div><div class="rw"><button class="btn" id="kag">Continue with Google</button><button class="btn x" id="kax">Cancel</button></div></div>';
document.body.appendChild(o);const $=s=>o.querySelector(s),err=e=>{$('#kae').textContent=({'auth/invalid-credential':'Wrong email or password.','auth/email-already-in-use':'That email already has an account. Sign in instead.','auth/weak-password':'Password needs 6+ characters.','auth/invalid-email':'Enter a valid email.','auth/popup-closed-by-user':'Sign-in cancelled.','auth/unauthorized-domain':'This domain is not authorized in Firebase.'})[e&&e.code]||'Could not sign in. Try again.'};
const done=()=>{sessionStorage.setItem('kt_mode',m);o.remove();const sp=document.getElementById('sp');if(sp)sp.className='off';document.documentElement.classList.add('kt-in');location.reload()};
$('#kax').onclick=()=>o.remove();
$('#kas').onclick=()=>signInWithEmailAndPassword(auth,$('#kam').value.trim(),$('#kap').value).then(done,err);
$('#kac').onclick=async()=>{try{const n=$('#kan').value.trim();if(n.length<2)return err({code:'x'}),$('#kae').textContent='Add your name first.';const c=await createUserWithEmailAndPassword(auth,$('#kam').value.trim(),$('#kap').value);await updateProfile(c.user,{displayName:n});await setDoc(doc(fs,'users',c.user.uid),{name:n,at:Date.now()},{merge:true}).catch(()=>{});sendEmailVerification(c.user).catch(()=>{});done()}catch(e){err(e)}};
$('#kag').onclick=()=>signInWithPopup(auth,new GoogleAuthProvider()).then(done,err)};
window.__fbRes({user:U,db,sample,downloads,assets:A});
