"use strict";(()=>{var Vt=Object.defineProperty;var We=e=>{throw TypeError(e)};var Gt=(e,t,n)=>t in e?Vt(e,t,{enumerable:!0,configurable:!0,writable:!0,value:n}):e[t]=n;var x=(e,t,n)=>Gt(e,typeof t!="symbol"?t+"":t,n),ge=(e,t,n)=>t.has(e)||We("Cannot "+n);var b=(e,t,n)=>(ge(e,t,"read from private field"),n?n.call(e):t.get(e)),_=(e,t,n)=>t.has(e)?We("Cannot add the same private member more than once"):t instanceof WeakSet?t.add(e):t.set(e,n),Y=(e,t,n,r)=>(ge(e,t,"write to private field"),r?r.call(e,n):t.set(e,n),n),L=(e,t,n)=>(ge(e,t,"access private method"),n);var oe="bitcoin-donation-page-v1-0-17";var ze="blue",Kt=["blue","orange","gold","teal","green","rose","violet","charcoal"],F="oklch(0.145 0 0)",H="oklch(0.98 0.016 73.684)",Xt=[{id:"blue",label:"Blue",light:{primary:"oklch(0.452 0.17 255)",primaryForeground:H},dark:{primary:"oklch(0.720 0.14 255)",primaryForeground:F}},{id:"orange",label:"Orange",light:{primary:"oklch(0.461 0.17 72)",primaryForeground:H},dark:{primary:"oklch(0.719 0.15 72)",primaryForeground:F}},{id:"gold",label:"Gold",light:{primary:"oklch(0.452 0.12 90)",primaryForeground:H},dark:{primary:"oklch(0.720 0.10 90)",primaryForeground:F}},{id:"teal",label:"Teal",light:{primary:"oklch(0.428 0.1 195)",primaryForeground:H},dark:{primary:"oklch(0.750 0.1 195)",primaryForeground:F}},{id:"green",label:"Green",light:{primary:"oklch(0.436 0.11 155)",primaryForeground:H},dark:{primary:"oklch(0.740 0.12 155)",primaryForeground:F}},{id:"rose",label:"Rose",light:{primary:"oklch(0.474 0.19 20)",primaryForeground:H},dark:{primary:"oklch(0.730 0.15 20)",primaryForeground:F}},{id:"violet",label:"Violet",light:{primary:"oklch(0.474 0.2 305)",primaryForeground:H},dark:{primary:"oklch(0.729 0.16 305)",primaryForeground:F}},{id:"charcoal",label:"Charcoal",light:{primary:"oklch(0.450 0.01 260)",primaryForeground:H},dark:{primary:"oklch(0.720 0.01 260)",primaryForeground:F}}],qt=new Map(Xt.map(e=>[e.id,e]));function Ye(e){return typeof e=="string"&&Kt.includes(e)}function ie(e){return Ye(e)?e:ze}function Jt(e){return qt.get(ie(e))}function je(e){let t=Jt(e);return[`--bdp-primary-light:${t.light.primary}`,`--bdp-primary-foreground-light:${t.light.primaryForeground}`,`--bdp-primary-dark:${t.dark.primary}`,`--bdp-primary-foreground-dark:${t.dark.primaryForeground}`].join(";")}async function Ve(e){try{if(typeof navigator<"u"&&navigator.clipboard?.writeText)return await navigator.clipboard.writeText(e),!0}catch{}try{if(typeof document>"u")return!1;let t=document.createElement("textarea");t.value=e,t.setAttribute("readonly",""),t.style.position="fixed",t.style.left="-9999px",document.body.append(t),t.select();let n=document.execCommand("copy");return t.remove(),n}catch{return!1}}var Zt="Bitcoin Donation Page";var Ge="These payment methods can improve payment privacy compared with repeatedly publishing a traditional Bitcoin address, but they do not make you anonymous.",Ke="The page creator is responsible for keeping the payment information up to date. If you are unsure, consider confirming the details with them before sending a payment.",yr=`${Zt} does not process, track, or confirm payments.`;var xr=1440*60*1e3;function Qt(e){let t=e.replace(/-/g,"+").replace(/_/g,"/"),n=(4-t.length%4)%4,r=t+"=".repeat(n);if(typeof atob=="function"){let o=atob(r),i=new Uint8Array(o.length);for(let s=0;s<o.length;s+=1)i[s]=o.charCodeAt(s);return i}return new Uint8Array(Buffer.from(r,"base64"))}function Xe(e){let t=new TextDecoder().decode(Qt(e.trim())),n=JSON.parse(t);if(n?.v!==1||!Array.isArray(n.methods))throw new Error("Invalid embed snapshot");return n}var en=["January","February","March","April","May","June","July","August","September","October","November","December"];function be(e){return`${en[e.getUTCMonth()]} ${e.getUTCDate()}, ${e.getUTCFullYear()}`}function se(e){return e?`Payment details last confirmed by the creator: ${be(e)}.`:"The creator has not recorded a payment-details confirmation date for this page."}function qe(e){let t=new URL(`https://www.youtube.com/watch?v=${e.id}`);return e.startSeconds!=null&&e.startSeconds>0&&t.searchParams.set("t",`${e.startSeconds}s`),t.toString()}var Je={lightning:{id:"lightning",name:"Lightning Address",network:"Lightning",privacy:3,compatibility:4,fees:"Very low",speed:"Instant",recommendedVideo:{id:"3yQUhHdjNuc",title:"Wallet of Satoshi Made Simple: Send Bitcoin Fast, Even If You\u2019re New!",duration:"1:06:46"},strengths:"Human-readable and easy to share. Fast payments with very low fees.",limitations:"Payments can fail if the receiver does not have enough inbound Lightning liquidity. Usually depends on a domain or service provider.",expectedFormat:"name@example.com",placeholder:"you@example.com",inputLabel:"Lightning Address"},bolt12:{id:"bolt12",name:"Human Readable Address (BIP353)",network:"Lightning",privacy:4,compatibility:2,fees:"Very low",speed:"Instant",recommendedVideo:{id:"TpwnoPUyumA",title:"Phoenix BITCOIN Wallet: Lightning Self Custody MADE EASY! FULL TUTORIAL 2025",duration:"1:09:17"},strengths:"Reusable Lightning payment method with strong privacy properties. Can be shared as a BIP 353 human-readable address or a raw offer. Generates a fresh invoice for each payment.",limitations:"Payments can fail if the receiver does not have enough inbound Lightning liquidity.",expectedFormat:"A BOLT 12 offer, usually starting with lno1",placeholder:"lno1...",inputLabel:"BOLT 12 Offer"},silent:{id:"silent",name:"Silent Payments",network:"On-chain",privacy:4,compatibility:2,fees:"Network fee",speed:"Confirmation-based",recommendedVideo:{id:"QAGUyK9ArUQ",title:"Bitcoin Silent Payments: Sparrow, BlueWallet & Cake Wallet Tutorial",duration:"15:21"},strengths:"Reusable on-chain identifier that generates a unique destination for every payment. No interaction with the receiver is required.",limitations:"Receiving requires blockchain scanning, which can increase wallet resource requirements.",expectedFormat:"A BIP352 Silent Payment address starting with sp1",placeholder:"sp1...",inputLabel:"Silent Payments address"},bip47:{id:"bip47",name:"PayNym (BIP47)",network:"On-chain",privacy:4,compatibility:1,fees:"Higher initially",speed:"Confirmation-based",recommendedVideo:{id:"ppZ9cPvGTVU",title:"Unlock Sparrow Bitcoin Wallet\u2019s Hidden Power: Advanced Features Tutorial",duration:"1:08:30",startSeconds:2645},strengths:"Reusable payment code that generates unique addresses between sender and receiver. Can be shared as a PayNym or a raw BIP47 payment code.",limitations:"Requires an initial notification transaction, adding an extra on-chain transaction and fee.",expectedFormat:"A PayNym like +example123, or a BIP47 payment code starting with PM8T",placeholder:"PM8T...",inputLabel:"BIP47 payment code"}};var Z="https://paynym.rs";function ye(e){let t=e?.trim();if(t)return t.replace(/\/$/,"")}function xe(){return ye(process.env.NEXT_PUBLIC_PAYNYM_API_BASE_URL)??Z}function tn(e,t=xe()){let n=e.trim();return n?`${ye(t)||Z}/${encodeURIComponent(n)}/avatar`:null}function nn(e,t=xe()){let n=e.trim();return n?`${ye(t)||Z}/${encodeURIComponent(n).replace(/%2B/gi,"+")}`:null}function Ze(e,t=xe()){let n=e.paynym?.trim();if(!n||!n.startsWith("+"))return null;let r=e.paymentCode.trim();if(!r)return null;let o=tn(r,t),i=nn(n,t);return!o||!i?null:{src:o,href:i,alt:`PayNym avatar for ${n}`}}var at=e=>Object.freeze(e());function lt(e){return e instanceof Uint8Array||ArrayBuffer.isView(e)&&e.constructor.name==="Uint8Array"&&"BYTES_PER_ELEMENT"in e&&e.BYTES_PER_ELEMENT===1}function j(e){if(!lt(e))throw new TypeError("Uint8Array expected")}function rn(e,t){return Array.isArray(t)?t.length===0?!0:e?t.every(n=>typeof n=="string"):t.every(n=>Number.isSafeInteger(n)):!1}function Ae(e){if(typeof e!="function")throw new TypeError("function expected");return!0}function ae(e,t){if(typeof t!="string")throw new TypeError(`${e}: string expected`);return!0}function le(e,t="number"){if(typeof e!="number")throw new TypeError(`${t}: expected number, got ${typeof e}`);if(!Number.isSafeInteger(e))throw new RangeError(`${t}: expected safe integer, got ${e}`)}function Qe(e,t){if(!rn(!1,t))throw new TypeError(`${e}: array of numbers expected`)}function on(...e){let t=i=>i,n=(i,s)=>l=>i(s(l)),r=e.map(i=>i.encode).reduceRight(n,t),o=e.map(i=>i.decode).reduce(n,t);return{encode:r,decode:o}}var sn=(()=>{let e=[];for(let t=0;t<40;t++)e.push(2**t);return e})();function et(e,t=e.length){let n=new Array(t);for(let r=0;r<t;r++)n[r]=e[r];return n}var tt=(()=>{try{let e=new TextDecoder;return e.decode(Uint8Array.of(65,48,43,127))==="A0+\x7F"?e:void 0}catch{return}})(),we=8192;function an(e){let t=e.length;if(tt!==void 0&&t>=12)return tt.decode(e);if(t<=we)return String.fromCharCode.apply(null,e);let n="";for(let r=0;r<t;r+=we)n+=String.fromCharCode.apply(null,e.subarray(r,r+we));return n}function ln(e){if(le(e),e<=0||e>8)throw new RangeError("radix2: bits should be in (0..8]");let t=sn[e]-1;return{encode:n=>{j(n);let r=n.length,o=new Uint8Array(Math.ceil(r*8/e)),i=0,s=0,l=0;for(let a=0;a<r;)for(a+2<r?(i=i<<24|n[a]<<16|n[a+1]<<8|n[a+2],s+=24,a+=3):(i=(i<<8|n[a])&65535,s+=8,a++);s-=e,o[l++]=i>>s&t,!(s<e););return s>0&&(o[l]=i<<e-s&t),o},decode:n=>{let r=n.length,o=new Uint8Array(Math.floor(r*e/8)),i=0,s=0,l=0;for(let a=0;a<r;a++)for(i=(i<<e|n[a])&65535,s+=e;s>=8;s-=8)o[l++]=i>>s-8&255;if(i=i<<8-s&255,s>=e)throw new Error("Excess padding");if(i>0)throw new Error(`Non-zero padding: ${i}`);return o}}}function ct(e,t){let n=e.length;if(n>128)throw new Error("alphabet: max 128 letters");let r=new Uint8Array(n),o=new Int8Array(128).fill(-1);for(let i=0;i<n;i++){let s=e.charCodeAt(i);if(e.codePointAt(i)!==s||s>127)throw new Error("alphabet: single-char ASCII letters only");r[i]=s,o[s]=i}if(t!==void 0)for(let i of Object.keys(t)){let s=i.charCodeAt(0),l=o[t[i].charCodeAt(0)];if(i.length!==1||s>127||l===void 0||l===-1)throw new Error(`alphabet: invalid alias ${i}`);o[s]=l}return{encode:i=>{let s=new Uint8Array(i.length);for(let l=0;l<i.length;l++){let a=i[l],c=r[a];if(c===void 0)throw new Error(`alphabet.encode: invalid digit ${a}`);s[l]=c}return an(s)},decode:i=>{ae("decode",i);let s=i.length,l=new Uint8Array(s);for(let a=0;a<s;a++){let c=i.charCodeAt(a),m=c<128?o[c]:-1;if(m===-1)throw new Error(`Unknown letter "${i[a]}". Allowed: ${e}`);l[a]=m}return l}}}function nt(e){return Ae(e),function(...t){try{return e.apply(null,t)}catch{}}}function cn(e,t){if(le(e),e<=0)throw new RangeError(`checksum length must be positive: ${e}`);Ae(t);let n=t;return{encode(r){j(r);let o=n(r).slice(0,e),i=new Uint8Array(r.length+e);return i.set(r),i.set(o,r.length),i},decode(r){j(r);let o=r.slice(0,-e),i=r.slice(-e),s=n(o).slice(0,e);for(let l=0;l<e;l++)if(s[l]!==i[l])throw new Error("Invalid checksum");return o}}}var dn=656356768;var rt=65536,un=2048,fn=4096,pn=(e,t)=>({encode:n=>{j(n);let r=n.length;if(r===0)return new Uint8Array(0);if(r>=rt)throw new Error("invalid length");let o=0;for(;o<r-1&&n[o]===0;)o++;let i=Math.ceil(r/2),s=new Uint16Array(i),l=r&1;l&&(s[0]=n[0]);for(let f=l,p=l;f<r;f+=2,p++)s[p]=n[f]<<8|n[f+1];let a=[],c=0;for(;c<i;){let f=0;for(let p=c;p<i;p++){let y=f*65536+s[p],E=Math.floor(y/t);f=y-E*t,s[p]=E,E===0&&p===c&&c++}a.push(f)}let m=a.length-1,u=m*5;for(let f=a[m];u++,!(f<e);f=Math.floor(f/e));let d=new Uint8Array(o+u),h=d.length-1;for(let f=0;f<m;f++){let p=a[f];for(let y=0;y<5;y++)d[h--]=p%e,p=Math.floor(p/e)}for(let f=a[m];h>=o;f=Math.floor(f/e))d[h--]=f%e;return d},decode:n=>{j(n);let r=n.length;if(r===0)return new Uint8Array(0);if(r>=rt)throw new Error("invalid length");let o=0;for(;o<r-1&&n[o]===0;)o++;let i=new Uint16Array(Math.ceil(r*6/16)+1),s=0,l=0,a=r%5||5;for(;l<r;){let d=0,h=1;for(let p=l+a;l<p;l++){let y=n[l];if(y>=e)throw new Error(`invalid integer: ${y}`);d=d*e+y,h*=e}a=5;let f=d;for(let p=0;p<s;p++){let y=i[p]*h+f;f=Math.floor(y/65536),i[p]=y-f*65536}for(;f>0;f=Math.floor(f/65536))i[s++]=f%65536}let c=s===0?1:s*2-(i[s-1]<256?1:0),m=new Uint8Array(o+c),u=m.length-1;for(let d=0;d<s;d++){let h=i[d];m[u--]=h&255,u>=o&&(m[u--]=h>>8)}return m}}),mn=(e,t)=>{let n=ct(t);return{encode(r){if(j(r),r.length>un)throw new Error("invalid length");return n.encode(e.encode(r))},decode(r){if(ae("baseN.decode",r),r.length>fn)throw new Error("invalid length");return e.decode(n.decode(r))}}},hn=pn(58,dn);var gn=e=>mn(hn,e),bn=at(()=>gn("123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz"));var yn=e=>{Ae(e);let t=e;return on(cn(4,n=>t(t(n))),bn)},dt=yn,Ee=ct("qpzry9x8gf2tvdw0s3jn54khce6mua7l"),xn=/^[\x21-\x60\x7b-\x7e]+$/;function ot(e,t){for(let n=0;n<t.length;n++){let r=t.charCodeAt(n);if(r<33||r>126)throw new Error(`${e}: printable ASCII expected`)}}function wn(e){let t=e.length,n=new Uint8Array(t);for(let r=0;r<t;r++){let o=e[r];if(o<0||o>=32)throw new Error(`alphabet.encode: invalid digit ${o}`);n[r]=o}return n}var it=[996825010,642813549,513874426,1027748829,705979059];function Q(e){let t=e>>25,n=(e&33554431)<<5;for(let r=0;r<it.length;r++)(t>>r&1)===1&&(n^=it[r]);return n}function st(e,t,n=1){let r=e.length,o=1;for(let s=0;s<r;s++){let l=e.charCodeAt(s);if(l<33||l>126)throw new Error(`Invalid prefix (${e})`);o=Q(o)^l>>5}o=Q(o);for(let s=0;s<r;s++)o=Q(o)^e.charCodeAt(s)&31;for(let s of t)o=Q(o)^s;for(let s=0;s<6;s++)o=Q(o);o^=n;let i=new Uint8Array(6);for(let s=0;s<6;s++)i[s]=o>>>5*(5-s)&31;return Ee.encode(i)}function En(e){let t=e==="bech32"?1:734539939,n=ln(5),r=u=>{j(u);let d=u.length,h=new Array(Math.ceil(d*8/5)),f=0,p=0,y=0;for(let E=0;E<d;E++)for(f=f<<8|u[E],p+=8;p>=5;p-=5)h[y++]=f>>p-5&31;return p>0&&(h[y]=f<<5-p&31),h},o=u=>{Qe("radix2.decode",u);let d=u.length,h=new Uint8Array(d);for(let f=0;f<d;f++){let p=u[f];if(p<0||p>=32)throw new Error(`convertRadix2: invalid word=${p}`);h[f]=p}return n.decode(h)},i=nt(o);function s(u,d,h=90){ae("bech32.encode prefix",u),h!==!1&&le(h,"limit"),lt(d)&&(d=et(d)),Qe("bech32.encode",d);let f=u.length;if(f===0)throw new TypeError(`Invalid prefix length ${f}`);let p=f+7+d.length;if(h!==!1&&p>h)throw new TypeError(`Length ${p} exceeds limit ${h}`);ot("bech32.encode prefix",u);let y=u.toLowerCase(),E=st(y,d,t);return`${y}1${Ee.encode(wn(d))}${E}`}function l(u,d=90){ae("bech32.decode input",u),d!==!1&&le(d,"limit");let h=u.length;if(h<8||d!==!1&&h>d)throw new TypeError(`invalid string length ${h}, expected (8..${d})`);let f=u.toLowerCase();if(u!==f&&!xn.test(u))throw ot("bech32.decode input",u),new Error("mixed-case string not allowed");let p=f.lastIndexOf("1");if(p===0||p===-1)throw new Error('invalid separator "1"');let y=f.slice(0,p),E=f.slice(p+1);if(E.length<6)throw new Error("invalid data length");let me=Ee.decode(E),R=et(me,me.length-6),N=st(y,R,t);if(!E.endsWith(N))throw new Error(`Invalid checksum in ${u}`);return{prefix:y,words:R}}let a=nt(l);function c(u,d=90){let{prefix:h,words:f}=l(u,d);return{prefix:h,words:f,bytes:o(f)}}function m(u,d){return s(u,r(d))}return{encode:s,decode:l,encodeFromBytes:m,decodeToBytes:c,decodeUnsafe:a,fromWords:o,fromWordsUnsafe:i,toWords:r}}var ke=at(()=>En("bech32"));var An=e=>e/2**32|0,kn=e=>e>>>0;function ut(e,t,n,r){let o=An(n),i=kn(n);e.setUint32(t,r?i:o,r),e.setUint32(t+4,r?o:i,r)}function ft(e){return e instanceof Uint8Array||ArrayBuffer.isView(e)&&e.constructor.name==="Uint8Array"&&"BYTES_PER_ELEMENT"in e&&e.BYTES_PER_ELEMENT===1}var Pe=e=>e?`"${e}" `:"";function Pn(e,t=""){if(typeof e!="number")throw new TypeError(Pe(t)+"expected number, got "+typeof e);if(!Number.isSafeInteger(e)||e<0)throw new RangeError(Pe(t)+"expected integer >= 0, got "+e);return e}function Le(e,t,n=""){if(ft(e)&&(t===void 0||e.length===t))return e;t!==void 0&&Pn(t,"length");let r=ft(e),o=t!==void 0?` of length ${t}`:"",i=r?`length=${e.length}`:`type=${typeof e}`,s=Pe(n)+"expected Uint8Array"+o+", got "+i;throw r?new RangeError(s):new TypeError(s)}var Ln=(e,t)=>{if(e===null||typeof e!="object"||Array.isArray(e))throw new TypeError((t==="object"?"":`"${t}" `)+"expected object, got type="+typeof e)},pt=(e,t)=>{Ln(e,t);let n=Object.getPrototypeOf(e);if(n!==Object.prototype&&n!==null)throw new TypeError(`"${t}" expected plain object`);if(Object.hasOwn(e,"__proto__"))throw new TypeError(`"${t}.__proto__" is not allowed`)};function ve(e,t=!0){if(e.destroyed)throw new Error("hash was destroyed");if(t&&e.finished)throw new Error("digest() was already called")}function mt(e,t){Le(e,void 0,"output");let n=t.outputLen;if(!(e.length>=n))throw new RangeError('"output" expected length >= '+n)}function Ce(...e){for(let t=0;t<e.length;t++)e[t].fill(0)}function ce(e){return new DataView(e.buffer,e.byteOffset,e.byteLength)}function C(e,t){return e<<32-t|e>>>t}function vn(e,t,n="opts"){return pt(e,"defaults"),t!==void 0&&pt(t,n),Object.assign(Object.create(null),e,t)}function ht(e,t={}){if(typeof e!="function")throw new TypeError('"hashCons" expected function, got type='+typeof e);t=vn({},t,"info");let n=(o,i)=>e(i).update(o).digest(),r=e(void 0);return n.outputLen=r.outputLen,n.blockLen=r.blockLen,n.canXOF=r.canXOF,n.create=o=>e(o),Object.assign(n,t),Object.freeze(n)}var gt=e=>({oid:Uint8Array.from([6,9,96,134,72,1,101,3,4,2,e])});function bt(e,t,n){return e&t^~e&n}function yt(e,t,n){return e&t^e&n^t&n}var de=class{constructor(t,n,r,o){x(this,"blockLen");x(this,"outputLen");x(this,"canXOF",!1);x(this,"padOffset");x(this,"isLE");x(this,"buffer");x(this,"view");x(this,"finished",!1);x(this,"length",0);x(this,"pos",0);x(this,"destroyed",!1);this.blockLen=t,this.outputLen=n,this.padOffset=r,this.isLE=o,this.buffer=new Uint8Array(t),this.view=ce(this.buffer)}update(t){ve(this),Le(t);let{view:n,buffer:r,blockLen:o}=this,i=t.length,s=!1;for(let l=0;l<i;){let a=Math.min(o-this.pos,i-l);if(a===o){let c=ce(t);for(;o<=i-l;l+=o)this.process(c,l);s=!0;continue}r.set(l===0&&a===i?t:t.subarray(l,l+a),this.pos),this.pos+=a,l+=a,this.pos===o&&(this.process(n,0),this.pos=0,s=!0)}return this.length+=t.length,s&&this.roundClean(),this}digestInto(t){ve(this),mt(t,this),this.finished=!0;let{buffer:n,view:r,blockLen:o,isLE:i}=this,{pos:s}=this;n[s++]=128,n.fill(0,s),this.padOffset>o-s&&(this.process(r,0),n.fill(0)),ut(r,o-8,this.length*8,i),this.process(r,0),this.roundClean();let l=t===n?r:ce(t),a=this.outputLen,c=a/4,m=this.get();if(a%4||c>m.length)throw new Error("invalid outputLen");for(let u=0;u<c;u++)l.setUint32(4*u,m[u],i)}digest(){let{buffer:t,outputLen:n}=this;this.digestInto(t);let r=t.slice(0,n);return this.destroy(),r}_cloneIntoMeta(t){let{buffer:n,length:r,finished:o,destroyed:i,pos:s}=this;return t.destroyed=i,t.finished=o,t.length=r,t.pos=s,s&&t.buffer.set(n),t}clone(){return this._cloneInto()}},xt=Uint32Array.from([1779033703,3144134277,1013904242,2773480762,1359893119,2600822924,528734635,1541459225]);var Cn=Uint32Array.from([1116352408,1899447441,3049323471,3921009573,961987163,1508970993,2453635748,2870763221,3624381080,310598401,607225278,1426881987,1925078388,2162078206,2614888103,3248222580,3835390401,4022224774,264347078,604807628,770255983,1249150122,1555081692,1996064986,2554220882,2821834349,2952996808,3210313671,3336571891,3584528711,113926993,338241895,666307205,773529912,1294757372,1396182291,1695183700,1986661051,2177026350,2456956037,2730485921,2820302411,3259730800,3345764771,3516065817,3600352804,4094571909,275423344,430227734,506948616,659060556,883997877,958139571,1322822218,1537002063,1747873779,1955562222,2024104815,2227730452,2361852424,2428436474,2756734187,3204031479,3329325298]),$=new Uint32Array(64),_e=class extends de{constructor(n,r){super(64,n,8,!1);x(this,"A",0);x(this,"B",0);x(this,"C",0);x(this,"D",0);x(this,"E",0);x(this,"F",0);x(this,"G",0);x(this,"H",0);this.A=r[0]|0,this.B=r[1]|0,this.C=r[2]|0,this.D=r[3]|0,this.E=r[4]|0,this.F=r[5]|0,this.G=r[6]|0,this.H=r[7]|0}get(){let{A:n,B:r,C:o,D:i,E:s,F:l,G:a,H:c}=this;return[n,r,o,i,s,l,a,c]}set(n,r,o,i,s,l,a,c){this.A=n|0,this.B=r|0,this.C=o|0,this.D=i|0,this.E=s|0,this.F=l|0,this.G=a|0,this.H=c|0}_cloneInto(n){return(n||(n=new this.constructor)).set(...this.get()),this._cloneIntoMeta(n)}process(n,r){for(let d=0;d<16;d++,r+=4)$[d]=n.getUint32(r,!1);for(let d=16;d<64;d++){let h=$[d-15],f=$[d-2],p=C(h,7)^C(h,18)^h>>>3,y=C(f,17)^C(f,19)^f>>>10;$[d]=y+$[d-7]+p+$[d-16]|0}let{A:o,B:i,C:s,D:l,E:a,F:c,G:m,H:u}=this;for(let d=0;d<64;d++){let h=C(a,6)^C(a,11)^C(a,25),f=u+h+bt(a,c,m)+Cn[d]+$[d]|0,y=(C(o,2)^C(o,13)^C(o,22))+yt(o,i,s)|0;u=m,m=c,c=a,a=l+f|0,l=s,s=i,i=o,o=f+y|0}o=o+this.A|0,i=i+this.B|0,s=s+this.C|0,l=l+this.D|0,a=a+this.E|0,c=c+this.F|0,m=m+this.G|0,u=u+this.H|0,this.set(o,i,s,l,a,c,m,u)}roundClean(){Ce($)}destroy(){this.destroyed=!0,this.set(0,0,0,0,0,0,0,0),Ce(this.buffer)}},Te=class extends _e{constructor(){super(32,xt)}};var wt=ht(()=>new Te,gt(1));var Wr=new TextDecoder("utf-8",{fatal:!0});var qr=new RegExp(`^[a-z0-9](?:[a-z0-9]|-(?=[a-z0-9])){${2},${47}}$`);var Eo=dt(wt);function ee(e){return{ok:!1,error:e}}function In(){return{ok:!0}}function Et(e){let t=e.trim();if(!t)return ee("Enter your Lightning Address in the format name@example.com, as shown by your wallet.");let n=t.toLowerCase();if(n.startsWith("lnurl1"))return ee("This looks like an LNURL, not a Lightning Address. Enter the address from your wallet as name@example.com.");if(n.startsWith("lightning:"))return ee("Remove the lightning: prefix and enter your Lightning Address as name@example.com.");if(t!==n&&t.includes("@"))return ee("Lightning Addresses are usually lowercase. Try name@example.com instead.");let r=Se(t);return r.ok?In():r}function Se(e){let t=e.trim(),n=ee("This does not look like a valid Lightning Address. Enter it in the format name@example.com.");if(!t||t.length>320)return n;let r=t.split("@");if(r.length!==2)return n;let[o,i]=r;return!/^[a-zA-Z0-9._+-]{1,64}$/.test(o)||!/^[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(i)||i.startsWith("-")||i.endsWith("-")||i.includes("..")?n:{ok:!0,local:o,domain:i}}var Dn=1023;function Rn(e){let t=Se(e);if(!t.ok)return null;let n=encodeURIComponent(t.local.toLowerCase());return`https://${t.domain.toLowerCase()}/.well-known/lnurlp/${n}`}function Nn(e){let t=new TextEncoder().encode(e);return ke.encode("lnurl",ke.toWords(t),Dn)}function At(e){let t=Rn(e);return t?`lightning:${Nn(t).toUpperCase()}`:null}function te(e=typeof window>"u"?void 0:window.webln){return e}function Be(e){return typeof e?.enable=="function"&&typeof e.lnurl=="function"}function kt(e){let t=e instanceof Error?e.message:String(e??"");return/user rejected|user denied|cancelled|canceled|denied by user/i.test(t)}async function Pt(e,t=te()){if(!Be(t))throw new Error("This browser wallet cannot pay a Lightning Address through WebLN.");await t.enable();let n=await t.lnurl(e.trim());if(n&&n.status==="ERROR")throw new Error(n.reason||"The wallet could not complete the request.")}var On=2500,Un="Didn't open? Copy the address instead.";function Me(e){switch(e){case"opened":return"Payment opened in your wallet.";case"cancelled":return"Payment cancelled.";case"wallet-error":case"unavailable":case"unconfirmed":return Un}}function Fn(e,t){if(t.inFrame){t.clickAnchor(e);return}t.assign(e)}function Hn(e,t){if(!Et(e).ok)return{kind:"invalid"};if(Be(t))return{kind:"webln"};let n=At(e);return n?{kind:"lnurl",uri:n}:{kind:"invalid"}}function Lt(e,t,n){if(e==="pagehide"){n?window.addEventListener(e,t):window.removeEventListener(e,t);return}n?document.addEventListener(e,t):document.removeEventListener(e,t)}function $n(){return{assign:e=>{Fn(e,{inFrame:window.self!==window.top,assign:t=>window.location.assign(t),clickAnchor:t=>{let n=document.createElement("a");n.href=t,n.target="_blank",n.rel="noopener noreferrer",n.style.display="none",document.body.append(n),n.click(),n.remove()}})},setTimeout:(e,t)=>window.setTimeout(e,t),clearTimeout:e=>window.clearTimeout(e),addEventListener:(e,t)=>Lt(e,t,!0),removeEventListener:(e,t)=>Lt(e,t,!1),visibilityState:()=>document.visibilityState}}function Wn(e,t=$n(),n=On){return new Promise(r=>{let o=!1,i=0,s=a=>{o||(o=!0,t.clearTimeout(i),t.removeEventListener("pagehide",l),r(a))},l=()=>s("opened");i=t.setTimeout(()=>{s(t.visibilityState()==="hidden"?"opened":"unhandled")},n),t.addEventListener("pagehide",l),t.assign(e)})}async function vt(e,t=te(),n=Wn){let r=Hn(e,t);if(r.kind==="invalid")return{status:"unavailable"};if(r.kind==="webln")try{return await Pt(e,t),{status:"opened"}}catch(i){return kt(i)?{status:"cancelled"}:{status:"wallet-error"}}return await n(r.uri)==="opened"?{status:"opened"}:{status:"unconfirmed"}}var V=(e=>(e[e.Border=-1]="Border",e[e.Data=0]="Data",e[e.Function=1]="Function",e[e.Position=2]="Position",e[e.Timing=3]="Timing",e[e.Alignment=4]="Alignment",e))(V||{}),zn=[0,1],Tt=[1,0],St=[2,3],Bt=[3,2],Yn={L:zn,M:Tt,Q:St,H:Bt},jn=/^\d*$/,Vn=/^[A-Z0-9 $%*+./:-]*$/,Ie="0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ $%*+-./:",Oe=1,Ue=40,Ct=3,Gn=3,ue=40,Kn=10,Mt=[[-1,7,10,15,20,26,18,20,24,30,18,20,24,26,30,22,24,28,30,28,28,28,28,30,30,26,28,30,30,30,30,30,30,30,30,30,30,30,30,30,30],[-1,10,16,26,18,24,16,18,22,22,26,30,22,22,24,24,28,28,26,26,26,26,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28],[-1,13,22,18,26,18,24,18,22,20,24,28,26,24,20,30,24,28,28,26,30,28,30,30,30,30,28,30,30,30,30,30,30,30,30,30,30,30,30,30,30],[-1,17,28,22,16,22,28,26,26,24,28,24,28,22,24,24,30,28,28,26,28,30,24,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30]],It=[[-1,1,1,1,1,1,2,2,2,2,4,4,4,4,4,6,6,6,6,7,8,8,9,9,10,12,12,12,13,14,15,16,17,18,19,19,20,21,22,24,25],[-1,1,1,1,2,2,4,4,4,5,5,5,8,9,9,10,10,11,13,14,16,17,17,18,20,21,23,25,26,28,29,31,33,35,37,38,40,43,45,47,49],[-1,1,1,2,2,4,4,6,6,8,8,8,10,12,16,12,17,16,18,21,20,23,23,25,27,29,34,34,35,38,40,43,45,48,51,53,56,59,62,65,68],[-1,1,1,2,4,4,4,5,6,8,8,11,11,16,16,18,16,19,21,25,25,25,34,30,32,35,37,40,42,45,48,51,54,57,60,63,66,70,74,77,81]],De=class{constructor(t,n,r,o){x(this,"size");x(this,"mask");x(this,"modules",[]);x(this,"types",[]);if(this.version=t,this.ecc=n,t<Oe||t>Ue)throw new RangeError("Version value out of range");if(o<-1||o>7)throw new RangeError("Mask value out of range");this.size=t*4+17;let i=Array.from({length:this.size}).fill(!1);for(let l=0;l<this.size;l++)this.modules.push(i.slice()),this.types.push(i.map(()=>0));this.drawFunctionPatterns();let s=this.addEccAndInterleave(r);if(this.drawCodewords(s),o===-1){let l=1e9;for(let a=0;a<8;a++){this.applyMask(a),this.drawFormatBits(a);let c=this.getPenaltyScore();c<l&&(o=a,l=c),this.applyMask(a)}}this.mask=o,this.applyMask(o),this.drawFormatBits(o)}getModule(t,n){return t>=0&&t<this.size&&n>=0&&n<this.size&&this.modules[n][t]}drawFunctionPatterns(){for(let r=0;r<this.size;r++)this.setFunctionModule(6,r,r%2===0,V.Timing),this.setFunctionModule(r,6,r%2===0,V.Timing);this.drawFinderPattern(3,3),this.drawFinderPattern(this.size-4,3),this.drawFinderPattern(3,this.size-4);let t=this.getAlignmentPatternPositions(),n=t.length;for(let r=0;r<n;r++)for(let o=0;o<n;o++)r===0&&o===0||r===0&&o===n-1||r===n-1&&o===0||this.drawAlignmentPattern(t[r],t[o]);this.drawFormatBits(0),this.drawVersion()}drawFormatBits(t){let n=this.ecc[1]<<3|t,r=n;for(let i=0;i<10;i++)r=r<<1^(r>>>9)*1335;let o=(n<<10|r)^21522;for(let i=0;i<=5;i++)this.setFunctionModule(8,i,B(o,i));this.setFunctionModule(8,7,B(o,6)),this.setFunctionModule(8,8,B(o,7)),this.setFunctionModule(7,8,B(o,8));for(let i=9;i<15;i++)this.setFunctionModule(14-i,8,B(o,i));for(let i=0;i<8;i++)this.setFunctionModule(this.size-1-i,8,B(o,i));for(let i=8;i<15;i++)this.setFunctionModule(8,this.size-15+i,B(o,i));this.setFunctionModule(8,this.size-8,!0)}drawVersion(){if(this.version<7)return;let t=this.version;for(let r=0;r<12;r++)t=t<<1^(t>>>11)*7973;let n=this.version<<12|t;for(let r=0;r<18;r++){let o=B(n,r),i=this.size-11+r%3,s=Math.floor(r/3);this.setFunctionModule(i,s,o),this.setFunctionModule(s,i,o)}}drawFinderPattern(t,n){for(let r=-4;r<=4;r++)for(let o=-4;o<=4;o++){let i=Math.max(Math.abs(o),Math.abs(r)),s=t+o,l=n+r;s>=0&&s<this.size&&l>=0&&l<this.size&&this.setFunctionModule(s,l,i!==2&&i!==4,V.Position)}}drawAlignmentPattern(t,n){for(let r=-2;r<=2;r++)for(let o=-2;o<=2;o++)this.setFunctionModule(t+o,n+r,Math.max(Math.abs(o),Math.abs(r))!==1,V.Alignment)}setFunctionModule(t,n,r,o=V.Function){this.modules[n][t]=r,this.types[n][t]=o}addEccAndInterleave(t){let n=this.version,r=this.ecc;if(t.length!==fe(n,r))throw new RangeError("Invalid argument");let o=It[r[0]][n],i=Mt[r[0]][n],s=Math.floor(Re(n)/8),l=o-s%o,a=Math.floor(s/o),c=[],m=rr(i);for(let d=0,h=0;d<o;d++){let f=t.slice(h,h+a-i+(d<l?0:1));h+=f.length;let p=or(f,m);d<l&&f.push(0),c.push(f.concat(p))}let u=[];for(let d=0;d<c[0].length;d++)c.forEach((h,f)=>{(d!==a-i||f>=l)&&u.push(h[d])});return u}drawCodewords(t){if(t.length!==Math.floor(Re(this.version)/8))throw new RangeError("Invalid argument");let n=0;for(let r=this.size-1;r>=1;r-=2){r===6&&(r=5);for(let o=0;o<this.size;o++)for(let i=0;i<2;i++){let s=r-i,a=(r+1&2)===0?this.size-1-o:o;!this.types[a][s]&&n<t.length*8&&(this.modules[a][s]=B(t[n>>>3],7-(n&7)),n++)}}}applyMask(t){if(t<0||t>7)throw new RangeError("Mask value out of range");for(let n=0;n<this.size;n++)for(let r=0;r<this.size;r++){let o;switch(t){case 0:o=(r+n)%2===0;break;case 1:o=n%2===0;break;case 2:o=r%3===0;break;case 3:o=(r+n)%3===0;break;case 4:o=(Math.floor(r/3)+Math.floor(n/2))%2===0;break;case 5:o=r*n%2+r*n%3===0;break;case 6:o=(r*n%2+r*n%3)%2===0;break;case 7:o=((r+n)%2+r*n%3)%2===0;break;default:throw new Error("Unreachable")}!this.types[n][r]&&o&&(this.modules[n][r]=!this.modules[n][r])}}getPenaltyScore(){let t=0;for(let i=0;i<this.size;i++){let s=!1,l=0,a=[0,0,0,0,0,0,0];for(let c=0;c<this.size;c++)this.modules[i][c]===s?(l++,l===5?t+=Ct:l>5&&t++):(this.finderPenaltyAddHistory(l,a),s||(t+=this.finderPenaltyCountPatterns(a)*ue),s=this.modules[i][c],l=1);t+=this.finderPenaltyTerminateAndCount(s,l,a)*ue}for(let i=0;i<this.size;i++){let s=!1,l=0,a=[0,0,0,0,0,0,0];for(let c=0;c<this.size;c++)this.modules[c][i]===s?(l++,l===5?t+=Ct:l>5&&t++):(this.finderPenaltyAddHistory(l,a),s||(t+=this.finderPenaltyCountPatterns(a)*ue),s=this.modules[c][i],l=1);t+=this.finderPenaltyTerminateAndCount(s,l,a)*ue}for(let i=0;i<this.size-1;i++)for(let s=0;s<this.size-1;s++){let l=this.modules[i][s];l===this.modules[i][s+1]&&l===this.modules[i+1][s]&&l===this.modules[i+1][s+1]&&(t+=Gn)}let n=0;for(let i of this.modules)n=i.reduce((s,l)=>s+(l?1:0),n);let r=this.size*this.size,o=Math.ceil(Math.abs(n*20-r*10)/r)-1;return t+=o*Kn,t}getAlignmentPatternPositions(){if(this.version===1)return[];{let t=Math.floor(this.version/7)+2,n=this.version===32?26:Math.ceil((this.version*4+4)/(t*2-2))*2,r=[6];for(let o=this.size-7;r.length<t;o-=n)r.splice(1,0,o);return r}}finderPenaltyCountPatterns(t){let n=t[1],r=n>0&&t[2]===n&&t[3]===n*3&&t[4]===n&&t[5]===n;return(r&&t[0]>=n*4&&t[6]>=n?1:0)+(r&&t[6]>=n*4&&t[0]>=n?1:0)}finderPenaltyTerminateAndCount(t,n,r){return t&&(this.finderPenaltyAddHistory(n,r),n=0),n+=this.size,this.finderPenaltyAddHistory(n,r),this.finderPenaltyCountPatterns(r)}finderPenaltyAddHistory(t,n){n[0]===0&&(t+=this.size),n.pop(),n.unshift(t)}};function M(e,t,n){if(t<0||t>31||e>>>t)throw new RangeError("Value out of range");for(let r=t-1;r>=0;r--)n.push(e>>>r&1)}function B(e,t){return(e>>>t&1)!==0}var ne=class{constructor(t,n,r){if(this.mode=t,this.numChars=n,this.bitData=r,n<0)throw new RangeError("Invalid argument");this.bitData=r.slice()}getData(){return this.bitData.slice()}},Xn=[1,10,12,14],qn=[2,9,11,13],Jn=[4,8,16,16];function Dt(e,t){return e[Math.floor((t+7)/17)+1]}function Rt(e){let t=[];for(let n of e)M(n,8,t);return new ne(Jn,e.length,t)}function Zn(e){if(!Nt(e))throw new RangeError("String contains non-numeric characters");let t=[];for(let n=0;n<e.length;){let r=Math.min(e.length-n,3);M(Number.parseInt(e.substring(n,n+r),10),r*3+1,t),n+=r}return new ne(Xn,e.length,t)}function Qn(e){if(!Ot(e))throw new RangeError("String contains unencodable characters in alphanumeric mode");let t=[],n;for(n=0;n+2<=e.length;n+=2){let r=Ie.indexOf(e.charAt(n))*45;r+=Ie.indexOf(e.charAt(n+1)),M(r,11,t)}return n<e.length&&M(Ie.indexOf(e.charAt(n)),6,t),new ne(qn,e.length,t)}function er(e){return e===""?[]:Nt(e)?[Zn(e)]:Ot(e)?[Qn(e)]:[Rt(nr(e))]}function Nt(e){return jn.test(e)}function Ot(e){return Vn.test(e)}function tr(e,t){let n=0;for(let r of e){let o=Dt(r.mode,t);if(r.numChars>=1<<o)return Number.POSITIVE_INFINITY;n+=4+o+r.bitData.length}return n}function nr(e){e=encodeURI(e);let t=[];for(let n=0;n<e.length;n++)e.charAt(n)!=="%"?t.push(e.charCodeAt(n)):(t.push(Number.parseInt(e.substring(n+1,n+3),16)),n+=2);return t}function Re(e){if(e<Oe||e>Ue)throw new RangeError("Version number out of range");let t=(16*e+128)*e+64;if(e>=2){let n=Math.floor(e/7)+2;t-=(25*n-10)*n-55,e>=7&&(t-=36)}return t}function fe(e,t){return Math.floor(Re(e)/8)-Mt[t[0]][e]*It[t[0]][e]}function rr(e){if(e<1||e>255)throw new RangeError("Degree out of range");let t=[];for(let r=0;r<e-1;r++)t.push(0);t.push(1);let n=1;for(let r=0;r<e;r++){for(let o=0;o<t.length;o++)t[o]=Ne(t[o],n),o+1<t.length&&(t[o]^=t[o+1]);n=Ne(n,2)}return t}function or(e,t){let n=t.map(r=>0);for(let r of e){let o=r^n.shift();n.push(0),t.forEach((i,s)=>n[s]^=Ne(i,o))}return n}function Ne(e,t){if(e>>>8||t>>>8)throw new RangeError("Byte out of range");let n=0;for(let r=7;r>=0;r--)n=n<<1^(n>>>7)*285,n^=(t>>>r&1)*e;return n}function ir(e,t,n=1,r=40,o=-1,i=!0){if(!(Oe<=n&&n<=r&&r<=Ue)||o<-1||o>7)throw new RangeError("Invalid value");let s,l;for(s=n;;s++){let u=fe(s,t)*8,d=tr(e,s);if(d<=u){l=d;break}if(s>=r)throw new RangeError("Data too long")}for(let u of[Tt,St,Bt])i&&l<=fe(s,u)*8&&(t=u);let a=[];for(let u of e){M(u.mode[0],4,a),M(u.numChars,Dt(u.mode,s),a);for(let d of u.getData())a.push(d)}let c=fe(s,t)*8;M(0,Math.min(4,c-a.length),a),M(0,(8-a.length%8)%8,a);for(let u=236;a.length<c;u^=253)M(u,8,a);let m=Array.from({length:Math.ceil(a.length/8)},()=>0);return a.forEach((u,d)=>m[d>>>3]|=u<<7-(d&7)),new De(s,t,m,o)}function sr(e,t){let{ecc:n="L",boostEcc:r=!1,minVersion:o=1,maxVersion:i=40,maskPattern:s=-1,border:l=1}=t||{},a=typeof e=="string"?er(e):Array.isArray(e)?[Rt(e)]:void 0;if(!a)throw new Error(`uqr only supports encoding string and binary data, but got: ${typeof e}`);let c=ir(a,Yn[n],o,i,s,r),m=ar({version:c.version,maskPattern:c.mask,size:c.size,data:c.modules,types:c.types},l);return t?.invert&&(m.data=m.data.map(u=>u.map(d=>!d))),t?.onEncoded?.(m),m}function ar(e,t=1){if(!t)return e;let{size:n}=e,r=n+t*2;e.size=r,e.data.forEach(i=>{for(let s=0;s<t;s++)i.unshift(!1),i.push(!1)});for(let i=0;i<t;i++)e.data.unshift(Array.from({length:r},s=>!1)),e.data.push(Array.from({length:r},s=>!1));let o=V.Border;e.types.forEach(i=>{for(let s=0;s<t;s++)i.unshift(o),i.push(o)});for(let i=0;i<t;i++)e.types.unshift(Array.from({length:r},s=>o)),e.types.push(Array.from({length:r},s=>o));return e}function _t(e){return e.replace(/&/g,"&amp;").replace(/"/g,"&quot;").replace(/</g,"&lt;").replace(/>/g,"&gt;")}function Ut(e,t={}){let n=sr(e,t),{pixelSize:r=10,whiteColor:o="white",blackColor:i="black"}=t,s=n.size*r,l=n.size*r,a=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${l} ${s}">`,c=[];for(let m=0;m<n.size;m++)for(let u=0;u<n.size;u++){let d=u*r,h=m*r;n.data[m][u]&&c.push(`M${d},${h}h${r}v${r}h-${r}z`)}return a+=`<rect fill="${_t(o)}" width="${l}" height="${s}"/>`,a+=`<path fill="${_t(i)}" d="${c.join("")}"/>`,a+="</svg>",a}function Ft(e){return Ut(e,{ecc:"M",border:1})}var Ht=`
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
  /* Accent defaults (blue). Snapshot may override --bdp-primary-* mode sources. */
  --bdp-primary-light: oklch(0.452 0.17 255);
  --bdp-primary-foreground-light: oklch(0.98 0.016 73.684);
  --bdp-primary-dark: oklch(0.720 0.14 255);
  --bdp-primary-foreground-dark: oklch(0.145 0 0);
  --bdp-primary: var(--bdp-primary-light);
  --bdp-primary-foreground: var(--bdp-primary-foreground-light);
  --bdp-primary-text: var(--bdp-primary);
}

@media (prefers-color-scheme: dark) {
  .bdp-root {
    --bdp-primary: var(--bdp-primary-dark);
    --bdp-primary-foreground: var(--bdp-primary-foreground-dark);
    --bdp-primary-text: var(--bdp-primary);
  }
}

:host([data-color-scheme="dark"]) .bdp-root,
.bdp-root[data-color-scheme="dark"] {
  --bdp-primary: var(--bdp-primary-dark);
  --bdp-primary-foreground: var(--bdp-primary-foreground-dark);
  --bdp-primary-text: var(--bdp-primary);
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

.bdp-value-stack {
  display: grid;
  gap: 0.375rem;
  min-width: 0;
  width: 100%;
}

.bdp-expand-toggle {
  appearance: none;
  border: none;
  background: transparent;
  justify-self: end;
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  margin: 0;
  padding: 0.125rem 0.125rem;
  font-family: ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, sans-serif;
  font-size: 12px;
  line-height: 1rem;
  font-weight: 500;
  color: color-mix(in srgb, currentColor 58%, transparent);
  cursor: pointer;
}

.bdp-expand-toggle:hover {
  color: inherit;
}

.bdp-expand-toggle:focus-visible {
  outline: none;
  box-shadow: 0 0 0 3px color-mix(in srgb, currentColor 35%, transparent);
  border-radius: 0.375rem;
}

.bdp-expand-chevron {
  display: inline-block;
  font-size: 0.7rem;
  line-height: 1;
  transition: transform 160ms ease;
}

.bdp-expand-chevron.is-up {
  transform: rotate(180deg);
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

.bdp-btn-primary {
  border-color: transparent;
  background: var(--bdp-primary);
  color: var(--bdp-primary-foreground);
}

.bdp-btn-primary:hover {
  background: color-mix(in oklch, var(--bdp-primary) 80%, black);
}

.bdp-btn-primary:focus-visible {
  outline-color: var(--bdp-primary-text);
}

.bdp-accent-link {
  color: var(--bdp-primary-text);
  font-weight: 500;
  text-underline-offset: 4px;
}

.bdp-accent-link:hover {
  text-decoration: underline;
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
`;function $t(e,t){if(t<1||e.length<=t)return e;let n=t-1;if(n<2)return`${e.slice(0,Math.max(n,0))}\u2026`;let r=Math.ceil(n/2),o=Math.floor(n/2);return`${e.slice(0,r)}\u2026${e.slice(e.length-o)}`}function lr(e,t=Date.now()){if(!e.confirmationDueAt)return!1;let n=Date.parse(e.confirmationDueAt);return Number.isFinite(n)?n<=t:!1}function Wt(e){if(!e.paymentDetailsConfirmedAt)return se(null);let t=new Date(e.paymentDetailsConfirmedAt);return Number.isNaN(t.getTime())?se(null):se(t)}var cr=28,Yt="(min-width: 768px)";function dr(){return typeof window<"u"&&window.matchMedia(Yt).matches}function v(e){return e.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}function ur(e,t,n,r=40){let o=document.createElement("img");if(o.className="bdp-paynym-avatar",o.referrerPolicy="no-referrer",o.alt=t,o.width=r,o.height=r,o.decoding="async",o.src=e,!n)return o.addEventListener("error",()=>o.remove()),o;let i=document.createElement("a");return i.className="bdp-paynym-avatar-link",i.href=n,i.target="_blank",i.rel="noopener noreferrer",i.append(o),o.addEventListener("error",()=>i.remove()),i}function fr(e){try{return new URL(e).hostname.replace(/^www\./,"")}catch{return e}}function pr(e){return Je[e]}function zt(e){let t="\u25CF".repeat(e),n="\u25CB".repeat(Math.max(0,4-e));return`${t}${n}`}var D,W,q,T,G,K,X,re,A,Fe,I,jt,pe=class extends HTMLElement{constructor(){super();_(this,A);_(this,D);_(this,W,null);_(this,q,new Map);_(this,T,new Set);_(this,G,new Map);_(this,K,new Set);_(this,X,null);_(this,re,()=>{L(this,A,I).call(this)});Y(this,D,this.attachShadow({mode:"open"}))}static get observedAttributes(){return["data"]}connectedCallback(){Y(this,X,window.matchMedia(Yt)),b(this,X).addEventListener("change",b(this,re)),L(this,A,Fe).call(this),L(this,A,I).call(this)}disconnectedCallback(){b(this,X)?.removeEventListener("change",b(this,re)),Y(this,X,null)}attributeChangedCallback(n){n==="data"&&(L(this,A,Fe).call(this),L(this,A,I).call(this))}};D=new WeakMap,W=new WeakMap,q=new WeakMap,T=new WeakMap,G=new WeakMap,K=new WeakMap,X=new WeakMap,re=new WeakMap,A=new WeakSet,Fe=function(){let n=this.getAttribute("data");if(!n){Y(this,W,null);return}try{Y(this,W,Xe(n))}catch{Y(this,W,null)}},I=function(){let n=b(this,W);b(this,D).innerHTML="";let r=document.createElement("style");r.textContent=Ht,b(this,D).append(r);let o=document.createElement("div");if(o.className="bdp-root",o.setAttribute("part","root"),n){let a=ie(n.accentColor);o.setAttribute("data-accent",a),o.style.cssText=je(a)}if(!n){o.innerHTML='<p class="bdp-empty">Unable to load donation embed.</p>',b(this,D).append(o);return}if(lr(n)){let a=document.createElement("div");a.className="bdp-header";let c=document.createElement("h2");c.className="bdp-title",c.textContent="Payment information unavailable";let m=document.createElement("p");m.className="bdp-description",m.textContent="The creator has not confirmed their payment details within the required 12-month period. This embed no longer displays payment identifiers.",a.append(c,m),o.append(a);let u=document.createElement("p");if(u.className="bdp-disclaimer",u.textContent=Wt(n),o.append(u),n.confirmationDueAt){let d=new Date(n.confirmationDueAt);if(!Number.isNaN(d.getTime())){let h=document.createElement("p");h.className="bdp-disclaimer",h.textContent=`Confirmation was required by ${be(d)}.`,o.append(h)}}b(this,D).append(o);return}if(n.title||n.description){let a=document.createElement("header");if(a.className="bdp-header",n.title){let c=document.createElement("h2");c.className="bdp-title",c.textContent=n.title,a.append(c)}if(n.description){let c=document.createElement("p");c.className="bdp-description",c.textContent=n.description,a.append(c)}o.append(a)}if(n.links&&n.links.length>0){let a=document.createElement("section");a.innerHTML='<h3 class="bdp-section-title">Find me elsewhere</h3>';let c=document.createElement("ul");c.className="bdp-links";for(let m of n.links){let u=document.createElement("li");u.innerHTML=`<a href="${v(m.url)}" target="_blank" rel="noopener noreferrer"><span class="bdp-link-label">${v(m.label)}</span><span class="bdp-link-domain">${v(fr(m.url))}</span></a>`,c.append(u)}a.append(c),o.append(a)}if(n.methods.length===0)o.innerHTML+='<p class="bdp-empty">No payment methods in this embed.</p>';else{let a=document.createElement("section");a.innerHTML='<h3 class="bdp-section-title">Payment methods</h3>';let c=document.createElement("div");c.className="bdp-methods",n.methods.forEach((m,u)=>{c.append(L(this,A,jt).call(this,m,u))}),a.append(c),o.append(a)}let i=document.createElement("p");i.className="bdp-disclaimer",i.textContent=Ge,o.append(i);let s=document.createElement("p");s.className="bdp-disclaimer",s.textContent=Ke,o.append(s);let l=document.createElement("p");if(l.className="bdp-disclaimer",l.textContent=Wt(n),o.append(l),n.viewFullPageUrl){let a=document.createElement("p");a.className="bdp-full-page",a.innerHTML=`<a class="bdp-accent-link" href="${v(n.viewFullPageUrl)}" target="_blank" rel="noopener noreferrer">View full donation page</a>`,o.append(a)}b(this,D).append(o)},jt=function(n,r){let o=pr(n.id),i=`${n.id}-${r}`,s=!!n.rawOffer,l=n.id==="bip47"&&s,a=b(this,q).get(i)??"primary",c=s&&a==="raw"&&n.rawOffer?n.rawOffer:n.value,m=l&&n.rawOffer?n.rawOffer:c,u=dr(),d=u||b(this,T).has(i),h=d?c:$t(c,cr),f=h!==c,p=document.createElement("article");p.className="bdp-card";let y=document.createElement("h4");y.className="bdp-card-title",y.textContent=o.name,p.append(y);let E=document.createElement("div");E.className="bdp-badges",E.innerHTML=`<span class="bdp-badge">${v(o.network)}</span>${o.recommended?'<span class="bdp-badge">Recommended</span>':""}`,p.append(E),s&&(g=>{if(!s)return;let w=document.createElement("div");w.className="bdp-tabs",w.setAttribute("role","tablist");let k=document.createElement("button");k.type="button",k.className="bdp-tab",k.setAttribute("role","tab"),k.setAttribute("aria-selected",String(a==="primary")),k.textContent=l?"PayNym":"Human Readable Address",k.addEventListener("click",()=>{b(this,q).set(i,"primary"),b(this,T).delete(i),L(this,A,I).call(this)});let P=document.createElement("button");P.type="button",P.className="bdp-tab",P.setAttribute("role","tab"),P.setAttribute("aria-selected",String(a==="raw")),P.textContent=l?"Raw payment code":"Raw BOLT12 offer",P.addEventListener("click",()=>{b(this,q).set(i,"raw"),b(this,T).delete(i),L(this,A,I).call(this)}),w.append(k,P),g.append(w)})(p);let R=document.createElement("div");R.className="bdp-output";let N=document.createElement("div");N.className="bdp-qr",N.setAttribute("aria-hidden","true"),N.innerHTML=Ft(m);let O=document.createElement("p");O.className=`bdp-value${d?"":" is-collapsed"}`,O.textContent=h,O.title=c;let U=null;if(!u&&(f||b(this,T).has(i))){U=document.createElement("button"),U.type="button",U.className="bdp-expand-toggle",U.setAttribute("aria-expanded",String(d));let g=document.createElement("span");g.textContent=d?"Show less":"Show full";let w=document.createElement("span");w.className=`bdp-expand-chevron${d?" is-up":""}`,w.setAttribute("aria-hidden","true"),w.textContent="\u25BE",U.append(g,w),U.addEventListener("click",()=>{b(this,T).has(i)?b(this,T).delete(i):b(this,T).add(i),L(this,A,I).call(this)})}let J=g=>{let w=document.createElement("div");return w.className="bdp-value-stack",w.append(g),U&&w.append(U),w},S=document.createElement("div");S.className="bdp-actions";let z=document.createElement("button");if(z.type="button",z.className="bdp-btn bdp-btn-primary",z.textContent="Copy",z.addEventListener("click",async()=>{await Ve(c)&&(z.textContent="Copied",window.setTimeout(()=>{z.textContent="Copy"},1500))}),S.append(z),n.id==="lightning"){let g=document.createElement("button");g.type="button",g.className="bdp-btn",g.textContent="Pay with wallet",g.setAttribute("aria-label","Pay with Lightning wallet");let w=b(this,K).has(i);g.disabled=w,g.addEventListener("click",async()=>{if(!b(this,K).has(i)){b(this,K).add(i),b(this,G).set(i,"Opening wallet\u2026"),L(this,A,I).call(this);try{let k=await vt(n.value,te());b(this,G).set(i,Me(k.status))}catch{b(this,G).set(i,Me("unconfirmed"))}finally{b(this,K).delete(i),L(this,A,I).call(this)}}}),S.append(g)}let $e=b(this,G).get(i);if($e){let g=document.createElement("p");g.className="bdp-status",g.setAttribute("role","status"),g.textContent=$e,S.append(g)}if(l){let g=document.createElement("div");g.className="bdp-qr-column",g.append(N);let w=document.createElement("p");w.className="bdp-status",w.textContent="QR uses BIP47 payment code",g.append(w);let k=document.createElement("div");if(k.className="bdp-text-column",a==="primary"&&n.rawOffer){let P=Ze({paynym:n.value,paymentCode:n.rawOffer},Z);if(P){let he=document.createElement("div");he.className="bdp-paynym-row bdp-value-field",he.append(ur(P.src,P.alt,P.href),O),k.append(J(he),S)}else k.append(J(O),S)}else k.append(J(O),S);R.append(g,k)}else if(n.id==="bip47"){let g=document.createElement("div");g.className="bdp-text-column",g.append(J(O),S),R.append(N,g)}else R.append(N,J(O),S);if(p.append(R),b(this,W)?.showPaymentMethodDetails!==!1){let g=document.createElement("details");g.className="bdp-details",g.innerHTML=`
      <summary>About this payment method</summary>
      <div class="bdp-facts">
        <div class="bdp-facts-grid">
          <div><span class="bdp-muted">Privacy</span> ${zt(o.privacy)}</div>
          <div><span class="bdp-muted">Compatibility</span> ${zt(o.compatibility)}</div>
          <div><span class="bdp-muted">Fees</span> ${v(o.fees)}</div>
          <div><span class="bdp-muted">Speed</span> ${v(o.speed)}</div>
        </div>
        <p><strong>Strengths:</strong> <span class="bdp-muted">${v(o.strengths)}</span></p>
        <p><strong>Limitations:</strong> <span class="bdp-muted">${v(o.limitations)}</span></p>
        <a class="bdp-video-rec" href="${v(qe(o.recommendedVideo))}" target="_blank" rel="noopener noreferrer">
          <svg class="bdp-video-rec-icon" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" focusable="false"><path fill="currentColor" d="M23.5 7.5a3.4 3.4 0 0 0-2.4-2.4C19.2 4.6 12 4.6 12 4.6s-7.2 0-9.1.5A3.4 3.4 0 0 0 .5 7.5 35.6 35.6 0 0 0 0 12a35.6 35.6 0 0 0 .5 4.5 3.4 3.4 0 0 0 2.4 2.4c1.9.5 9.1.5 9.1.5s7.2 0 9.1-.5a3.4 3.4 0 0 0 2.4-2.4A35.6 35.6 0 0 0 24 12a35.6 35.6 0 0 0-.5-4.5ZM9.75 15.5v-7l6.2 3.5-6.2 3.5Z"/></svg>
          <span class="bdp-video-rec-title">${v(o.recommendedVideo.title)}</span>
          <span class="bdp-muted bdp-video-rec-duration">${v(o.recommendedVideo.duration)}</span>
        </a>
      </div>
    `,p.append(g)}return p};function He(e=oe){typeof customElements>"u"||customElements.get(e)||customElements.define(e,pe)}He(oe);})();
