"use strict";(()=>{var Rt=Object.defineProperty;var Re=e=>{throw TypeError(e)};var Nt=(e,t,n)=>t in e?Rt(e,t,{enumerable:!0,configurable:!0,writable:!0,value:n}):e[t]=n;var y=(e,t,n)=>Nt(e,typeof t!="symbol"?t+"":t,n),le=(e,t,n)=>t.has(e)||Re("Cannot "+n);var x=(e,t,n)=>(le(e,t,"read from private field"),n?n.call(e):t.get(e)),R=(e,t,n)=>t.has(e)?Re("Cannot add the same private member more than once"):t instanceof WeakSet?t.add(e):t.set(e,n),K=(e,t,n,r)=>(le(e,t,"write to private field"),r?r.call(e,n):t.set(e,n),n),_=(e,t,n)=>(le(e,t,"access private method"),n);var J="bitcoin-donation-page-v1-0-10";async function Ne(e){try{if(typeof navigator<"u"&&navigator.clipboard?.writeText)return await navigator.clipboard.writeText(e),!0}catch{}try{if(typeof document>"u")return!1;let t=document.createElement("textarea");t.value=e,t.setAttribute("readonly",""),t.style.position="fixed",t.style.left="-9999px",document.body.append(t),t.select();let n=document.execCommand("copy");return t.remove(),n}catch{return!1}}var Ue="These payment methods can improve payment privacy compared with repeatedly publishing a traditional Bitcoin address, but they do not make you anonymous.",Oe="The page creator is responsible for keeping the payment information up to date. If you are unsure, consider confirming the details with them before sending a payment.";function Ut(e){let t=e.replace(/-/g,"+").replace(/_/g,"/"),n=(4-t.length%4)%4,r=t+"=".repeat(n);if(typeof atob=="function"){let o=atob(r),i=new Uint8Array(o.length);for(let s=0;s<o.length;s+=1)i[s]=o.charCodeAt(s);return i}return new Uint8Array(Buffer.from(r,"base64"))}function De(e){let t=new TextDecoder().decode(Ut(e.trim())),n=JSON.parse(t);if(n?.v!==1||!Array.isArray(n.methods))throw new Error("Invalid embed snapshot");return n}var Fe={lightning:{id:"lightning",name:"Lightning Address",network:"Lightning",privacy:3,compatibility:4,fees:"Very low",speed:"Instant",wallets:{mobile:"Wallet of Satoshi",desktop:"Alby Hub"},strengths:"Human-readable and easy to share. Fast payments with very low fees.",limitations:"Payments can fail if the receiver does not have enough inbound Lightning liquidity. Usually depends on a domain or service provider.",expectedFormat:"name@example.com",placeholder:"you@example.com",inputLabel:"Lightning Address"},bolt12:{id:"bolt12",name:"BOLT 12 Offer",network:"Lightning",privacy:4,compatibility:2,fees:"Very low",speed:"Instant",wallets:{mobile:"Phoenix",desktop:"Alby Hub"},strengths:"Reusable Lightning payment method with strong privacy properties. Can be shared as a BIP 353 human-readable address or a raw offer. Generates a fresh invoice for each payment.",limitations:"Payments can fail if the receiver does not have enough inbound Lightning liquidity.",expectedFormat:"A BOLT 12 offer, usually starting with lno1",placeholder:"lno1...",inputLabel:"BOLT 12 Offer"},silent:{id:"silent",name:"Silent Payments",network:"On-chain",privacy:4,compatibility:2,fees:"Network fee",speed:"Confirmation-based",wallets:{mobile:"Cake Wallet",desktop:"Sparrow"},strengths:"Reusable on-chain identifier that generates a unique destination for every payment. No interaction with the receiver is required.",limitations:"Receiving requires blockchain scanning, which can increase wallet resource requirements.",expectedFormat:"A BIP352 Silent Payment address starting with sp1",placeholder:"sp1...",inputLabel:"Silent Payments address"},bip47:{id:"bip47",name:"BIP47",network:"On-chain",privacy:4,compatibility:1,fees:"Higher initially",speed:"Confirmation-based",wallets:{mobile:"BlueWallet",desktop:"Sparrow"},strengths:"Reusable payment code that generates unique addresses between sender and receiver. Can be shared as a PayNym or a raw BIP47 payment code.",limitations:"Requires an initial notification transaction, adding an extra on-chain transaction and fee.",expectedFormat:"A PayNym like +example123, or a BIP47 payment code starting with PM8T",placeholder:"PM8T...",inputLabel:"BIP47 payment code"}};var N="https://paynym.rs";function ce(e){let t=e?.trim();if(t)return t.replace(/\/$/,"")}function He(){return ce(process.env.NEXT_PUBLIC_PAYNYM_API_BASE_URL)??N}function de(e,t=He()){let n=e.trim();return n?`${ce(t)||N}/${encodeURIComponent(n)}/avatar`:null}function ue(e,t=He()){let n=e.trim();return n?`${ce(t)||N}/${encodeURIComponent(n).replace(/%2B/gi,"+")}`:null}var qe=e=>Object.freeze(e());function Ve(e){return e instanceof Uint8Array||ArrayBuffer.isView(e)&&e.constructor.name==="Uint8Array"&&"BYTES_PER_ELEMENT"in e&&e.BYTES_PER_ELEMENT===1}function $(e){if(!Ve(e))throw new TypeError("Uint8Array expected")}function Ot(e,t){return Array.isArray(t)?t.length===0?!0:e?t.every(n=>typeof n=="string"):t.every(n=>Number.isSafeInteger(n)):!1}function he(e){if(typeof e!="function")throw new TypeError("function expected");return!0}function Q(e,t){if(typeof t!="string")throw new TypeError(`${e}: string expected`);return!0}function ee(e,t="number"){if(typeof e!="number")throw new TypeError(`${t}: expected number, got ${typeof e}`);if(!Number.isSafeInteger(e))throw new RangeError(`${t}: expected safe integer, got ${e}`)}function $e(e,t){if(!Ot(!1,t))throw new TypeError(`${e}: array of numbers expected`)}function Dt(...e){let t=i=>i,n=(i,s)=>a=>i(s(a)),r=e.map(i=>i.encode).reduceRight(n,t),o=e.map(i=>i.decode).reduce(n,t);return{encode:r,decode:o}}var Ft=(()=>{let e=[];for(let t=0;t<40;t++)e.push(2**t);return e})();function We(e,t=e.length){let n=new Array(t);for(let r=0;r<t;r++)n[r]=e[r];return n}var ze=(()=>{try{let e=new TextDecoder;return e.decode(Uint8Array.of(65,48,43,127))==="A0+\x7F"?e:void 0}catch{return}})(),fe=8192;function Ht(e){let t=e.length;if(ze!==void 0&&t>=12)return ze.decode(e);if(t<=fe)return String.fromCharCode.apply(null,e);let n="";for(let r=0;r<t;r+=fe)n+=String.fromCharCode.apply(null,e.subarray(r,r+fe));return n}function $t(e){if(ee(e),e<=0||e>8)throw new RangeError("radix2: bits should be in (0..8]");let t=Ft[e]-1;return{encode:n=>{$(n);let r=n.length,o=new Uint8Array(Math.ceil(r*8/e)),i=0,s=0,a=0;for(let l=0;l<r;)for(l+2<r?(i=i<<24|n[l]<<16|n[l+1]<<8|n[l+2],s+=24,l+=3):(i=(i<<8|n[l])&65535,s+=8,l++);s-=e,o[a++]=i>>s&t,!(s<e););return s>0&&(o[a]=i<<e-s&t),o},decode:n=>{let r=n.length,o=new Uint8Array(Math.floor(r*e/8)),i=0,s=0,a=0;for(let l=0;l<r;l++)for(i=(i<<e|n[l])&65535,s+=e;s>=8;s-=8)o[a++]=i>>s-8&255;if(i=i<<8-s&255,s>=e)throw new Error("Excess padding");if(i>0)throw new Error(`Non-zero padding: ${i}`);return o}}}function Ze(e,t){let n=e.length;if(n>128)throw new Error("alphabet: max 128 letters");let r=new Uint8Array(n),o=new Int8Array(128).fill(-1);for(let i=0;i<n;i++){let s=e.charCodeAt(i);if(e.codePointAt(i)!==s||s>127)throw new Error("alphabet: single-char ASCII letters only");r[i]=s,o[s]=i}if(t!==void 0)for(let i of Object.keys(t)){let s=i.charCodeAt(0),a=o[t[i].charCodeAt(0)];if(i.length!==1||s>127||a===void 0||a===-1)throw new Error(`alphabet: invalid alias ${i}`);o[s]=a}return{encode:i=>{let s=new Uint8Array(i.length);for(let a=0;a<i.length;a++){let l=i[a],u=r[l];if(u===void 0)throw new Error(`alphabet.encode: invalid digit ${l}`);s[a]=u}return Ht(s)},decode:i=>{Q("decode",i);let s=i.length,a=new Uint8Array(s);for(let l=0;l<s;l++){let u=i.charCodeAt(l),h=u<128?o[u]:-1;if(h===-1)throw new Error(`Unknown letter "${i[l]}". Allowed: ${e}`);a[l]=h}return a}}}function je(e){return he(e),function(...t){try{return e.apply(null,t)}catch{}}}function Wt(e,t){if(ee(e),e<=0)throw new RangeError(`checksum length must be positive: ${e}`);he(t);let n=t;return{encode(r){$(r);let o=n(r).slice(0,e),i=new Uint8Array(r.length+e);return i.set(r),i.set(o,r.length),i},decode(r){$(r);let o=r.slice(0,-e),i=r.slice(-e),s=n(o).slice(0,e);for(let a=0;a<e;a++)if(s[a]!==i[a])throw new Error("Invalid checksum");return o}}}var zt=656356768;var Ye=65536,jt=2048,Yt=4096,Gt=(e,t)=>({encode:n=>{$(n);let r=n.length;if(r===0)return new Uint8Array(0);if(r>=Ye)throw new Error("invalid length");let o=0;for(;o<r-1&&n[o]===0;)o++;let i=Math.ceil(r/2),s=new Uint16Array(i),a=r&1;a&&(s[0]=n[0]);for(let f=a,p=a;f<r;f+=2,p++)s[p]=n[f]<<8|n[f+1];let l=[],u=0;for(;u<i;){let f=0;for(let p=u;p<i;p++){let b=f*65536+s[p],A=Math.floor(b/t);f=b-A*t,s[p]=A,A===0&&p===u&&u++}l.push(f)}let h=l.length-1,d=h*5;for(let f=l[h];d++,!(f<e);f=Math.floor(f/e));let c=new Uint8Array(o+d),m=c.length-1;for(let f=0;f<h;f++){let p=l[f];for(let b=0;b<5;b++)c[m--]=p%e,p=Math.floor(p/e)}for(let f=l[h];m>=o;f=Math.floor(f/e))c[m--]=f%e;return c},decode:n=>{$(n);let r=n.length;if(r===0)return new Uint8Array(0);if(r>=Ye)throw new Error("invalid length");let o=0;for(;o<r-1&&n[o]===0;)o++;let i=new Uint16Array(Math.ceil(r*6/16)+1),s=0,a=0,l=r%5||5;for(;a<r;){let c=0,m=1;for(let p=a+l;a<p;a++){let b=n[a];if(b>=e)throw new Error(`invalid integer: ${b}`);c=c*e+b,m*=e}l=5;let f=c;for(let p=0;p<s;p++){let b=i[p]*m+f;f=Math.floor(b/65536),i[p]=b-f*65536}for(;f>0;f=Math.floor(f/65536))i[s++]=f%65536}let u=s===0?1:s*2-(i[s-1]<256?1:0),h=new Uint8Array(o+u),d=h.length-1;for(let c=0;c<s;c++){let m=i[c];h[d--]=m&255,d>=o&&(h[d--]=m>>8)}return h}}),Kt=(e,t)=>{let n=Ze(t);return{encode(r){if($(r),r.length>jt)throw new Error("invalid length");return n.encode(e.encode(r))},decode(r){if(Q("baseN.decode",r),r.length>Yt)throw new Error("invalid length");return e.decode(n.decode(r))}}},Xt=Gt(58,zt);var qt=e=>Kt(Xt,e),Vt=qe(()=>qt("123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz"));var Zt=e=>{he(e);let t=e;return Dt(Wt(4,n=>t(t(n))),Vt)},Je=Zt,pe=Ze("qpzry9x8gf2tvdw0s3jn54khce6mua7l"),Jt=/^[\x21-\x60\x7b-\x7e]+$/;function Ge(e,t){for(let n=0;n<t.length;n++){let r=t.charCodeAt(n);if(r<33||r>126)throw new Error(`${e}: printable ASCII expected`)}}function Qt(e){let t=e.length,n=new Uint8Array(t);for(let r=0;r<t;r++){let o=e[r];if(o<0||o>=32)throw new Error(`alphabet.encode: invalid digit ${o}`);n[r]=o}return n}var Ke=[996825010,642813549,513874426,1027748829,705979059];function X(e){let t=e>>25,n=(e&33554431)<<5;for(let r=0;r<Ke.length;r++)(t>>r&1)===1&&(n^=Ke[r]);return n}function Xe(e,t,n=1){let r=e.length,o=1;for(let s=0;s<r;s++){let a=e.charCodeAt(s);if(a<33||a>126)throw new Error(`Invalid prefix (${e})`);o=X(o)^a>>5}o=X(o);for(let s=0;s<r;s++)o=X(o)^e.charCodeAt(s)&31;for(let s of t)o=X(o)^s;for(let s=0;s<6;s++)o=X(o);o^=n;let i=new Uint8Array(6);for(let s=0;s<6;s++)i[s]=o>>>5*(5-s)&31;return pe.encode(i)}function en(e){let t=e==="bech32"?1:734539939,n=$t(5),r=d=>{$(d);let c=d.length,m=new Array(Math.ceil(c*8/5)),f=0,p=0,b=0;for(let A=0;A<c;A++)for(f=f<<8|d[A],p+=8;p>=5;p-=5)m[b++]=f>>p-5&31;return p>0&&(m[b]=f<<5-p&31),m},o=d=>{$e("radix2.decode",d);let c=d.length,m=new Uint8Array(c);for(let f=0;f<c;f++){let p=d[f];if(p<0||p>=32)throw new Error(`convertRadix2: invalid word=${p}`);m[f]=p}return n.decode(m)},i=je(o);function s(d,c,m=90){Q("bech32.encode prefix",d),m!==!1&&ee(m,"limit"),Ve(c)&&(c=We(c)),$e("bech32.encode",c);let f=d.length;if(f===0)throw new TypeError(`Invalid prefix length ${f}`);let p=f+7+c.length;if(m!==!1&&p>m)throw new TypeError(`Length ${p} exceeds limit ${m}`);Ge("bech32.encode prefix",d);let b=d.toLowerCase(),A=Xe(b,c,t);return`${b}1${pe.encode(Qt(c))}${A}`}function a(d,c=90){Q("bech32.decode input",d),c!==!1&&ee(c,"limit");let m=d.length;if(m<8||c!==!1&&m>c)throw new TypeError(`invalid string length ${m}, expected (8..${c})`);let f=d.toLowerCase();if(d!==f&&!Jt.test(d))throw Ge("bech32.decode input",d),new Error("mixed-case string not allowed");let p=f.lastIndexOf("1");if(p===0||p===-1)throw new Error('invalid separator "1"');let b=f.slice(0,p),A=f.slice(p+1);if(A.length<6)throw new Error("invalid data length");let M=pe.decode(A),T=We(M,M.length-6),L=Xe(b,T,t);if(!A.endsWith(L))throw new Error(`Invalid checksum in ${d}`);return{prefix:b,words:T}}let l=je(a);function u(d,c=90){let{prefix:m,words:f}=a(d,c);return{prefix:m,words:f,bytes:o(f)}}function h(d,c){return s(d,r(c))}return{encode:s,decode:a,encodeFromBytes:h,decodeToBytes:u,decodeUnsafe:l,fromWords:o,fromWordsUnsafe:i,toWords:r}}var me=qe(()=>en("bech32"));var tn=e=>e/2**32|0,nn=e=>e>>>0;function Qe(e,t,n,r){let o=tn(n),i=nn(n);e.setUint32(t,r?i:o,r),e.setUint32(t+4,r?o:i,r)}function et(e){return e instanceof Uint8Array||ArrayBuffer.isView(e)&&e.constructor.name==="Uint8Array"&&"BYTES_PER_ELEMENT"in e&&e.BYTES_PER_ELEMENT===1}var ge=e=>e?`"${e}" `:"";function rn(e,t=""){if(typeof e!="number")throw new TypeError(ge(t)+"expected number, got "+typeof e);if(!Number.isSafeInteger(e)||e<0)throw new RangeError(ge(t)+"expected integer >= 0, got "+e);return e}function be(e,t,n=""){if(et(e)&&(t===void 0||e.length===t))return e;t!==void 0&&rn(t,"length");let r=et(e),o=t!==void 0?` of length ${t}`:"",i=r?`length=${e.length}`:`type=${typeof e}`,s=ge(n)+"expected Uint8Array"+o+", got "+i;throw r?new RangeError(s):new TypeError(s)}var on=(e,t)=>{if(e===null||typeof e!="object"||Array.isArray(e))throw new TypeError((t==="object"?"":`"${t}" `)+"expected object, got type="+typeof e)},tt=(e,t)=>{on(e,t);let n=Object.getPrototypeOf(e);if(n!==Object.prototype&&n!==null)throw new TypeError(`"${t}" expected plain object`);if(Object.hasOwn(e,"__proto__"))throw new TypeError(`"${t}.__proto__" is not allowed`)};function ye(e,t=!0){if(e.destroyed)throw new Error("hash was destroyed");if(t&&e.finished)throw new Error("digest() was already called")}function nt(e,t){be(e,void 0,"output");let n=t.outputLen;if(!(e.length>=n))throw new RangeError('"output" expected length >= '+n)}function xe(...e){for(let t=0;t<e.length;t++)e[t].fill(0)}function te(e){return new DataView(e.buffer,e.byteOffset,e.byteLength)}function B(e,t){return e<<32-t|e>>>t}function sn(e,t,n="opts"){return tt(e,"defaults"),t!==void 0&&tt(t,n),Object.assign(Object.create(null),e,t)}function rt(e,t={}){if(typeof e!="function")throw new TypeError('"hashCons" expected function, got type='+typeof e);t=sn({},t,"info");let n=(o,i)=>e(i).update(o).digest(),r=e(void 0);return n.outputLen=r.outputLen,n.blockLen=r.blockLen,n.canXOF=r.canXOF,n.create=o=>e(o),Object.assign(n,t),Object.freeze(n)}var ot=e=>({oid:Uint8Array.from([6,9,96,134,72,1,101,3,4,2,e])});function it(e,t,n){return e&t^~e&n}function st(e,t,n){return e&t^e&n^t&n}var ne=class{constructor(t,n,r,o){y(this,"blockLen");y(this,"outputLen");y(this,"canXOF",!1);y(this,"padOffset");y(this,"isLE");y(this,"buffer");y(this,"view");y(this,"finished",!1);y(this,"length",0);y(this,"pos",0);y(this,"destroyed",!1);this.blockLen=t,this.outputLen=n,this.padOffset=r,this.isLE=o,this.buffer=new Uint8Array(t),this.view=te(this.buffer)}update(t){ye(this),be(t);let{view:n,buffer:r,blockLen:o}=this,i=t.length,s=!1;for(let a=0;a<i;){let l=Math.min(o-this.pos,i-a);if(l===o){let u=te(t);for(;o<=i-a;a+=o)this.process(u,a);s=!0;continue}r.set(a===0&&l===i?t:t.subarray(a,a+l),this.pos),this.pos+=l,a+=l,this.pos===o&&(this.process(n,0),this.pos=0,s=!0)}return this.length+=t.length,s&&this.roundClean(),this}digestInto(t){ye(this),nt(t,this),this.finished=!0;let{buffer:n,view:r,blockLen:o,isLE:i}=this,{pos:s}=this;n[s++]=128,n.fill(0,s),this.padOffset>o-s&&(this.process(r,0),n.fill(0)),Qe(r,o-8,this.length*8,i),this.process(r,0),this.roundClean();let a=t===n?r:te(t),l=this.outputLen,u=l/4,h=this.get();if(l%4||u>h.length)throw new Error("invalid outputLen");for(let d=0;d<u;d++)a.setUint32(4*d,h[d],i)}digest(){let{buffer:t,outputLen:n}=this;this.digestInto(t);let r=t.slice(0,n);return this.destroy(),r}_cloneIntoMeta(t){let{buffer:n,length:r,finished:o,destroyed:i,pos:s}=this;return t.destroyed=i,t.finished=o,t.length=r,t.pos=s,s&&t.buffer.set(n),t}clone(){return this._cloneInto()}},at=Uint32Array.from([1779033703,3144134277,1013904242,2773480762,1359893119,2600822924,528734635,1541459225]);var an=Uint32Array.from([1116352408,1899447441,3049323471,3921009573,961987163,1508970993,2453635748,2870763221,3624381080,310598401,607225278,1426881987,1925078388,2162078206,2614888103,3248222580,3835390401,4022224774,264347078,604807628,770255983,1249150122,1555081692,1996064986,2554220882,2821834349,2952996808,3210313671,3336571891,3584528711,113926993,338241895,666307205,773529912,1294757372,1396182291,1695183700,1986661051,2177026350,2456956037,2730485921,2820302411,3259730800,3345764771,3516065817,3600352804,4094571909,275423344,430227734,506948616,659060556,883997877,958139571,1322822218,1537002063,1747873779,1955562222,2024104815,2227730452,2361852424,2428436474,2756734187,3204031479,3329325298]),U=new Uint32Array(64),we=class extends ne{constructor(n,r){super(64,n,8,!1);y(this,"A",0);y(this,"B",0);y(this,"C",0);y(this,"D",0);y(this,"E",0);y(this,"F",0);y(this,"G",0);y(this,"H",0);this.A=r[0]|0,this.B=r[1]|0,this.C=r[2]|0,this.D=r[3]|0,this.E=r[4]|0,this.F=r[5]|0,this.G=r[6]|0,this.H=r[7]|0}get(){let{A:n,B:r,C:o,D:i,E:s,F:a,G:l,H:u}=this;return[n,r,o,i,s,a,l,u]}set(n,r,o,i,s,a,l,u){this.A=n|0,this.B=r|0,this.C=o|0,this.D=i|0,this.E=s|0,this.F=a|0,this.G=l|0,this.H=u|0}_cloneInto(n){return(n||(n=new this.constructor)).set(...this.get()),this._cloneIntoMeta(n)}process(n,r){for(let c=0;c<16;c++,r+=4)U[c]=n.getUint32(r,!1);for(let c=16;c<64;c++){let m=U[c-15],f=U[c-2],p=B(m,7)^B(m,18)^m>>>3,b=B(f,17)^B(f,19)^f>>>10;U[c]=b+U[c-7]+p+U[c-16]|0}let{A:o,B:i,C:s,D:a,E:l,F:u,G:h,H:d}=this;for(let c=0;c<64;c++){let m=B(l,6)^B(l,11)^B(l,25),f=d+m+it(l,u,h)+an[c]+U[c]|0,b=(B(o,2)^B(o,13)^B(o,22))+st(o,i,s)|0;d=h,h=u,u=l,l=a+f|0,a=s,s=i,i=o,o=f+b|0}o=o+this.A|0,i=i+this.B|0,s=s+this.C|0,a=a+this.D|0,l=l+this.E|0,u=u+this.F|0,h=h+this.G|0,d=d+this.H|0,this.set(o,i,s,a,l,u,h,d)}roundClean(){xe(U)}destroy(){this.destroyed=!0,this.set(0,0,0,0,0,0,0,0),xe(this.buffer)}},Ee=class extends we{constructor(){super(32,at)}};var lt=rt(()=>new Ee,ot(1));var fr=new TextDecoder("utf-8",{fatal:!0});var wr=new RegExp(`^[a-z0-9](?:[a-z0-9]|-(?=[a-z0-9])){${2},${47}}$`);var Wr=Je(lt);function q(e){return{ok:!1,error:e}}function pn(){return{ok:!0}}function ct(e){let t=e.trim();if(!t)return q("Enter your Lightning Address in the format name@example.com, as shown by your wallet.");let n=t.toLowerCase();if(n.startsWith("lnurl1"))return q("This looks like an LNURL, not a Lightning Address. Enter the address from your wallet as name@example.com.");if(n.startsWith("lightning:"))return q("Remove the lightning: prefix and enter your Lightning Address as name@example.com.");if(t!==n&&t.includes("@"))return q("Lightning Addresses are usually lowercase. Try name@example.com instead.");let r=Ae(t);return r.ok?pn():r}function Ae(e){let t=e.trim(),n=q("This does not look like a valid Lightning Address. Enter it in the format name@example.com.");if(!t||t.length>320)return n;let r=t.split("@");if(r.length!==2)return n;let[o,i]=r;return!/^[a-zA-Z0-9._+-]{1,64}$/.test(o)||!/^[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(i)||i.startsWith("-")||i.endsWith("-")||i.includes("..")?n:{ok:!0,local:o,domain:i}}var hn=1023;function mn(e){let t=Ae(e);if(!t.ok)return null;let n=encodeURIComponent(t.local.toLowerCase());return`https://${t.domain.toLowerCase()}/.well-known/lnurlp/${n}`}function gn(e){let t=new TextEncoder().encode(e);return me.encode("lnurl",me.toWords(t),hn)}function dt(e){let t=mn(e);return t?`lightning:${gn(t).toUpperCase()}`:null}function V(e=typeof window>"u"?void 0:window.webln){return e}function ke(e){return typeof e?.enable=="function"&&typeof e.lnurl=="function"}function ut(e){let t=e instanceof Error?e.message:String(e??"");return/user rejected|user denied|cancelled|canceled|denied by user/i.test(t)}async function ft(e,t=V()){if(!ke(t))throw new Error("This browser wallet cannot pay a Lightning Address through WebLN.");await t.enable();let n=await t.lnurl(e.trim());if(n&&n.status==="ERROR")throw new Error(n.reason||"The wallet could not complete the request.")}var bn=2500,yn="Didn't open? Copy the address instead.";function Pe(e){switch(e){case"opened":return"Payment opened in your wallet.";case"cancelled":return"Payment cancelled.";case"wallet-error":case"unavailable":case"unconfirmed":return yn}}function xn(e,t){if(t.inFrame){t.clickAnchor(e);return}t.assign(e)}function wn(e,t){if(!ct(e).ok)return{kind:"invalid"};if(ke(t))return{kind:"webln"};let n=dt(e);return n?{kind:"lnurl",uri:n}:{kind:"invalid"}}function pt(e,t,n){if(e==="pagehide"){n?window.addEventListener(e,t):window.removeEventListener(e,t);return}n?document.addEventListener(e,t):document.removeEventListener(e,t)}function En(){return{assign:e=>{xn(e,{inFrame:window.self!==window.top,assign:t=>window.location.assign(t),clickAnchor:t=>{let n=document.createElement("a");n.href=t,n.target="_blank",n.rel="noopener noreferrer",n.style.display="none",document.body.append(n),n.click(),n.remove()}})},setTimeout:(e,t)=>window.setTimeout(e,t),clearTimeout:e=>window.clearTimeout(e),addEventListener:(e,t)=>pt(e,t,!0),removeEventListener:(e,t)=>pt(e,t,!1),visibilityState:()=>document.visibilityState}}function An(e,t=En(),n=bn){return new Promise(r=>{let o=!1,i=0,s=l=>{o||(o=!0,t.clearTimeout(i),t.removeEventListener("pagehide",a),r(l))},a=()=>s("opened");i=t.setTimeout(()=>{s(t.visibilityState()==="hidden"?"opened":"unhandled")},n),t.addEventListener("pagehide",a),t.assign(e)})}async function ht(e,t=V(),n=An){let r=wn(e,t);if(r.kind==="invalid")return{status:"unavailable"};if(r.kind==="webln")try{return await ft(e,t),{status:"opened"}}catch(i){return ut(i)?{status:"cancelled"}:{status:"wallet-error"}}return await n(r.uri)==="opened"?{status:"opened"}:{status:"unconfirmed"}}var W=(e=>(e[e.Border=-1]="Border",e[e.Data=0]="Data",e[e.Function=1]="Function",e[e.Position=2]="Position",e[e.Timing=3]="Timing",e[e.Alignment=4]="Alignment",e))(W||{}),kn=[0,1],bt=[1,0],yt=[2,3],xt=[3,2],Pn={L:kn,M:bt,Q:yt,H:xt},Ln=/^\d*$/,vn=/^[A-Z0-9 $%*+./:-]*$/,Le="0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ $%*+-./:",Ce=1,Te=40,mt=3,_n=3,re=40,Bn=10,wt=[[-1,7,10,15,20,26,18,20,24,30,18,20,24,26,30,22,24,28,30,28,28,28,28,30,30,26,28,30,30,30,30,30,30,30,30,30,30,30,30,30,30],[-1,10,16,26,18,24,16,18,22,22,26,30,22,22,24,24,28,28,26,26,26,26,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28],[-1,13,22,18,26,18,24,18,22,20,24,28,26,24,20,30,24,28,28,26,30,28,30,30,30,30,28,30,30,30,30,30,30,30,30,30,30,30,30,30,30],[-1,17,28,22,16,22,28,26,26,24,28,24,28,22,24,24,30,28,28,26,28,30,24,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30]],Et=[[-1,1,1,1,1,1,2,2,2,2,4,4,4,4,4,6,6,6,6,7,8,8,9,9,10,12,12,12,13,14,15,16,17,18,19,19,20,21,22,24,25],[-1,1,1,1,2,2,4,4,4,5,5,5,8,9,9,10,10,11,13,14,16,17,17,18,20,21,23,25,26,28,29,31,33,35,37,38,40,43,45,47,49],[-1,1,1,2,2,4,4,6,6,8,8,8,10,12,16,12,17,16,18,21,20,23,23,25,27,29,34,34,35,38,40,43,45,48,51,53,56,59,62,65,68],[-1,1,1,2,4,4,4,5,6,8,8,11,11,16,16,18,16,19,21,25,25,25,34,30,32,35,37,40,42,45,48,51,54,57,60,63,66,70,74,77,81]],ve=class{constructor(t,n,r,o){y(this,"size");y(this,"mask");y(this,"modules",[]);y(this,"types",[]);if(this.version=t,this.ecc=n,t<Ce||t>Te)throw new RangeError("Version value out of range");if(o<-1||o>7)throw new RangeError("Mask value out of range");this.size=t*4+17;let i=Array.from({length:this.size}).fill(!1);for(let a=0;a<this.size;a++)this.modules.push(i.slice()),this.types.push(i.map(()=>0));this.drawFunctionPatterns();let s=this.addEccAndInterleave(r);if(this.drawCodewords(s),o===-1){let a=1e9;for(let l=0;l<8;l++){this.applyMask(l),this.drawFormatBits(l);let u=this.getPenaltyScore();u<a&&(o=l,a=u),this.applyMask(l)}}this.mask=o,this.applyMask(o),this.drawFormatBits(o)}getModule(t,n){return t>=0&&t<this.size&&n>=0&&n<this.size&&this.modules[n][t]}drawFunctionPatterns(){for(let r=0;r<this.size;r++)this.setFunctionModule(6,r,r%2===0,W.Timing),this.setFunctionModule(r,6,r%2===0,W.Timing);this.drawFinderPattern(3,3),this.drawFinderPattern(this.size-4,3),this.drawFinderPattern(3,this.size-4);let t=this.getAlignmentPatternPositions(),n=t.length;for(let r=0;r<n;r++)for(let o=0;o<n;o++)r===0&&o===0||r===0&&o===n-1||r===n-1&&o===0||this.drawAlignmentPattern(t[r],t[o]);this.drawFormatBits(0),this.drawVersion()}drawFormatBits(t){let n=this.ecc[1]<<3|t,r=n;for(let i=0;i<10;i++)r=r<<1^(r>>>9)*1335;let o=(n<<10|r)^21522;for(let i=0;i<=5;i++)this.setFunctionModule(8,i,S(o,i));this.setFunctionModule(8,7,S(o,6)),this.setFunctionModule(8,8,S(o,7)),this.setFunctionModule(7,8,S(o,8));for(let i=9;i<15;i++)this.setFunctionModule(14-i,8,S(o,i));for(let i=0;i<8;i++)this.setFunctionModule(this.size-1-i,8,S(o,i));for(let i=8;i<15;i++)this.setFunctionModule(8,this.size-15+i,S(o,i));this.setFunctionModule(8,this.size-8,!0)}drawVersion(){if(this.version<7)return;let t=this.version;for(let r=0;r<12;r++)t=t<<1^(t>>>11)*7973;let n=this.version<<12|t;for(let r=0;r<18;r++){let o=S(n,r),i=this.size-11+r%3,s=Math.floor(r/3);this.setFunctionModule(i,s,o),this.setFunctionModule(s,i,o)}}drawFinderPattern(t,n){for(let r=-4;r<=4;r++)for(let o=-4;o<=4;o++){let i=Math.max(Math.abs(o),Math.abs(r)),s=t+o,a=n+r;s>=0&&s<this.size&&a>=0&&a<this.size&&this.setFunctionModule(s,a,i!==2&&i!==4,W.Position)}}drawAlignmentPattern(t,n){for(let r=-2;r<=2;r++)for(let o=-2;o<=2;o++)this.setFunctionModule(t+o,n+r,Math.max(Math.abs(o),Math.abs(r))!==1,W.Alignment)}setFunctionModule(t,n,r,o=W.Function){this.modules[n][t]=r,this.types[n][t]=o}addEccAndInterleave(t){let n=this.version,r=this.ecc;if(t.length!==oe(n,r))throw new RangeError("Invalid argument");let o=Et[r[0]][n],i=wt[r[0]][n],s=Math.floor(_e(n)/8),a=o-s%o,l=Math.floor(s/o),u=[],h=On(i);for(let c=0,m=0;c<o;c++){let f=t.slice(m,m+l-i+(c<a?0:1));m+=f.length;let p=Dn(f,h);c<a&&f.push(0),u.push(f.concat(p))}let d=[];for(let c=0;c<u[0].length;c++)u.forEach((m,f)=>{(c!==l-i||f>=a)&&d.push(m[c])});return d}drawCodewords(t){if(t.length!==Math.floor(_e(this.version)/8))throw new RangeError("Invalid argument");let n=0;for(let r=this.size-1;r>=1;r-=2){r===6&&(r=5);for(let o=0;o<this.size;o++)for(let i=0;i<2;i++){let s=r-i,l=(r+1&2)===0?this.size-1-o:o;!this.types[l][s]&&n<t.length*8&&(this.modules[l][s]=S(t[n>>>3],7-(n&7)),n++)}}}applyMask(t){if(t<0||t>7)throw new RangeError("Mask value out of range");for(let n=0;n<this.size;n++)for(let r=0;r<this.size;r++){let o;switch(t){case 0:o=(r+n)%2===0;break;case 1:o=n%2===0;break;case 2:o=r%3===0;break;case 3:o=(r+n)%3===0;break;case 4:o=(Math.floor(r/3)+Math.floor(n/2))%2===0;break;case 5:o=r*n%2+r*n%3===0;break;case 6:o=(r*n%2+r*n%3)%2===0;break;case 7:o=((r+n)%2+r*n%3)%2===0;break;default:throw new Error("Unreachable")}!this.types[n][r]&&o&&(this.modules[n][r]=!this.modules[n][r])}}getPenaltyScore(){let t=0;for(let i=0;i<this.size;i++){let s=!1,a=0,l=[0,0,0,0,0,0,0];for(let u=0;u<this.size;u++)this.modules[i][u]===s?(a++,a===5?t+=mt:a>5&&t++):(this.finderPenaltyAddHistory(a,l),s||(t+=this.finderPenaltyCountPatterns(l)*re),s=this.modules[i][u],a=1);t+=this.finderPenaltyTerminateAndCount(s,a,l)*re}for(let i=0;i<this.size;i++){let s=!1,a=0,l=[0,0,0,0,0,0,0];for(let u=0;u<this.size;u++)this.modules[u][i]===s?(a++,a===5?t+=mt:a>5&&t++):(this.finderPenaltyAddHistory(a,l),s||(t+=this.finderPenaltyCountPatterns(l)*re),s=this.modules[u][i],a=1);t+=this.finderPenaltyTerminateAndCount(s,a,l)*re}for(let i=0;i<this.size-1;i++)for(let s=0;s<this.size-1;s++){let a=this.modules[i][s];a===this.modules[i][s+1]&&a===this.modules[i+1][s]&&a===this.modules[i+1][s+1]&&(t+=_n)}let n=0;for(let i of this.modules)n=i.reduce((s,a)=>s+(a?1:0),n);let r=this.size*this.size,o=Math.ceil(Math.abs(n*20-r*10)/r)-1;return t+=o*Bn,t}getAlignmentPatternPositions(){if(this.version===1)return[];{let t=Math.floor(this.version/7)+2,n=this.version===32?26:Math.ceil((this.version*4+4)/(t*2-2))*2,r=[6];for(let o=this.size-7;r.length<t;o-=n)r.splice(1,0,o);return r}}finderPenaltyCountPatterns(t){let n=t[1],r=n>0&&t[2]===n&&t[3]===n*3&&t[4]===n&&t[5]===n;return(r&&t[0]>=n*4&&t[6]>=n?1:0)+(r&&t[6]>=n*4&&t[0]>=n?1:0)}finderPenaltyTerminateAndCount(t,n,r){return t&&(this.finderPenaltyAddHistory(n,r),n=0),n+=this.size,this.finderPenaltyAddHistory(n,r),this.finderPenaltyCountPatterns(r)}finderPenaltyAddHistory(t,n){n[0]===0&&(t+=this.size),n.pop(),n.unshift(t)}};function I(e,t,n){if(t<0||t>31||e>>>t)throw new RangeError("Value out of range");for(let r=t-1;r>=0;r--)n.push(e>>>r&1)}function S(e,t){return(e>>>t&1)!==0}var Z=class{constructor(t,n,r){if(this.mode=t,this.numChars=n,this.bitData=r,n<0)throw new RangeError("Invalid argument");this.bitData=r.slice()}getData(){return this.bitData.slice()}},Cn=[1,10,12,14],Tn=[2,9,11,13],Sn=[4,8,16,16];function At(e,t){return e[Math.floor((t+7)/17)+1]}function kt(e){let t=[];for(let n of e)I(n,8,t);return new Z(Sn,e.length,t)}function In(e){if(!Pt(e))throw new RangeError("String contains non-numeric characters");let t=[];for(let n=0;n<e.length;){let r=Math.min(e.length-n,3);I(Number.parseInt(e.substring(n,n+r),10),r*3+1,t),n+=r}return new Z(Cn,e.length,t)}function Mn(e){if(!Lt(e))throw new RangeError("String contains unencodable characters in alphanumeric mode");let t=[],n;for(n=0;n+2<=e.length;n+=2){let r=Le.indexOf(e.charAt(n))*45;r+=Le.indexOf(e.charAt(n+1)),I(r,11,t)}return n<e.length&&I(Le.indexOf(e.charAt(n)),6,t),new Z(Tn,e.length,t)}function Rn(e){return e===""?[]:Pt(e)?[In(e)]:Lt(e)?[Mn(e)]:[kt(Un(e))]}function Pt(e){return Ln.test(e)}function Lt(e){return vn.test(e)}function Nn(e,t){let n=0;for(let r of e){let o=At(r.mode,t);if(r.numChars>=1<<o)return Number.POSITIVE_INFINITY;n+=4+o+r.bitData.length}return n}function Un(e){e=encodeURI(e);let t=[];for(let n=0;n<e.length;n++)e.charAt(n)!=="%"?t.push(e.charCodeAt(n)):(t.push(Number.parseInt(e.substring(n+1,n+3),16)),n+=2);return t}function _e(e){if(e<Ce||e>Te)throw new RangeError("Version number out of range");let t=(16*e+128)*e+64;if(e>=2){let n=Math.floor(e/7)+2;t-=(25*n-10)*n-55,e>=7&&(t-=36)}return t}function oe(e,t){return Math.floor(_e(e)/8)-wt[t[0]][e]*Et[t[0]][e]}function On(e){if(e<1||e>255)throw new RangeError("Degree out of range");let t=[];for(let r=0;r<e-1;r++)t.push(0);t.push(1);let n=1;for(let r=0;r<e;r++){for(let o=0;o<t.length;o++)t[o]=Be(t[o],n),o+1<t.length&&(t[o]^=t[o+1]);n=Be(n,2)}return t}function Dn(e,t){let n=t.map(r=>0);for(let r of e){let o=r^n.shift();n.push(0),t.forEach((i,s)=>n[s]^=Be(i,o))}return n}function Be(e,t){if(e>>>8||t>>>8)throw new RangeError("Byte out of range");let n=0;for(let r=7;r>=0;r--)n=n<<1^(n>>>7)*285,n^=(t>>>r&1)*e;return n}function Fn(e,t,n=1,r=40,o=-1,i=!0){if(!(Ce<=n&&n<=r&&r<=Te)||o<-1||o>7)throw new RangeError("Invalid value");let s,a;for(s=n;;s++){let d=oe(s,t)*8,c=Nn(e,s);if(c<=d){a=c;break}if(s>=r)throw new RangeError("Data too long")}for(let d of[bt,yt,xt])i&&a<=oe(s,d)*8&&(t=d);let l=[];for(let d of e){I(d.mode[0],4,l),I(d.numChars,At(d.mode,s),l);for(let c of d.getData())l.push(c)}let u=oe(s,t)*8;I(0,Math.min(4,u-l.length),l),I(0,(8-l.length%8)%8,l);for(let d=236;l.length<u;d^=253)I(d,8,l);let h=Array.from({length:Math.ceil(l.length/8)},()=>0);return l.forEach((d,c)=>h[c>>>3]|=d<<7-(c&7)),new ve(s,t,h,o)}function Hn(e,t){let{ecc:n="L",boostEcc:r=!1,minVersion:o=1,maxVersion:i=40,maskPattern:s=-1,border:a=1}=t||{},l=typeof e=="string"?Rn(e):Array.isArray(e)?[kt(e)]:void 0;if(!l)throw new Error(`uqr only supports encoding string and binary data, but got: ${typeof e}`);let u=Fn(l,Pn[n],o,i,s,r),h=$n({version:u.version,maskPattern:u.mask,size:u.size,data:u.modules,types:u.types},a);return t?.invert&&(h.data=h.data.map(d=>d.map(c=>!c))),t?.onEncoded?.(h),h}function $n(e,t=1){if(!t)return e;let{size:n}=e,r=n+t*2;e.size=r,e.data.forEach(i=>{for(let s=0;s<t;s++)i.unshift(!1),i.push(!1)});for(let i=0;i<t;i++)e.data.unshift(Array.from({length:r},s=>!1)),e.data.push(Array.from({length:r},s=>!1));let o=W.Border;e.types.forEach(i=>{for(let s=0;s<t;s++)i.unshift(o),i.push(o)});for(let i=0;i<t;i++)e.types.unshift(Array.from({length:r},s=>o)),e.types.push(Array.from({length:r},s=>o));return e}function gt(e){return e.replace(/&/g,"&amp;").replace(/"/g,"&quot;").replace(/</g,"&lt;").replace(/>/g,"&gt;")}function vt(e,t={}){let n=Hn(e,t),{pixelSize:r=10,whiteColor:o="white",blackColor:i="black"}=t,s=n.size*r,a=n.size*r,l=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${a} ${s}">`,u=[];for(let h=0;h<n.size;h++)for(let d=0;d<n.size;d++){let c=d*r,m=h*r;n.data[h][d]&&u.push(`M${c},${m}h${r}v${r}h-${r}z`)}return l+=`<rect fill="${gt(o)}" width="${a}" height="${s}"/>`,l+=`<path fill="${gt(i)}" d="${u.join("")}"/>`,l+="</svg>",l}function _t(e){return vt(e,{ecc:"M",border:1})}var Bt=`
:host {
  display: block;
  width: 100%;
  max-width: 42rem;
  box-sizing: border-box;
  color: inherit;
  font-family: inherit;
  /* Do not inherit host font-size \u2014 Ghost/CMS themes often use ~1.6rem body text,
     which makes rem-adjacent controls and spacing feel broken. */
  font-size: 16px;
  line-height: 1.5;
  color-scheme: inherit;
  -webkit-text-size-adjust: 100%;
}

*, *::before, *::after {
  box-sizing: border-box;
}

.bdp-root {
  display: grid;
  gap: 1.25rem;
  padding: 0.25rem 0;
  color: inherit;
  font-family: inherit;
}

.bdp-header {
  display: grid;
  gap: 0.75rem;
}

.bdp-title {
  margin: 0;
  font-size: 1.5rem;
  font-weight: 500;
  letter-spacing: -0.02em;
  line-height: 1.25;
}

.bdp-description {
  margin: 0;
  white-space: pre-wrap;
  opacity: 0.72;
}

.bdp-section-title {
  margin: 0;
  font-size: 1.125rem;
  font-weight: 500;
}

.bdp-links {
  display: grid;
  gap: 0.5rem;
  list-style: none;
  margin: 0;
  padding: 0;
}

.bdp-links a {
  display: grid;
  gap: 0.125rem;
  color: inherit;
  text-decoration: none;
  padding: 0.35rem 0;
}

.bdp-links a:hover .bdp-link-label {
  text-decoration: underline;
}

.bdp-link-label {
  font-size: 0.875rem;
  font-weight: 500;
}

.bdp-link-domain {
  font-size: 0.75rem;
  opacity: 0.65;
}

.bdp-methods {
  display: grid;
  gap: 1rem;
}

.bdp-card {
  border: 1px solid color-mix(in srgb, currentColor 22%, transparent);
  border-radius: 0.75rem;
  padding: 1rem;
  display: grid;
  gap: 0.85rem;
  background: color-mix(in srgb, currentColor 5%, transparent);
}

.bdp-card-title {
  margin: 0;
  font-size: 1.05rem;
  font-weight: 500;
}

.bdp-badges {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
}

.bdp-badge {
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  font-family: ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, sans-serif;
  font-size: 0.75rem;
  line-height: 1;
  padding: 0.35rem 0.55rem;
  border-radius: 0.4rem;
  border: 1px solid color-mix(in srgb, currentColor 18%, transparent);
  background: color-mix(in srgb, currentColor 8%, transparent);
}

.bdp-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 0.25rem;
  padding: 0.2rem;
  border-radius: 0.55rem;
  background: color-mix(in srgb, currentColor 10%, transparent);
  width: fit-content;
  max-width: 100%;
}

.bdp-tab {
  appearance: none;
  border: 0;
  background: transparent;
  color: inherit;
  font-family: ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, sans-serif;
  font-size: 0.8rem;
  font-weight: 500;
  line-height: 1.2;
  padding: 0.4rem 0.65rem;
  border-radius: 0.4rem;
  cursor: pointer;
  opacity: 0.7;
}

.bdp-tab[aria-selected="true"] {
  opacity: 1;
  background: color-mix(in srgb, currentColor 14%, transparent);
}

.bdp-output {
  display: grid;
  gap: 0.85rem 1.25rem;
  justify-items: start;
  align-items: start;
}

@media (min-width: 28rem) {
  .bdp-output {
    grid-template-columns: auto minmax(0, 1fr);
  }

  /* Only when QR is a direct grid child (BOLT12 / single-value). BIP47 dual
     mode nests QR inside .bdp-qr-column so this must not apply there. */
  .bdp-output > .bdp-qr {
    grid-row: 1 / span 3;
  }
}

.bdp-qr-column {
  display: grid;
  gap: 0.5rem;
  justify-items: start;
  max-width: 100%;
}

.bdp-text-column {
  display: grid;
  gap: 0.85rem;
  min-width: 0;
  width: 100%;
}

.bdp-paynym-row {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  min-width: 0;
  width: 100%;
}

.bdp-value-field {
  padding: 0.45rem 0.6rem;
  border-radius: 0.5rem;
  border: 1px solid color-mix(in srgb, currentColor 16%, transparent);
  background: color-mix(in srgb, currentColor 6%, transparent);
}

.bdp-paynym-row .bdp-value {
  flex: 1 1 auto;
  min-width: 0;
}

.bdp-paynym-avatar-link {
  display: block;
  flex-shrink: 0;
  border-radius: 9999px;
  outline: none;
}

.bdp-paynym-avatar-link:focus-visible {
  box-shadow: 0 0 0 3px color-mix(in srgb, currentColor 35%, transparent);
}

.bdp-paynym-avatar-link:hover {
  opacity: 0.9;
}

.bdp-paynym-avatar {
  display: block;
  width: 40px;
  height: 40px;
  border-radius: 9999px;
  object-fit: cover;
  border: 1px solid color-mix(in srgb, currentColor 18%, transparent);
  background: color-mix(in srgb, currentColor 8%, transparent);
  flex-shrink: 0;
}

.bdp-qr {
  width: 168px;
  max-width: 100%;
  aspect-ratio: 1;
  border-radius: 0.5rem;
  overflow: hidden;
  background: #fff;
  color-scheme: only light;
  padding: 0.5rem;
  border: 1px solid color-mix(in srgb, currentColor 16%, transparent);
}

.bdp-qr svg {
  width: 100%;
  height: 100%;
  display: block;
}

.bdp-value {
  margin: 0;
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 0.85rem;
  word-break: break-all;
  max-width: 100%;
}

.bdp-value.is-collapsed {
  overflow: hidden;
  white-space: nowrap;
  text-overflow: clip;
}

.bdp-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  align-items: center;
}

.bdp-btn {
  appearance: none;
  border: 1px solid color-mix(in srgb, currentColor 24%, transparent);
  background: color-mix(in srgb, currentColor 8%, transparent);
  color: inherit;
  font-family: ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, sans-serif;
  font-size: 0.875rem;
  font-weight: 500;
  line-height: 1.2;
  min-height: 2.5rem;
  min-width: 5.5rem;
  padding: 0.45rem 0.85rem;
  border-radius: 0.55rem;
  cursor: pointer;
}

.bdp-btn:hover {
  background: color-mix(in srgb, currentColor 14%, transparent);
}

.bdp-btn:focus-visible {
  outline: 2px solid currentColor;
  outline-offset: 2px;
}

.bdp-btn:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

.bdp-status {
  margin: 0;
  width: 100%;
  font-size: 0.85rem;
  opacity: 0.75;
}

.bdp-details {
  font-family: ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, sans-serif;
}

.bdp-details summary {
  cursor: pointer;
  font-size: 0.875rem;
  font-weight: 500;
  list-style: none;
}

.bdp-details summary::-webkit-details-marker {
  display: none;
}

.bdp-facts {
  display: grid;
  gap: 0.65rem;
  margin-top: 0.75rem;
  font-size: 0.875rem;
}

.bdp-facts-grid {
  display: grid;
  gap: 0.4rem;
  grid-template-columns: repeat(auto-fit, minmax(9rem, 1fr));
}

.bdp-muted {
  opacity: 0.7;
}

.bdp-disclaimer {
  margin: 0;
  font-size: 0.75rem;
  opacity: 0.65;
}

.bdp-full-page {
  font-size: 0.875rem;
}

.bdp-full-page a {
  color: inherit;
}

.bdp-empty {
  margin: 0;
  font-size: 0.875rem;
  opacity: 0.7;
}
`;function Ct(e,t){if(t<1||e.length<=t)return e;let n=t-1;if(n<2)return`${e.slice(0,Math.max(n,0))}\u2026`;let r=Math.ceil(n/2),o=Math.floor(n/2);return`${e.slice(0,r)}\u2026${e.slice(e.length-o)}`}var Wn=28;function C(e){return e.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}function Tt(e,t,n,r=40){let o=document.createElement("img");if(o.className="bdp-paynym-avatar",o.referrerPolicy="no-referrer",o.alt=t,o.width=r,o.height=r,o.decoding="async",o.src=e,!n)return o.addEventListener("error",()=>o.remove()),o;let i=document.createElement("a");return i.className="bdp-paynym-avatar-link",i.href=n,i.target="_blank",i.rel="noopener noreferrer",i.append(o),o.addEventListener("error",()=>i.remove()),i}function zn(e){try{return new URL(e).hostname.replace(/^www\./,"")}catch{return e}}function jn(e){return Fe[e]}function St(e){let t="\u25CF".repeat(e),n="\u25CB".repeat(Math.max(0,4-e));return`${t}${n}`}var D,z,G,F,j,Y,E,Se,O,It,ie=class extends HTMLElement{constructor(){super();R(this,E);R(this,D);R(this,z,null);R(this,G,new Map);R(this,F,new Set);R(this,j,new Map);R(this,Y,new Set);K(this,D,this.attachShadow({mode:"open"}))}static get observedAttributes(){return["data"]}connectedCallback(){_(this,E,Se).call(this),_(this,E,O).call(this)}attributeChangedCallback(n){n==="data"&&(_(this,E,Se).call(this),_(this,E,O).call(this))}};D=new WeakMap,z=new WeakMap,G=new WeakMap,F=new WeakMap,j=new WeakMap,Y=new WeakMap,E=new WeakSet,Se=function(){let n=this.getAttribute("data");if(!n){K(this,z,null);return}try{K(this,z,De(n))}catch{K(this,z,null)}},O=function(){let n=x(this,z);x(this,D).innerHTML="";let r=document.createElement("style");r.textContent=Bt,x(this,D).append(r);let o=document.createElement("div");if(o.className="bdp-root",o.setAttribute("part","root"),!n){o.innerHTML='<p class="bdp-empty">Unable to load donation embed.</p>',x(this,D).append(o);return}if(n.title||n.description){let a=document.createElement("header");if(a.className="bdp-header",n.title){let l=document.createElement("h2");l.className="bdp-title",l.textContent=n.title,a.append(l)}if(n.description){let l=document.createElement("p");l.className="bdp-description",l.textContent=n.description,a.append(l)}o.append(a)}if(n.links&&n.links.length>0){let a=document.createElement("section");a.innerHTML='<h3 class="bdp-section-title">Find me elsewhere</h3>';let l=document.createElement("ul");l.className="bdp-links";for(let u of n.links){let h=document.createElement("li");h.innerHTML=`<a href="${C(u.url)}" target="_blank" rel="noopener noreferrer"><span class="bdp-link-label">${C(u.label)}</span><span class="bdp-link-domain">${C(zn(u.url))}</span></a>`,l.append(h)}a.append(l),o.append(a)}if(n.methods.length===0)o.innerHTML+='<p class="bdp-empty">No payment methods in this embed.</p>';else{let a=document.createElement("section");a.innerHTML='<h3 class="bdp-section-title">Payment methods</h3>';let l=document.createElement("div");l.className="bdp-methods",n.methods.forEach((u,h)=>{l.append(_(this,E,It).call(this,u,h))}),a.append(l),o.append(a)}let i=document.createElement("p");i.className="bdp-disclaimer",i.textContent=Ue,o.append(i);let s=document.createElement("p");if(s.className="bdp-disclaimer",s.textContent=Oe,o.append(s),n.viewFullPageUrl){let a=document.createElement("p");a.className="bdp-full-page",a.innerHTML=`<a href="${C(n.viewFullPageUrl)}" target="_blank" rel="noopener noreferrer">View full donation page</a>`,o.append(a)}x(this,D).append(o)},It=function(n,r){let o=jn(n.id),i=`${n.id}-${r}`,s=!!n.rawOffer,a=n.id==="bip47"&&s,l=x(this,G).get(i)??"primary",u=s&&l==="raw"&&n.rawOffer?n.rawOffer:n.value,h=a&&n.rawOffer?n.rawOffer:u,d=x(this,F).has(i),c=d?u:Ct(u,Wn),m=c!==u,f=document.createElement("article");f.className="bdp-card";let p=document.createElement("h4");p.className="bdp-card-title",p.textContent=o.name,f.append(p);let b=document.createElement("div");b.className="bdp-badges",b.innerHTML=`<span class="bdp-badge">${C(o.network)}</span>${o.recommended?'<span class="bdp-badge">Recommended</span>':""}`,f.append(b),s&&(g=>{if(!s)return;let P=document.createElement("div");P.className="bdp-tabs",P.setAttribute("role","tablist");let w=document.createElement("button");w.type="button",w.className="bdp-tab",w.setAttribute("role","tab"),w.setAttribute("aria-selected",String(l==="primary")),w.textContent=a?"PayNym":"BOLT 12 address",w.addEventListener("click",()=>{x(this,G).set(i,"primary"),x(this,F).delete(i),_(this,E,O).call(this)});let k=document.createElement("button");k.type="button",k.className="bdp-tab",k.setAttribute("role","tab"),k.setAttribute("aria-selected",String(l==="raw")),k.textContent=a?"Payment code":"Raw offer",k.addEventListener("click",()=>{x(this,G).set(i,"raw"),x(this,F).delete(i),_(this,E,O).call(this)}),P.append(w,k),g.append(P)})(f);let M=document.createElement("div");M.className="bdp-output";let T=document.createElement("div");T.className="bdp-qr",T.setAttribute("aria-hidden","true"),T.innerHTML=_t(h);let L=document.createElement("p");L.className=`bdp-value${d?"":" is-collapsed"}`,L.textContent=c,L.title=u;let v=document.createElement("div");v.className="bdp-actions";let H=document.createElement("button");if(H.type="button",H.className="bdp-btn",H.textContent="Copy",H.addEventListener("click",async()=>{await Ne(u)&&(H.textContent="Copied",window.setTimeout(()=>{H.textContent="Copy"},1500))}),v.append(H),m||d){let g=document.createElement("button");g.type="button",g.className="bdp-btn",g.textContent=d?"Show less":"Show full",g.addEventListener("click",()=>{d?x(this,F).delete(i):x(this,F).add(i),_(this,E,O).call(this)}),v.append(g)}if(n.id==="lightning"){let g=document.createElement("button");g.type="button",g.className="bdp-btn",g.textContent="Pay with wallet",g.setAttribute("aria-label","Pay with Lightning wallet");let P=x(this,Y).has(i);g.disabled=P,g.addEventListener("click",async()=>{if(!x(this,Y).has(i)){x(this,Y).add(i),x(this,j).set(i,"Opening wallet\u2026"),_(this,E,O).call(this);try{let w=await ht(n.value,V());x(this,j).set(i,Pe(w.status))}catch{x(this,j).set(i,Pe("unconfirmed"))}finally{x(this,Y).delete(i),_(this,E,O).call(this)}}}),v.append(g)}let Me=x(this,j).get(i);if(Me){let g=document.createElement("p");g.className="bdp-status",g.setAttribute("role","status"),g.textContent=Me,v.append(g)}if(a){let g=document.createElement("div");g.className="bdp-qr-column",g.append(T);let P=document.createElement("p");P.className="bdp-status",P.textContent="QR uses BIP47 payment code",g.append(P);let w=document.createElement("div");if(w.className="bdp-text-column",l==="primary"&&n.rawOffer){let k=de(n.rawOffer,N),Mt=ue(n.value,N);if(k){let ae=document.createElement("div");ae.className="bdp-paynym-row bdp-value-field",ae.append(Tt(k,`PayNym avatar for ${n.value}`,Mt),L),w.append(ae,v)}else w.append(L,v)}else w.append(L,v);M.append(g,w)}else if(n.id==="bip47"){let g=document.createElement("div");g.className="bdp-text-column";let P=de(n.value,N),w=ue(n.value,N);if(P){let k=document.createElement("div");k.className="bdp-paynym-row bdp-value-field",k.append(Tt(P,"PayNym avatar for this BIP47 payment code",w),L),g.append(k,v)}else g.append(L,v);M.append(T,g)}else M.append(T,L,v);f.append(M);let se=document.createElement("details");return se.className="bdp-details",se.innerHTML=`
      <summary>About this payment method</summary>
      <div class="bdp-facts">
        <div class="bdp-facts-grid">
          <div><span class="bdp-muted">Privacy</span> ${St(o.privacy)}</div>
          <div><span class="bdp-muted">Compatibility</span> ${St(o.compatibility)}</div>
          <div><span class="bdp-muted">Fees</span> ${C(o.fees)}</div>
          <div><span class="bdp-muted">Speed</span> ${C(o.speed)}</div>
        </div>
        <p><strong>Strengths:</strong> <span class="bdp-muted">${C(o.strengths)}</span></p>
        <p><strong>Limitations:</strong> <span class="bdp-muted">${C(o.limitations)}</span></p>
        <p><span class="bdp-muted">Recommended wallets:</span> ${C(o.wallets.mobile)} \xB7 ${C(o.wallets.desktop)}</p>
      </div>
    `,f.append(se),f};function Ie(e=J){typeof customElements>"u"||customElements.get(e)||customElements.define(e,ie)}Ie(J);})();
