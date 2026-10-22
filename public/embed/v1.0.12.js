"use strict";(()=>{var Ot=Object.defineProperty;var Ne=e=>{throw TypeError(e)};var Ft=(e,t,n)=>t in e?Ot(e,t,{enumerable:!0,configurable:!0,writable:!0,value:n}):e[t]=n;var y=(e,t,n)=>Ft(e,typeof t!="symbol"?t+"":t,n),ce=(e,t,n)=>t.has(e)||Ne("Cannot "+n);var x=(e,t,n)=>(ce(e,t,"read from private field"),n?n.call(e):t.get(e)),D=(e,t,n)=>t.has(e)?Ne("Cannot add the same private member more than once"):t instanceof WeakSet?t.add(e):t.set(e,n),V=(e,t,n,r)=>(ce(e,t,"write to private field"),r?r.call(e,n):t.set(e,n),n),C=(e,t,n)=>(ce(e,t,"access private method"),n);var Z="bitcoin-donation-page-v1-0-12";async function Ue(e){try{if(typeof navigator<"u"&&navigator.clipboard?.writeText)return await navigator.clipboard.writeText(e),!0}catch{}try{if(typeof document>"u")return!1;let t=document.createElement("textarea");t.value=e,t.setAttribute("readonly",""),t.style.position="fixed",t.style.left="-9999px",document.body.append(t),t.select();let n=document.execCommand("copy");return t.remove(),n}catch{return!1}}var Oe="These payment methods can improve payment privacy compared with repeatedly publishing a traditional Bitcoin address, but they do not make you anonymous.",Fe="The page creator is responsible for keeping the payment information up to date. If you are unsure, consider confirming the details with them before sending a payment.";var er=1440*60*1e3;function Ht(e){let t=e.replace(/-/g,"+").replace(/_/g,"/"),n=(4-t.length%4)%4,r=t+"=".repeat(n);if(typeof atob=="function"){let o=atob(r),i=new Uint8Array(o.length);for(let s=0;s<o.length;s+=1)i[s]=o.charCodeAt(s);return i}return new Uint8Array(Buffer.from(r,"base64"))}function He(e){let t=new TextDecoder().decode(Ht(e.trim())),n=JSON.parse(t);if(n?.v!==1||!Array.isArray(n.methods))throw new Error("Invalid embed snapshot");return n}var $t=["January","February","March","April","May","June","July","August","September","October","November","December"];function de(e){return`${$t[e.getUTCMonth()]} ${e.getUTCDate()}, ${e.getUTCFullYear()}`}function Q(e){return e?`Payment details last confirmed by the creator: ${de(e)}.`:"The creator has not recorded a payment-details confirmation date for this page."}function $e(e){let t=new URL(`https://www.youtube.com/watch?v=${e.id}`);return e.startSeconds!=null&&e.startSeconds>0&&t.searchParams.set("t",`${e.startSeconds}s`),t.toString()}var We={lightning:{id:"lightning",name:"Lightning Address",network:"Lightning",privacy:3,compatibility:4,fees:"Very low",speed:"Instant",recommendedVideo:{id:"3yQUhHdjNuc",title:"Wallet of Satoshi Made Simple: Send Bitcoin Fast, Even If You\u2019re New!",duration:"1:06:46"},strengths:"Human-readable and easy to share. Fast payments with very low fees.",limitations:"Payments can fail if the receiver does not have enough inbound Lightning liquidity. Usually depends on a domain or service provider.",expectedFormat:"name@example.com",placeholder:"you@example.com",inputLabel:"Lightning Address"},bolt12:{id:"bolt12",name:"Human Readable Address (BIP353)",network:"Lightning",privacy:4,compatibility:2,fees:"Very low",speed:"Instant",recommendedVideo:{id:"TpwnoPUyumA",title:"Phoenix BITCOIN Wallet: Lightning Self Custody MADE EASY! FULL TUTORIAL 2025",duration:"1:09:17"},strengths:"Reusable Lightning payment method with strong privacy properties. Can be shared as a BIP 353 human-readable address or a raw offer. Generates a fresh invoice for each payment.",limitations:"Payments can fail if the receiver does not have enough inbound Lightning liquidity.",expectedFormat:"A BOLT 12 offer, usually starting with lno1",placeholder:"lno1...",inputLabel:"BOLT 12 Offer"},silent:{id:"silent",name:"Silent Payments",network:"On-chain",privacy:4,compatibility:2,fees:"Network fee",speed:"Confirmation-based",recommendedVideo:{id:"QAGUyK9ArUQ",title:"Bitcoin Silent Payments: Sparrow, BlueWallet & Cake Wallet Tutorial",duration:"15:21"},strengths:"Reusable on-chain identifier that generates a unique destination for every payment. No interaction with the receiver is required.",limitations:"Receiving requires blockchain scanning, which can increase wallet resource requirements.",expectedFormat:"A BIP352 Silent Payment address starting with sp1",placeholder:"sp1...",inputLabel:"Silent Payments address"},bip47:{id:"bip47",name:"PayNym (BIP47)",network:"On-chain",privacy:4,compatibility:1,fees:"Higher initially",speed:"Confirmation-based",recommendedVideo:{id:"ppZ9cPvGTVU",title:"Unlock Sparrow Bitcoin Wallet\u2019s Hidden Power: Advanced Features Tutorial",duration:"1:08:30",startSeconds:2645},strengths:"Reusable payment code that generates unique addresses between sender and receiver. Can be shared as a PayNym or a raw BIP47 payment code.",limitations:"Requires an initial notification transaction, adding an extra on-chain transaction and fee.",expectedFormat:"A PayNym like +example123, or a BIP47 payment code starting with PM8T",placeholder:"PM8T...",inputLabel:"BIP47 payment code"}};var N="https://paynym.rs";function ue(e){let t=e?.trim();if(t)return t.replace(/\/$/,"")}function ze(){return ue(process.env.NEXT_PUBLIC_PAYNYM_API_BASE_URL)??N}function fe(e,t=ze()){let n=e.trim();return n?`${ue(t)||N}/${encodeURIComponent(n)}/avatar`:null}function pe(e,t=ze()){let n=e.trim();return n?`${ue(t)||N}/${encodeURIComponent(n).replace(/%2B/gi,"+")}`:null}var Ze=e=>Object.freeze(e());function Qe(e){return e instanceof Uint8Array||ArrayBuffer.isView(e)&&e.constructor.name==="Uint8Array"&&"BYTES_PER_ELEMENT"in e&&e.BYTES_PER_ELEMENT===1}function $(e){if(!Qe(e))throw new TypeError("Uint8Array expected")}function Wt(e,t){return Array.isArray(t)?t.length===0?!0:e?t.every(n=>typeof n=="string"):t.every(n=>Number.isSafeInteger(n)):!1}function ge(e){if(typeof e!="function")throw new TypeError("function expected");return!0}function ee(e,t){if(typeof t!="string")throw new TypeError(`${e}: string expected`);return!0}function te(e,t="number"){if(typeof e!="number")throw new TypeError(`${t}: expected number, got ${typeof e}`);if(!Number.isSafeInteger(e))throw new RangeError(`${t}: expected safe integer, got ${e}`)}function Ye(e,t){if(!Wt(!1,t))throw new TypeError(`${e}: array of numbers expected`)}function zt(...e){let t=i=>i,n=(i,s)=>l=>i(s(l)),r=e.map(i=>i.encode).reduceRight(n,t),o=e.map(i=>i.decode).reduce(n,t);return{encode:r,decode:o}}var Yt=(()=>{let e=[];for(let t=0;t<40;t++)e.push(2**t);return e})();function je(e,t=e.length){let n=new Array(t);for(let r=0;r<t;r++)n[r]=e[r];return n}var Ge=(()=>{try{let e=new TextDecoder;return e.decode(Uint8Array.of(65,48,43,127))==="A0+\x7F"?e:void 0}catch{return}})(),he=8192;function jt(e){let t=e.length;if(Ge!==void 0&&t>=12)return Ge.decode(e);if(t<=he)return String.fromCharCode.apply(null,e);let n="";for(let r=0;r<t;r+=he)n+=String.fromCharCode.apply(null,e.subarray(r,r+he));return n}function Gt(e){if(te(e),e<=0||e>8)throw new RangeError("radix2: bits should be in (0..8]");let t=Yt[e]-1;return{encode:n=>{$(n);let r=n.length,o=new Uint8Array(Math.ceil(r*8/e)),i=0,s=0,l=0;for(let a=0;a<r;)for(a+2<r?(i=i<<24|n[a]<<16|n[a+1]<<8|n[a+2],s+=24,a+=3):(i=(i<<8|n[a])&65535,s+=8,a++);s-=e,o[l++]=i>>s&t,!(s<e););return s>0&&(o[l]=i<<e-s&t),o},decode:n=>{let r=n.length,o=new Uint8Array(Math.floor(r*e/8)),i=0,s=0,l=0;for(let a=0;a<r;a++)for(i=(i<<e|n[a])&65535,s+=e;s>=8;s-=8)o[l++]=i>>s-8&255;if(i=i<<8-s&255,s>=e)throw new Error("Excess padding");if(i>0)throw new Error(`Non-zero padding: ${i}`);return o}}}function et(e,t){let n=e.length;if(n>128)throw new Error("alphabet: max 128 letters");let r=new Uint8Array(n),o=new Int8Array(128).fill(-1);for(let i=0;i<n;i++){let s=e.charCodeAt(i);if(e.codePointAt(i)!==s||s>127)throw new Error("alphabet: single-char ASCII letters only");r[i]=s,o[s]=i}if(t!==void 0)for(let i of Object.keys(t)){let s=i.charCodeAt(0),l=o[t[i].charCodeAt(0)];if(i.length!==1||s>127||l===void 0||l===-1)throw new Error(`alphabet: invalid alias ${i}`);o[s]=l}return{encode:i=>{let s=new Uint8Array(i.length);for(let l=0;l<i.length;l++){let a=i[l],c=r[a];if(c===void 0)throw new Error(`alphabet.encode: invalid digit ${a}`);s[l]=c}return jt(s)},decode:i=>{ee("decode",i);let s=i.length,l=new Uint8Array(s);for(let a=0;a<s;a++){let c=i.charCodeAt(a),p=c<128?o[c]:-1;if(p===-1)throw new Error(`Unknown letter "${i[a]}". Allowed: ${e}`);l[a]=p}return l}}}function Ve(e){return ge(e),function(...t){try{return e.apply(null,t)}catch{}}}function Vt(e,t){if(te(e),e<=0)throw new RangeError(`checksum length must be positive: ${e}`);ge(t);let n=t;return{encode(r){$(r);let o=n(r).slice(0,e),i=new Uint8Array(r.length+e);return i.set(r),i.set(o,r.length),i},decode(r){$(r);let o=r.slice(0,-e),i=r.slice(-e),s=n(o).slice(0,e);for(let l=0;l<e;l++)if(s[l]!==i[l])throw new Error("Invalid checksum");return o}}}var Kt=656356768;var Ke=65536,Xt=2048,qt=4096,Jt=(e,t)=>({encode:n=>{$(n);let r=n.length;if(r===0)return new Uint8Array(0);if(r>=Ke)throw new Error("invalid length");let o=0;for(;o<r-1&&n[o]===0;)o++;let i=Math.ceil(r/2),s=new Uint16Array(i),l=r&1;l&&(s[0]=n[0]);for(let f=l,m=l;f<r;f+=2,m++)s[m]=n[f]<<8|n[f+1];let a=[],c=0;for(;c<i;){let f=0;for(let m=c;m<i;m++){let b=f*65536+s[m],A=Math.floor(b/t);f=b-A*t,s[m]=A,A===0&&m===c&&c++}a.push(f)}let p=a.length-1,d=p*5;for(let f=a[p];d++,!(f<e);f=Math.floor(f/e));let u=new Uint8Array(o+d),h=u.length-1;for(let f=0;f<p;f++){let m=a[f];for(let b=0;b<5;b++)u[h--]=m%e,m=Math.floor(m/e)}for(let f=a[p];h>=o;f=Math.floor(f/e))u[h--]=f%e;return u},decode:n=>{$(n);let r=n.length;if(r===0)return new Uint8Array(0);if(r>=Ke)throw new Error("invalid length");let o=0;for(;o<r-1&&n[o]===0;)o++;let i=new Uint16Array(Math.ceil(r*6/16)+1),s=0,l=0,a=r%5||5;for(;l<r;){let u=0,h=1;for(let m=l+a;l<m;l++){let b=n[l];if(b>=e)throw new Error(`invalid integer: ${b}`);u=u*e+b,h*=e}a=5;let f=u;for(let m=0;m<s;m++){let b=i[m]*h+f;f=Math.floor(b/65536),i[m]=b-f*65536}for(;f>0;f=Math.floor(f/65536))i[s++]=f%65536}let c=s===0?1:s*2-(i[s-1]<256?1:0),p=new Uint8Array(o+c),d=p.length-1;for(let u=0;u<s;u++){let h=i[u];p[d--]=h&255,d>=o&&(p[d--]=h>>8)}return p}}),Zt=(e,t)=>{let n=et(t);return{encode(r){if($(r),r.length>Xt)throw new Error("invalid length");return n.encode(e.encode(r))},decode(r){if(ee("baseN.decode",r),r.length>qt)throw new Error("invalid length");return e.decode(n.decode(r))}}},Qt=Jt(58,Kt);var en=e=>Zt(Qt,e),tn=Ze(()=>en("123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz"));var nn=e=>{ge(e);let t=e;return zt(Vt(4,n=>t(t(n))),tn)},tt=nn,me=et("qpzry9x8gf2tvdw0s3jn54khce6mua7l"),rn=/^[\x21-\x60\x7b-\x7e]+$/;function Xe(e,t){for(let n=0;n<t.length;n++){let r=t.charCodeAt(n);if(r<33||r>126)throw new Error(`${e}: printable ASCII expected`)}}function on(e){let t=e.length,n=new Uint8Array(t);for(let r=0;r<t;r++){let o=e[r];if(o<0||o>=32)throw new Error(`alphabet.encode: invalid digit ${o}`);n[r]=o}return n}var qe=[996825010,642813549,513874426,1027748829,705979059];function K(e){let t=e>>25,n=(e&33554431)<<5;for(let r=0;r<qe.length;r++)(t>>r&1)===1&&(n^=qe[r]);return n}function Je(e,t,n=1){let r=e.length,o=1;for(let s=0;s<r;s++){let l=e.charCodeAt(s);if(l<33||l>126)throw new Error(`Invalid prefix (${e})`);o=K(o)^l>>5}o=K(o);for(let s=0;s<r;s++)o=K(o)^e.charCodeAt(s)&31;for(let s of t)o=K(o)^s;for(let s=0;s<6;s++)o=K(o);o^=n;let i=new Uint8Array(6);for(let s=0;s<6;s++)i[s]=o>>>5*(5-s)&31;return me.encode(i)}function sn(e){let t=e==="bech32"?1:734539939,n=Gt(5),r=d=>{$(d);let u=d.length,h=new Array(Math.ceil(u*8/5)),f=0,m=0,b=0;for(let A=0;A<u;A++)for(f=f<<8|d[A],m+=8;m>=5;m-=5)h[b++]=f>>m-5&31;return m>0&&(h[b]=f<<5-m&31),h},o=d=>{Ye("radix2.decode",d);let u=d.length,h=new Uint8Array(u);for(let f=0;f<u;f++){let m=d[f];if(m<0||m>=32)throw new Error(`convertRadix2: invalid word=${m}`);h[f]=m}return n.decode(h)},i=Ve(o);function s(d,u,h=90){ee("bech32.encode prefix",d),h!==!1&&te(h,"limit"),Qe(u)&&(u=je(u)),Ye("bech32.encode",u);let f=d.length;if(f===0)throw new TypeError(`Invalid prefix length ${f}`);let m=f+7+u.length;if(h!==!1&&m>h)throw new TypeError(`Length ${m} exceeds limit ${h}`);Xe("bech32.encode prefix",d);let b=d.toLowerCase(),A=Je(b,u,t);return`${b}1${me.encode(on(u))}${A}`}function l(d,u=90){ee("bech32.decode input",d),u!==!1&&te(u,"limit");let h=d.length;if(h<8||u!==!1&&h>u)throw new TypeError(`invalid string length ${h}, expected (8..${u})`);let f=d.toLowerCase();if(d!==f&&!rn.test(d))throw Xe("bech32.decode input",d),new Error("mixed-case string not allowed");let m=f.lastIndexOf("1");if(m===0||m===-1)throw new Error('invalid separator "1"');let b=f.slice(0,m),A=f.slice(m+1);if(A.length<6)throw new Error("invalid data length");let R=me.decode(A),S=je(R,R.length-6),v=Je(b,S,t);if(!A.endsWith(v))throw new Error(`Invalid checksum in ${d}`);return{prefix:b,words:S}}let a=Ve(l);function c(d,u=90){let{prefix:h,words:f}=l(d,u);return{prefix:h,words:f,bytes:o(f)}}function p(d,u){return s(d,r(u))}return{encode:s,decode:l,encodeFromBytes:p,decodeToBytes:c,decodeUnsafe:a,fromWords:o,fromWordsUnsafe:i,toWords:r}}var be=Ze(()=>sn("bech32"));var an=e=>e/2**32|0,ln=e=>e>>>0;function nt(e,t,n,r){let o=an(n),i=ln(n);e.setUint32(t,r?i:o,r),e.setUint32(t+4,r?o:i,r)}function rt(e){return e instanceof Uint8Array||ArrayBuffer.isView(e)&&e.constructor.name==="Uint8Array"&&"BYTES_PER_ELEMENT"in e&&e.BYTES_PER_ELEMENT===1}var ye=e=>e?`"${e}" `:"";function cn(e,t=""){if(typeof e!="number")throw new TypeError(ye(t)+"expected number, got "+typeof e);if(!Number.isSafeInteger(e)||e<0)throw new RangeError(ye(t)+"expected integer >= 0, got "+e);return e}function xe(e,t,n=""){if(rt(e)&&(t===void 0||e.length===t))return e;t!==void 0&&cn(t,"length");let r=rt(e),o=t!==void 0?` of length ${t}`:"",i=r?`length=${e.length}`:`type=${typeof e}`,s=ye(n)+"expected Uint8Array"+o+", got "+i;throw r?new RangeError(s):new TypeError(s)}var dn=(e,t)=>{if(e===null||typeof e!="object"||Array.isArray(e))throw new TypeError((t==="object"?"":`"${t}" `)+"expected object, got type="+typeof e)},ot=(e,t)=>{dn(e,t);let n=Object.getPrototypeOf(e);if(n!==Object.prototype&&n!==null)throw new TypeError(`"${t}" expected plain object`);if(Object.hasOwn(e,"__proto__"))throw new TypeError(`"${t}.__proto__" is not allowed`)};function we(e,t=!0){if(e.destroyed)throw new Error("hash was destroyed");if(t&&e.finished)throw new Error("digest() was already called")}function it(e,t){xe(e,void 0,"output");let n=t.outputLen;if(!(e.length>=n))throw new RangeError('"output" expected length >= '+n)}function Ee(...e){for(let t=0;t<e.length;t++)e[t].fill(0)}function ne(e){return new DataView(e.buffer,e.byteOffset,e.byteLength)}function T(e,t){return e<<32-t|e>>>t}function un(e,t,n="opts"){return ot(e,"defaults"),t!==void 0&&ot(t,n),Object.assign(Object.create(null),e,t)}function st(e,t={}){if(typeof e!="function")throw new TypeError('"hashCons" expected function, got type='+typeof e);t=un({},t,"info");let n=(o,i)=>e(i).update(o).digest(),r=e(void 0);return n.outputLen=r.outputLen,n.blockLen=r.blockLen,n.canXOF=r.canXOF,n.create=o=>e(o),Object.assign(n,t),Object.freeze(n)}var at=e=>({oid:Uint8Array.from([6,9,96,134,72,1,101,3,4,2,e])});function lt(e,t,n){return e&t^~e&n}function ct(e,t,n){return e&t^e&n^t&n}var re=class{constructor(t,n,r,o){y(this,"blockLen");y(this,"outputLen");y(this,"canXOF",!1);y(this,"padOffset");y(this,"isLE");y(this,"buffer");y(this,"view");y(this,"finished",!1);y(this,"length",0);y(this,"pos",0);y(this,"destroyed",!1);this.blockLen=t,this.outputLen=n,this.padOffset=r,this.isLE=o,this.buffer=new Uint8Array(t),this.view=ne(this.buffer)}update(t){we(this),xe(t);let{view:n,buffer:r,blockLen:o}=this,i=t.length,s=!1;for(let l=0;l<i;){let a=Math.min(o-this.pos,i-l);if(a===o){let c=ne(t);for(;o<=i-l;l+=o)this.process(c,l);s=!0;continue}r.set(l===0&&a===i?t:t.subarray(l,l+a),this.pos),this.pos+=a,l+=a,this.pos===o&&(this.process(n,0),this.pos=0,s=!0)}return this.length+=t.length,s&&this.roundClean(),this}digestInto(t){we(this),it(t,this),this.finished=!0;let{buffer:n,view:r,blockLen:o,isLE:i}=this,{pos:s}=this;n[s++]=128,n.fill(0,s),this.padOffset>o-s&&(this.process(r,0),n.fill(0)),nt(r,o-8,this.length*8,i),this.process(r,0),this.roundClean();let l=t===n?r:ne(t),a=this.outputLen,c=a/4,p=this.get();if(a%4||c>p.length)throw new Error("invalid outputLen");for(let d=0;d<c;d++)l.setUint32(4*d,p[d],i)}digest(){let{buffer:t,outputLen:n}=this;this.digestInto(t);let r=t.slice(0,n);return this.destroy(),r}_cloneIntoMeta(t){let{buffer:n,length:r,finished:o,destroyed:i,pos:s}=this;return t.destroyed=i,t.finished=o,t.length=r,t.pos=s,s&&t.buffer.set(n),t}clone(){return this._cloneInto()}},dt=Uint32Array.from([1779033703,3144134277,1013904242,2773480762,1359893119,2600822924,528734635,1541459225]);var fn=Uint32Array.from([1116352408,1899447441,3049323471,3921009573,961987163,1508970993,2453635748,2870763221,3624381080,310598401,607225278,1426881987,1925078388,2162078206,2614888103,3248222580,3835390401,4022224774,264347078,604807628,770255983,1249150122,1555081692,1996064986,2554220882,2821834349,2952996808,3210313671,3336571891,3584528711,113926993,338241895,666307205,773529912,1294757372,1396182291,1695183700,1986661051,2177026350,2456956037,2730485921,2820302411,3259730800,3345764771,3516065817,3600352804,4094571909,275423344,430227734,506948616,659060556,883997877,958139571,1322822218,1537002063,1747873779,1955562222,2024104815,2227730452,2361852424,2428436474,2756734187,3204031479,3329325298]),U=new Uint32Array(64),Ae=class extends re{constructor(n,r){super(64,n,8,!1);y(this,"A",0);y(this,"B",0);y(this,"C",0);y(this,"D",0);y(this,"E",0);y(this,"F",0);y(this,"G",0);y(this,"H",0);this.A=r[0]|0,this.B=r[1]|0,this.C=r[2]|0,this.D=r[3]|0,this.E=r[4]|0,this.F=r[5]|0,this.G=r[6]|0,this.H=r[7]|0}get(){let{A:n,B:r,C:o,D:i,E:s,F:l,G:a,H:c}=this;return[n,r,o,i,s,l,a,c]}set(n,r,o,i,s,l,a,c){this.A=n|0,this.B=r|0,this.C=o|0,this.D=i|0,this.E=s|0,this.F=l|0,this.G=a|0,this.H=c|0}_cloneInto(n){return(n||(n=new this.constructor)).set(...this.get()),this._cloneIntoMeta(n)}process(n,r){for(let u=0;u<16;u++,r+=4)U[u]=n.getUint32(r,!1);for(let u=16;u<64;u++){let h=U[u-15],f=U[u-2],m=T(h,7)^T(h,18)^h>>>3,b=T(f,17)^T(f,19)^f>>>10;U[u]=b+U[u-7]+m+U[u-16]|0}let{A:o,B:i,C:s,D:l,E:a,F:c,G:p,H:d}=this;for(let u=0;u<64;u++){let h=T(a,6)^T(a,11)^T(a,25),f=d+h+lt(a,c,p)+fn[u]+U[u]|0,b=(T(o,2)^T(o,13)^T(o,22))+ct(o,i,s)|0;d=p,p=c,c=a,a=l+f|0,l=s,s=i,i=o,o=f+b|0}o=o+this.A|0,i=i+this.B|0,s=s+this.C|0,l=l+this.D|0,a=a+this.E|0,c=c+this.F|0,p=p+this.G|0,d=d+this.H|0,this.set(o,i,s,l,a,c,p,d)}roundClean(){Ee(U)}destroy(){this.destroyed=!0,this.set(0,0,0,0,0,0,0,0),Ee(this.buffer)}},Pe=class extends Ae{constructor(){super(32,dt)}};var ut=st(()=>new Pe,at(1));var Pr=new TextDecoder("utf-8",{fatal:!0});var Br=new RegExp(`^[a-z0-9](?:[a-z0-9]|-(?=[a-z0-9])){${2},${47}}$`);var Qr=tt(ut);function X(e){return{ok:!1,error:e}}function yn(){return{ok:!0}}function ft(e){let t=e.trim();if(!t)return X("Enter your Lightning Address in the format name@example.com, as shown by your wallet.");let n=t.toLowerCase();if(n.startsWith("lnurl1"))return X("This looks like an LNURL, not a Lightning Address. Enter the address from your wallet as name@example.com.");if(n.startsWith("lightning:"))return X("Remove the lightning: prefix and enter your Lightning Address as name@example.com.");if(t!==n&&t.includes("@"))return X("Lightning Addresses are usually lowercase. Try name@example.com instead.");let r=ke(t);return r.ok?yn():r}function ke(e){let t=e.trim(),n=X("This does not look like a valid Lightning Address. Enter it in the format name@example.com.");if(!t||t.length>320)return n;let r=t.split("@");if(r.length!==2)return n;let[o,i]=r;return!/^[a-zA-Z0-9._+-]{1,64}$/.test(o)||!/^[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(i)||i.startsWith("-")||i.endsWith("-")||i.includes("..")?n:{ok:!0,local:o,domain:i}}var xn=1023;function wn(e){let t=ke(e);if(!t.ok)return null;let n=encodeURIComponent(t.local.toLowerCase());return`https://${t.domain.toLowerCase()}/.well-known/lnurlp/${n}`}function En(e){let t=new TextEncoder().encode(e);return be.encode("lnurl",be.toWords(t),xn)}function pt(e){let t=wn(e);return t?`lightning:${En(t).toUpperCase()}`:null}function q(e=typeof window>"u"?void 0:window.webln){return e}function Le(e){return typeof e?.enable=="function"&&typeof e.lnurl=="function"}function ht(e){let t=e instanceof Error?e.message:String(e??"");return/user rejected|user denied|cancelled|canceled|denied by user/i.test(t)}async function mt(e,t=q()){if(!Le(t))throw new Error("This browser wallet cannot pay a Lightning Address through WebLN.");await t.enable();let n=await t.lnurl(e.trim());if(n&&n.status==="ERROR")throw new Error(n.reason||"The wallet could not complete the request.")}var An=2500,Pn="Didn't open? Copy the address instead.";function ve(e){switch(e){case"opened":return"Payment opened in your wallet.";case"cancelled":return"Payment cancelled.";case"wallet-error":case"unavailable":case"unconfirmed":return Pn}}function kn(e,t){if(t.inFrame){t.clickAnchor(e);return}t.assign(e)}function Ln(e,t){if(!ft(e).ok)return{kind:"invalid"};if(Le(t))return{kind:"webln"};let n=pt(e);return n?{kind:"lnurl",uri:n}:{kind:"invalid"}}function gt(e,t,n){if(e==="pagehide"){n?window.addEventListener(e,t):window.removeEventListener(e,t);return}n?document.addEventListener(e,t):document.removeEventListener(e,t)}function vn(){return{assign:e=>{kn(e,{inFrame:window.self!==window.top,assign:t=>window.location.assign(t),clickAnchor:t=>{let n=document.createElement("a");n.href=t,n.target="_blank",n.rel="noopener noreferrer",n.style.display="none",document.body.append(n),n.click(),n.remove()}})},setTimeout:(e,t)=>window.setTimeout(e,t),clearTimeout:e=>window.clearTimeout(e),addEventListener:(e,t)=>gt(e,t,!0),removeEventListener:(e,t)=>gt(e,t,!1),visibilityState:()=>document.visibilityState}}function _n(e,t=vn(),n=An){return new Promise(r=>{let o=!1,i=0,s=a=>{o||(o=!0,t.clearTimeout(i),t.removeEventListener("pagehide",l),r(a))},l=()=>s("opened");i=t.setTimeout(()=>{s(t.visibilityState()==="hidden"?"opened":"unhandled")},n),t.addEventListener("pagehide",l),t.assign(e)})}async function bt(e,t=q(),n=_n){let r=Ln(e,t);if(r.kind==="invalid")return{status:"unavailable"};if(r.kind==="webln")try{return await mt(e,t),{status:"opened"}}catch(i){return ht(i)?{status:"cancelled"}:{status:"wallet-error"}}return await n(r.uri)==="opened"?{status:"opened"}:{status:"unconfirmed"}}var W=(e=>(e[e.Border=-1]="Border",e[e.Data=0]="Data",e[e.Function=1]="Function",e[e.Position=2]="Position",e[e.Timing=3]="Timing",e[e.Alignment=4]="Alignment",e))(W||{}),Cn=[0,1],wt=[1,0],Et=[2,3],At=[3,2],Tn={L:Cn,M:wt,Q:Et,H:At},Sn=/^\d*$/,Bn=/^[A-Z0-9 $%*+./:-]*$/,_e="0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ $%*+-./:",Be=1,Me=40,yt=3,Mn=3,oe=40,In=10,Pt=[[-1,7,10,15,20,26,18,20,24,30,18,20,24,26,30,22,24,28,30,28,28,28,28,30,30,26,28,30,30,30,30,30,30,30,30,30,30,30,30,30,30],[-1,10,16,26,18,24,16,18,22,22,26,30,22,22,24,24,28,28,26,26,26,26,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28],[-1,13,22,18,26,18,24,18,22,20,24,28,26,24,20,30,24,28,28,26,30,28,30,30,30,30,28,30,30,30,30,30,30,30,30,30,30,30,30,30,30],[-1,17,28,22,16,22,28,26,26,24,28,24,28,22,24,24,30,28,28,26,28,30,24,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30]],kt=[[-1,1,1,1,1,1,2,2,2,2,4,4,4,4,4,6,6,6,6,7,8,8,9,9,10,12,12,12,13,14,15,16,17,18,19,19,20,21,22,24,25],[-1,1,1,1,2,2,4,4,4,5,5,5,8,9,9,10,10,11,13,14,16,17,17,18,20,21,23,25,26,28,29,31,33,35,37,38,40,43,45,47,49],[-1,1,1,2,2,4,4,6,6,8,8,8,10,12,16,12,17,16,18,21,20,23,23,25,27,29,34,34,35,38,40,43,45,48,51,53,56,59,62,65,68],[-1,1,1,2,4,4,4,5,6,8,8,11,11,16,16,18,16,19,21,25,25,25,34,30,32,35,37,40,42,45,48,51,54,57,60,63,66,70,74,77,81]],Ce=class{constructor(t,n,r,o){y(this,"size");y(this,"mask");y(this,"modules",[]);y(this,"types",[]);if(this.version=t,this.ecc=n,t<Be||t>Me)throw new RangeError("Version value out of range");if(o<-1||o>7)throw new RangeError("Mask value out of range");this.size=t*4+17;let i=Array.from({length:this.size}).fill(!1);for(let l=0;l<this.size;l++)this.modules.push(i.slice()),this.types.push(i.map(()=>0));this.drawFunctionPatterns();let s=this.addEccAndInterleave(r);if(this.drawCodewords(s),o===-1){let l=1e9;for(let a=0;a<8;a++){this.applyMask(a),this.drawFormatBits(a);let c=this.getPenaltyScore();c<l&&(o=a,l=c),this.applyMask(a)}}this.mask=o,this.applyMask(o),this.drawFormatBits(o)}getModule(t,n){return t>=0&&t<this.size&&n>=0&&n<this.size&&this.modules[n][t]}drawFunctionPatterns(){for(let r=0;r<this.size;r++)this.setFunctionModule(6,r,r%2===0,W.Timing),this.setFunctionModule(r,6,r%2===0,W.Timing);this.drawFinderPattern(3,3),this.drawFinderPattern(this.size-4,3),this.drawFinderPattern(3,this.size-4);let t=this.getAlignmentPatternPositions(),n=t.length;for(let r=0;r<n;r++)for(let o=0;o<n;o++)r===0&&o===0||r===0&&o===n-1||r===n-1&&o===0||this.drawAlignmentPattern(t[r],t[o]);this.drawFormatBits(0),this.drawVersion()}drawFormatBits(t){let n=this.ecc[1]<<3|t,r=n;for(let i=0;i<10;i++)r=r<<1^(r>>>9)*1335;let o=(n<<10|r)^21522;for(let i=0;i<=5;i++)this.setFunctionModule(8,i,B(o,i));this.setFunctionModule(8,7,B(o,6)),this.setFunctionModule(8,8,B(o,7)),this.setFunctionModule(7,8,B(o,8));for(let i=9;i<15;i++)this.setFunctionModule(14-i,8,B(o,i));for(let i=0;i<8;i++)this.setFunctionModule(this.size-1-i,8,B(o,i));for(let i=8;i<15;i++)this.setFunctionModule(8,this.size-15+i,B(o,i));this.setFunctionModule(8,this.size-8,!0)}drawVersion(){if(this.version<7)return;let t=this.version;for(let r=0;r<12;r++)t=t<<1^(t>>>11)*7973;let n=this.version<<12|t;for(let r=0;r<18;r++){let o=B(n,r),i=this.size-11+r%3,s=Math.floor(r/3);this.setFunctionModule(i,s,o),this.setFunctionModule(s,i,o)}}drawFinderPattern(t,n){for(let r=-4;r<=4;r++)for(let o=-4;o<=4;o++){let i=Math.max(Math.abs(o),Math.abs(r)),s=t+o,l=n+r;s>=0&&s<this.size&&l>=0&&l<this.size&&this.setFunctionModule(s,l,i!==2&&i!==4,W.Position)}}drawAlignmentPattern(t,n){for(let r=-2;r<=2;r++)for(let o=-2;o<=2;o++)this.setFunctionModule(t+o,n+r,Math.max(Math.abs(o),Math.abs(r))!==1,W.Alignment)}setFunctionModule(t,n,r,o=W.Function){this.modules[n][t]=r,this.types[n][t]=o}addEccAndInterleave(t){let n=this.version,r=this.ecc;if(t.length!==ie(n,r))throw new RangeError("Invalid argument");let o=kt[r[0]][n],i=Pt[r[0]][n],s=Math.floor(Te(n)/8),l=o-s%o,a=Math.floor(s/o),c=[],p=Wn(i);for(let u=0,h=0;u<o;u++){let f=t.slice(h,h+a-i+(u<l?0:1));h+=f.length;let m=zn(f,p);u<l&&f.push(0),c.push(f.concat(m))}let d=[];for(let u=0;u<c[0].length;u++)c.forEach((h,f)=>{(u!==a-i||f>=l)&&d.push(h[u])});return d}drawCodewords(t){if(t.length!==Math.floor(Te(this.version)/8))throw new RangeError("Invalid argument");let n=0;for(let r=this.size-1;r>=1;r-=2){r===6&&(r=5);for(let o=0;o<this.size;o++)for(let i=0;i<2;i++){let s=r-i,a=(r+1&2)===0?this.size-1-o:o;!this.types[a][s]&&n<t.length*8&&(this.modules[a][s]=B(t[n>>>3],7-(n&7)),n++)}}}applyMask(t){if(t<0||t>7)throw new RangeError("Mask value out of range");for(let n=0;n<this.size;n++)for(let r=0;r<this.size;r++){let o;switch(t){case 0:o=(r+n)%2===0;break;case 1:o=n%2===0;break;case 2:o=r%3===0;break;case 3:o=(r+n)%3===0;break;case 4:o=(Math.floor(r/3)+Math.floor(n/2))%2===0;break;case 5:o=r*n%2+r*n%3===0;break;case 6:o=(r*n%2+r*n%3)%2===0;break;case 7:o=((r+n)%2+r*n%3)%2===0;break;default:throw new Error("Unreachable")}!this.types[n][r]&&o&&(this.modules[n][r]=!this.modules[n][r])}}getPenaltyScore(){let t=0;for(let i=0;i<this.size;i++){let s=!1,l=0,a=[0,0,0,0,0,0,0];for(let c=0;c<this.size;c++)this.modules[i][c]===s?(l++,l===5?t+=yt:l>5&&t++):(this.finderPenaltyAddHistory(l,a),s||(t+=this.finderPenaltyCountPatterns(a)*oe),s=this.modules[i][c],l=1);t+=this.finderPenaltyTerminateAndCount(s,l,a)*oe}for(let i=0;i<this.size;i++){let s=!1,l=0,a=[0,0,0,0,0,0,0];for(let c=0;c<this.size;c++)this.modules[c][i]===s?(l++,l===5?t+=yt:l>5&&t++):(this.finderPenaltyAddHistory(l,a),s||(t+=this.finderPenaltyCountPatterns(a)*oe),s=this.modules[c][i],l=1);t+=this.finderPenaltyTerminateAndCount(s,l,a)*oe}for(let i=0;i<this.size-1;i++)for(let s=0;s<this.size-1;s++){let l=this.modules[i][s];l===this.modules[i][s+1]&&l===this.modules[i+1][s]&&l===this.modules[i+1][s+1]&&(t+=Mn)}let n=0;for(let i of this.modules)n=i.reduce((s,l)=>s+(l?1:0),n);let r=this.size*this.size,o=Math.ceil(Math.abs(n*20-r*10)/r)-1;return t+=o*In,t}getAlignmentPatternPositions(){if(this.version===1)return[];{let t=Math.floor(this.version/7)+2,n=this.version===32?26:Math.ceil((this.version*4+4)/(t*2-2))*2,r=[6];for(let o=this.size-7;r.length<t;o-=n)r.splice(1,0,o);return r}}finderPenaltyCountPatterns(t){let n=t[1],r=n>0&&t[2]===n&&t[3]===n*3&&t[4]===n&&t[5]===n;return(r&&t[0]>=n*4&&t[6]>=n?1:0)+(r&&t[6]>=n*4&&t[0]>=n?1:0)}finderPenaltyTerminateAndCount(t,n,r){return t&&(this.finderPenaltyAddHistory(n,r),n=0),n+=this.size,this.finderPenaltyAddHistory(n,r),this.finderPenaltyCountPatterns(r)}finderPenaltyAddHistory(t,n){n[0]===0&&(t+=this.size),n.pop(),n.unshift(t)}};function M(e,t,n){if(t<0||t>31||e>>>t)throw new RangeError("Value out of range");for(let r=t-1;r>=0;r--)n.push(e>>>r&1)}function B(e,t){return(e>>>t&1)!==0}var J=class{constructor(t,n,r){if(this.mode=t,this.numChars=n,this.bitData=r,n<0)throw new RangeError("Invalid argument");this.bitData=r.slice()}getData(){return this.bitData.slice()}},Rn=[1,10,12,14],Dn=[2,9,11,13],Nn=[4,8,16,16];function Lt(e,t){return e[Math.floor((t+7)/17)+1]}function vt(e){let t=[];for(let n of e)M(n,8,t);return new J(Nn,e.length,t)}function Un(e){if(!_t(e))throw new RangeError("String contains non-numeric characters");let t=[];for(let n=0;n<e.length;){let r=Math.min(e.length-n,3);M(Number.parseInt(e.substring(n,n+r),10),r*3+1,t),n+=r}return new J(Rn,e.length,t)}function On(e){if(!Ct(e))throw new RangeError("String contains unencodable characters in alphanumeric mode");let t=[],n;for(n=0;n+2<=e.length;n+=2){let r=_e.indexOf(e.charAt(n))*45;r+=_e.indexOf(e.charAt(n+1)),M(r,11,t)}return n<e.length&&M(_e.indexOf(e.charAt(n)),6,t),new J(Dn,e.length,t)}function Fn(e){return e===""?[]:_t(e)?[Un(e)]:Ct(e)?[On(e)]:[vt($n(e))]}function _t(e){return Sn.test(e)}function Ct(e){return Bn.test(e)}function Hn(e,t){let n=0;for(let r of e){let o=Lt(r.mode,t);if(r.numChars>=1<<o)return Number.POSITIVE_INFINITY;n+=4+o+r.bitData.length}return n}function $n(e){e=encodeURI(e);let t=[];for(let n=0;n<e.length;n++)e.charAt(n)!=="%"?t.push(e.charCodeAt(n)):(t.push(Number.parseInt(e.substring(n+1,n+3),16)),n+=2);return t}function Te(e){if(e<Be||e>Me)throw new RangeError("Version number out of range");let t=(16*e+128)*e+64;if(e>=2){let n=Math.floor(e/7)+2;t-=(25*n-10)*n-55,e>=7&&(t-=36)}return t}function ie(e,t){return Math.floor(Te(e)/8)-Pt[t[0]][e]*kt[t[0]][e]}function Wn(e){if(e<1||e>255)throw new RangeError("Degree out of range");let t=[];for(let r=0;r<e-1;r++)t.push(0);t.push(1);let n=1;for(let r=0;r<e;r++){for(let o=0;o<t.length;o++)t[o]=Se(t[o],n),o+1<t.length&&(t[o]^=t[o+1]);n=Se(n,2)}return t}function zn(e,t){let n=t.map(r=>0);for(let r of e){let o=r^n.shift();n.push(0),t.forEach((i,s)=>n[s]^=Se(i,o))}return n}function Se(e,t){if(e>>>8||t>>>8)throw new RangeError("Byte out of range");let n=0;for(let r=7;r>=0;r--)n=n<<1^(n>>>7)*285,n^=(t>>>r&1)*e;return n}function Yn(e,t,n=1,r=40,o=-1,i=!0){if(!(Be<=n&&n<=r&&r<=Me)||o<-1||o>7)throw new RangeError("Invalid value");let s,l;for(s=n;;s++){let d=ie(s,t)*8,u=Hn(e,s);if(u<=d){l=u;break}if(s>=r)throw new RangeError("Data too long")}for(let d of[wt,Et,At])i&&l<=ie(s,d)*8&&(t=d);let a=[];for(let d of e){M(d.mode[0],4,a),M(d.numChars,Lt(d.mode,s),a);for(let u of d.getData())a.push(u)}let c=ie(s,t)*8;M(0,Math.min(4,c-a.length),a),M(0,(8-a.length%8)%8,a);for(let d=236;a.length<c;d^=253)M(d,8,a);let p=Array.from({length:Math.ceil(a.length/8)},()=>0);return a.forEach((d,u)=>p[u>>>3]|=d<<7-(u&7)),new Ce(s,t,p,o)}function jn(e,t){let{ecc:n="L",boostEcc:r=!1,minVersion:o=1,maxVersion:i=40,maskPattern:s=-1,border:l=1}=t||{},a=typeof e=="string"?Fn(e):Array.isArray(e)?[vt(e)]:void 0;if(!a)throw new Error(`uqr only supports encoding string and binary data, but got: ${typeof e}`);let c=Yn(a,Tn[n],o,i,s,r),p=Gn({version:c.version,maskPattern:c.mask,size:c.size,data:c.modules,types:c.types},l);return t?.invert&&(p.data=p.data.map(d=>d.map(u=>!u))),t?.onEncoded?.(p),p}function Gn(e,t=1){if(!t)return e;let{size:n}=e,r=n+t*2;e.size=r,e.data.forEach(i=>{for(let s=0;s<t;s++)i.unshift(!1),i.push(!1)});for(let i=0;i<t;i++)e.data.unshift(Array.from({length:r},s=>!1)),e.data.push(Array.from({length:r},s=>!1));let o=W.Border;e.types.forEach(i=>{for(let s=0;s<t;s++)i.unshift(o),i.push(o)});for(let i=0;i<t;i++)e.types.unshift(Array.from({length:r},s=>o)),e.types.push(Array.from({length:r},s=>o));return e}function xt(e){return e.replace(/&/g,"&amp;").replace(/"/g,"&quot;").replace(/</g,"&lt;").replace(/>/g,"&gt;")}function Tt(e,t={}){let n=jn(e,t),{pixelSize:r=10,whiteColor:o="white",blackColor:i="black"}=t,s=n.size*r,l=n.size*r,a=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${l} ${s}">`,c=[];for(let p=0;p<n.size;p++)for(let d=0;d<n.size;d++){let u=d*r,h=p*r;n.data[p][d]&&c.push(`M${u},${h}h${r}v${r}h-${r}z`)}return a+=`<rect fill="${xt(o)}" width="${l}" height="${s}"/>`,a+=`<path fill="${xt(i)}" d="${c.join("")}"/>`,a+="</svg>",a}function St(e){return Tt(e,{ecc:"M",border:1})}var Bt=`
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

.bdp-video-rec {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  min-width: 0;
  color: inherit;
  text-decoration: none;
}

.bdp-video-rec:hover .bdp-video-rec-title {
  text-decoration: underline;
}

.bdp-video-rec-icon {
  flex-shrink: 0;
}

.bdp-video-rec-title {
  flex: 1 1 auto;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.bdp-video-rec-duration {
  flex-shrink: 0;
  font-variant-numeric: tabular-nums;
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
`;function Mt(e,t){if(t<1||e.length<=t)return e;let n=t-1;if(n<2)return`${e.slice(0,Math.max(n,0))}\u2026`;let r=Math.ceil(n/2),o=Math.floor(n/2);return`${e.slice(0,r)}\u2026${e.slice(e.length-o)}`}function Vn(e,t=Date.now()){if(!e.confirmationDueAt)return!1;let n=Date.parse(e.confirmationDueAt);return Number.isFinite(n)?n<=t:!1}function It(e){if(!e.paymentDetailsConfirmedAt)return Q(null);let t=new Date(e.paymentDetailsConfirmedAt);return Number.isNaN(t.getTime())?Q(null):Q(t)}var Kn=28;function L(e){return e.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}function Rt(e,t,n,r=40){let o=document.createElement("img");if(o.className="bdp-paynym-avatar",o.referrerPolicy="no-referrer",o.alt=t,o.width=r,o.height=r,o.decoding="async",o.src=e,!n)return o.addEventListener("error",()=>o.remove()),o;let i=document.createElement("a");return i.className="bdp-paynym-avatar-link",i.href=n,i.target="_blank",i.rel="noopener noreferrer",i.append(o),o.addEventListener("error",()=>i.remove()),i}function Xn(e){try{return new URL(e).hostname.replace(/^www\./,"")}catch{return e}}function qn(e){return We[e]}function Dt(e){let t="\u25CF".repeat(e),n="\u25CB".repeat(Math.max(0,4-e));return`${t}${n}`}var I,z,G,F,Y,j,E,Ie,O,Nt,se=class extends HTMLElement{constructor(){super();D(this,E);D(this,I);D(this,z,null);D(this,G,new Map);D(this,F,new Set);D(this,Y,new Map);D(this,j,new Set);V(this,I,this.attachShadow({mode:"open"}))}static get observedAttributes(){return["data"]}connectedCallback(){C(this,E,Ie).call(this),C(this,E,O).call(this)}attributeChangedCallback(n){n==="data"&&(C(this,E,Ie).call(this),C(this,E,O).call(this))}};I=new WeakMap,z=new WeakMap,G=new WeakMap,F=new WeakMap,Y=new WeakMap,j=new WeakMap,E=new WeakSet,Ie=function(){let n=this.getAttribute("data");if(!n){V(this,z,null);return}try{V(this,z,He(n))}catch{V(this,z,null)}},O=function(){let n=x(this,z);x(this,I).innerHTML="";let r=document.createElement("style");r.textContent=Bt,x(this,I).append(r);let o=document.createElement("div");if(o.className="bdp-root",o.setAttribute("part","root"),!n){o.innerHTML='<p class="bdp-empty">Unable to load donation embed.</p>',x(this,I).append(o);return}if(Vn(n)){let a=document.createElement("div");a.className="bdp-header";let c=document.createElement("h2");c.className="bdp-title",c.textContent="Payment information unavailable";let p=document.createElement("p");p.className="bdp-description",p.textContent="The creator has not confirmed their payment details within the required 12-month period. This embed no longer displays payment identifiers.",a.append(c,p),o.append(a);let d=document.createElement("p");if(d.className="bdp-disclaimer",d.textContent=It(n),o.append(d),n.confirmationDueAt){let u=new Date(n.confirmationDueAt);if(!Number.isNaN(u.getTime())){let h=document.createElement("p");h.className="bdp-disclaimer",h.textContent=`Confirmation was required by ${de(u)}.`,o.append(h)}}x(this,I).append(o);return}if(n.title||n.description){let a=document.createElement("header");if(a.className="bdp-header",n.title){let c=document.createElement("h2");c.className="bdp-title",c.textContent=n.title,a.append(c)}if(n.description){let c=document.createElement("p");c.className="bdp-description",c.textContent=n.description,a.append(c)}o.append(a)}if(n.links&&n.links.length>0){let a=document.createElement("section");a.innerHTML='<h3 class="bdp-section-title">Find me elsewhere</h3>';let c=document.createElement("ul");c.className="bdp-links";for(let p of n.links){let d=document.createElement("li");d.innerHTML=`<a href="${L(p.url)}" target="_blank" rel="noopener noreferrer"><span class="bdp-link-label">${L(p.label)}</span><span class="bdp-link-domain">${L(Xn(p.url))}</span></a>`,c.append(d)}a.append(c),o.append(a)}if(n.methods.length===0)o.innerHTML+='<p class="bdp-empty">No payment methods in this embed.</p>';else{let a=document.createElement("section");a.innerHTML='<h3 class="bdp-section-title">Payment methods</h3>';let c=document.createElement("div");c.className="bdp-methods",n.methods.forEach((p,d)=>{c.append(C(this,E,Nt).call(this,p,d))}),a.append(c),o.append(a)}let i=document.createElement("p");i.className="bdp-disclaimer",i.textContent=Oe,o.append(i);let s=document.createElement("p");s.className="bdp-disclaimer",s.textContent=Fe,o.append(s);let l=document.createElement("p");if(l.className="bdp-disclaimer",l.textContent=It(n),o.append(l),n.viewFullPageUrl){let a=document.createElement("p");a.className="bdp-full-page",a.innerHTML=`<a href="${L(n.viewFullPageUrl)}" target="_blank" rel="noopener noreferrer">View full donation page</a>`,o.append(a)}x(this,I).append(o)},Nt=function(n,r){let o=qn(n.id),i=`${n.id}-${r}`,s=!!n.rawOffer,l=n.id==="bip47"&&s,a=x(this,G).get(i)??"primary",c=s&&a==="raw"&&n.rawOffer?n.rawOffer:n.value,p=l&&n.rawOffer?n.rawOffer:c,d=x(this,F).has(i),u=d?c:Mt(c,Kn),h=u!==c,f=document.createElement("article");f.className="bdp-card";let m=document.createElement("h4");m.className="bdp-card-title",m.textContent=o.name,f.append(m);let b=document.createElement("div");b.className="bdp-badges",b.innerHTML=`<span class="bdp-badge">${L(o.network)}</span>${o.recommended?'<span class="bdp-badge">Recommended</span>':""}`,f.append(b),s&&(g=>{if(!s)return;let k=document.createElement("div");k.className="bdp-tabs",k.setAttribute("role","tablist");let w=document.createElement("button");w.type="button",w.className="bdp-tab",w.setAttribute("role","tab"),w.setAttribute("aria-selected",String(a==="primary")),w.textContent=l?"PayNym":"Human Readable Address",w.addEventListener("click",()=>{x(this,G).set(i,"primary"),x(this,F).delete(i),C(this,E,O).call(this)});let P=document.createElement("button");P.type="button",P.className="bdp-tab",P.setAttribute("role","tab"),P.setAttribute("aria-selected",String(a==="raw")),P.textContent=l?"Raw payment code":"Raw BOLT12 offer",P.addEventListener("click",()=>{x(this,G).set(i,"raw"),x(this,F).delete(i),C(this,E,O).call(this)}),k.append(w,P),g.append(k)})(f);let R=document.createElement("div");R.className="bdp-output";let S=document.createElement("div");S.className="bdp-qr",S.setAttribute("aria-hidden","true"),S.innerHTML=St(p);let v=document.createElement("p");v.className=`bdp-value${d?"":" is-collapsed"}`,v.textContent=u,v.title=c;let _=document.createElement("div");_.className="bdp-actions";let H=document.createElement("button");if(H.type="button",H.className="bdp-btn",H.textContent="Copy",H.addEventListener("click",async()=>{await Ue(c)&&(H.textContent="Copied",window.setTimeout(()=>{H.textContent="Copy"},1500))}),_.append(H),h||d){let g=document.createElement("button");g.type="button",g.className="bdp-btn",g.textContent=d?"Show less":"Show full",g.addEventListener("click",()=>{d?x(this,F).delete(i):x(this,F).add(i),C(this,E,O).call(this)}),_.append(g)}if(n.id==="lightning"){let g=document.createElement("button");g.type="button",g.className="bdp-btn",g.textContent="Pay with wallet",g.setAttribute("aria-label","Pay with Lightning wallet");let k=x(this,j).has(i);g.disabled=k,g.addEventListener("click",async()=>{if(!x(this,j).has(i)){x(this,j).add(i),x(this,Y).set(i,"Opening wallet\u2026"),C(this,E,O).call(this);try{let w=await bt(n.value,q());x(this,Y).set(i,ve(w.status))}catch{x(this,Y).set(i,ve("unconfirmed"))}finally{x(this,j).delete(i),C(this,E,O).call(this)}}}),_.append(g)}let De=x(this,Y).get(i);if(De){let g=document.createElement("p");g.className="bdp-status",g.setAttribute("role","status"),g.textContent=De,_.append(g)}if(l){let g=document.createElement("div");g.className="bdp-qr-column",g.append(S);let k=document.createElement("p");k.className="bdp-status",k.textContent="QR uses BIP47 payment code",g.append(k);let w=document.createElement("div");if(w.className="bdp-text-column",a==="primary"&&n.rawOffer){let P=fe(n.rawOffer,N),Ut=pe(n.value,N);if(P){let le=document.createElement("div");le.className="bdp-paynym-row bdp-value-field",le.append(Rt(P,`PayNym avatar for ${n.value}`,Ut),v),w.append(le,_)}else w.append(v,_)}else w.append(v,_);R.append(g,w)}else if(n.id==="bip47"){let g=document.createElement("div");g.className="bdp-text-column";let k=fe(n.value,N),w=pe(n.value,N);if(k){let P=document.createElement("div");P.className="bdp-paynym-row bdp-value-field",P.append(Rt(k,"PayNym avatar for this BIP47 payment code",w),v),g.append(P,_)}else g.append(v,_);R.append(S,g)}else R.append(S,v,_);f.append(R);let ae=document.createElement("details");return ae.className="bdp-details",ae.innerHTML=`
      <summary>About this payment method</summary>
      <div class="bdp-facts">
        <div class="bdp-facts-grid">
          <div><span class="bdp-muted">Privacy</span> ${Dt(o.privacy)}</div>
          <div><span class="bdp-muted">Compatibility</span> ${Dt(o.compatibility)}</div>
          <div><span class="bdp-muted">Fees</span> ${L(o.fees)}</div>
          <div><span class="bdp-muted">Speed</span> ${L(o.speed)}</div>
        </div>
        <p><strong>Strengths:</strong> <span class="bdp-muted">${L(o.strengths)}</span></p>
        <p><strong>Limitations:</strong> <span class="bdp-muted">${L(o.limitations)}</span></p>
        <a class="bdp-video-rec" href="${L($e(o.recommendedVideo))}" target="_blank" rel="noopener noreferrer">
          <svg class="bdp-video-rec-icon" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" focusable="false"><path fill="currentColor" d="M23.5 7.5a3.4 3.4 0 0 0-2.4-2.4C19.2 4.6 12 4.6 12 4.6s-7.2 0-9.1.5A3.4 3.4 0 0 0 .5 7.5 35.6 35.6 0 0 0 0 12a35.6 35.6 0 0 0 .5 4.5 3.4 3.4 0 0 0 2.4 2.4c1.9.5 9.1.5 9.1.5s7.2 0 9.1-.5a3.4 3.4 0 0 0 2.4-2.4A35.6 35.6 0 0 0 24 12a35.6 35.6 0 0 0-.5-4.5ZM9.75 15.5v-7l6.2 3.5-6.2 3.5Z"/></svg>
          <span class="bdp-video-rec-title">${L(o.recommendedVideo.title)}</span>
          <span class="bdp-muted bdp-video-rec-duration">${L(o.recommendedVideo.duration)}</span>
        </a>
      </div>
    `,f.append(ae),f};function Re(e=Z){typeof customElements>"u"||customElements.get(e)||customElements.define(e,se)}Re(Z);})();
