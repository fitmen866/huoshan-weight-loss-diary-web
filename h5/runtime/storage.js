(() => {
  const prefix='huoshan-diary/h5/';
  const memory=new Map();
  const store={
    get(path){try{return localStorage.getItem(prefix+path);}catch{return null;}},
    set(path,value){try{localStorage.setItem(prefix+path,value);return 0;}catch{return 1;}},
    remove(path){try{localStorage.removeItem(prefix+path);return 0;}catch{return 1;}}
  };
  function variant(v,packed=false){
    if(v instanceof G.Vec)return 'Vector2i('+v.x+', '+v.y+')';
    if(Array.isArray(v))return (packed?'PackedFloat64Array(':'[')+v.map(x=>variant(x)).join(', ')+(packed?')':']');
    if(v&&typeof v==='object')return '{'+G.keys(v).map(k=>variant(k)+': '+variant(G.at(v,k))).join(', ')+'}';
    return JSON.stringify(v);
  }
  // The profile uses a small subset of Godot's text Variant format. Parse data only.
  function readVariant(source){
    const token=/\s*(?:(-?\d+(?:\.\d*)?(?:[Ee][+-]?\d+)?)|("(?:\\.|[^"\\])*")|([A-Za-z_]\w*)|([\[\]{}(),:]))/gy;
    const take=()=>{const m=token.exec(source);if(!m)throw Error('Invalid save value');return m.slice(1).find(v=>v!==undefined);};
    let next=take();
    function advance(){const v=next;next=token.lastIndex<source.length?take():null;return v;}
    function want(c){if(advance()!==c)throw Error('Invalid save delimiter');}
    function read(){
      const first=advance();
      if(first==='{'){const d=G.dict();while(next!=='}'){const k=read();want(':');G.put(d,k,read());if(next!==',')break;advance();}want('}');return d;}
      if(first==='['||first==='Vector2i'||first==='Vector2'||first==='PackedFloat64Array'){
        const close=first==='['?']':')';if(first!=='[')want('(');const a=[];
        while(next!==close){a.push(read());if(next!==',')break;advance();}want(close);return first.startsWith('Vector')?G.Vector2i(...a):a;
      }
      if(first===null)throw Error('Incomplete save');return JSON.parse(first);
    }
    const value=read();if(next!==null)throw Error('Trailing save value');return value;
  }
  class Config extends G.Base {
    data=G.dict();
    get_value(s,k,d=null){return this.data[s]?.[k]??d;}
    set_value(s,k,v){if(!this.data[s])G.put(this.data,s,G.dict());G.put(this.data[s],k,v);}
    has_section_key(s,k){return !!this.data[s]&&G.has(this.data[s],k);}
    clear(){this.data=G.dict();}
    load(p){const s=store.get(p);return s===null?1:this.parse(s);}
    save(p){const data=this.encode_to_text();if(p.endsWith('.tmp')){memory.set(p,data);return 0;}return store.set(p,data);}
    encode_to_text(){return G.keys(this.data).map(s=>'['+s+']\n\n'+G.keys(this.data[s]).map(k=>k+'='+variant(this.data[s][k],s==='campaign'&&k==='weights')).join('\n')).join('\n\n')+'\n';}
    parse(source){
      try{const config=new Config();let section='';
        const rows=source.trim().split(/\r?\n/);for(let i=0;i<rows.length;i++){
          const line=rows[i].trim();if(!line||line.startsWith(';'))continue;
          if(/^\[[\w]+\]$/.test(line)){section=line.slice(1,-1);continue;}
          const equal=line.indexOf('=');if(!section||equal<1)return 1;
          let value=line.slice(equal+1).trim();
          const balance=s=>(s.replace(/"(?:\\.|[^"\\])*"/g,'').match(/[\[({\]})]/g)??[]).reduce((n,c)=>n+('[({'.includes(c)?1:-1),0);
          let depth=balance(value);while(depth>0&&i+1<rows.length){const more=rows[++i].trim();depth+=balance(more);value+=' '+more;}
          config.set_value(section,line.slice(0,equal).trim(),readVariant(value));
        }this.data=config.data;return 0;
      }catch{return 1;}
    }
  }
  const enc=new TextEncoder(),dec=new TextDecoder(),hex=a=>Array.from(a,n=>n.toString(16).padStart(2,'0')).join('');
  // SHA-256 is synchronous because the original save transaction returns an error code.
  const primes=[];for(let n=2;primes.length<64;n++)if(!primes.some(p=>n%p===0))primes.push(n);
  const frac=n=>((n-Math.floor(n))*4294967296)>>>0;
  const constants=primes.map(p=>frac(Math.cbrt(p)));
  function sha256(str){
    const input=enc.encode(str),bytes=new Uint8Array(Math.ceil((input.length+9)/64)*64);bytes.set(input);bytes[input.length]=128;
    const view=new DataView(bytes.buffer);view.setUint32(bytes.length-4,input.length*8);
    const state=primes.slice(0,8).map(p=>frac(Math.sqrt(p))),ror=(x,n)=>(x>>>n)|(x<<(32-n)),w=new Uint32Array(64);
    for(let off=0;off<bytes.length;off+=64){for(let i=0;i<16;i++)w[i]=view.getUint32(off+4*i);
      for(let i=16;i<64;i++){const a=w[i-15],b=w[i-2];w[i]=w[i-16]+(ror(a,7)^ror(a,18)^(a>>>3))+w[i-7]+(ror(b,17)^ror(b,19)^(b>>>10));}
      let [a,b,c,d,e,f,g,h]=state;for(let i=0;i<64;i++){
        const t=h+(ror(e,6)^ror(e,11)^ror(e,25))+((e&f)^(~e&g))+constants[i]+w[i],s=(ror(a,2)^ror(a,13)^ror(a,22))+((a&b)^(a&c)^(b&c));
        [a,b,c,d,e,f,g,h]=[(t+s)>>>0,a,b,c,(d+t)>>>0,e,f,g];}
      [a,b,c,d,e,f,g,h].forEach((v,i)=>state[i]=(state[i]+v)>>>0);
    }return state.map(n=>n.toString(16).padStart(8,'0')).join('');
  }
  function byteMethod(o,m,limit){
    switch(m){
      case 'sha256_text':return sha256(o);
      case 'to_utf8_buffer':return enc.encode(o);
      case 'hex_encode':return hex(o);
      case 'get_string_from_utf8':return dec.decode(o);
      case 'compress':return pako.deflate(o);
      case 'decompress_dynamic':{
        try{const z=new pako.Inflate();const chunks=[];let size=0;
          z.onData=chunk=>{size+=chunk.length;if(size>limit)throw Error('Save too large');chunks.push(chunk);};
          z.push(o,true);if(z.err||!z.ended)return new Uint8Array();const out=new Uint8Array(size);let at=0;for(const c of chunks){out.set(c,at);at+=c.length;}return out;
        }catch{return new Uint8Array();}
      }
      default:throw Error('Unknown runtime method '+m);
    }
  }
  async function migrate(){
    if(store.get('imported')||store.get('user://profile.cfg')||!window.indexedDB?.databases)return;
    // Read only the Emscripten userfs store for this origin. Never modify the old database.
    for(const {name} of await indexedDB.databases()){
      if(!name||!name.includes('/userfs'))continue;
      const text=await new Promise(resolve=>{const req=indexedDB.open(name);req.onerror=()=>resolve(null);req.onsuccess=()=>{
        const db=req.result;if(!db.objectStoreNames.contains('FILE_DATA')){db.close();resolve(null);return;}
        const q=db.transaction('FILE_DATA').objectStore('FILE_DATA').openCursor();let result=null,priority=10;
        q.onsuccess=()=>{const c=q.result;if(!c){db.close();resolve(result);return;}const rank=['profile.cfg','fenjue-daily.cfg','fenjue-save-v1.cfg'].indexOf(String(c.key).split('/').at(-1));
          if(rank>=0&&rank<priority&&c.value.contents){const raw=dec.decode(c.value.contents);if(raw.includes('[campaign]')&&raw.includes('[options]')&&new Config().parse(raw)===0){result=raw;priority=rank;}}c.continue();};q.onerror=()=>{db.close();resolve(null);};};});
      if(text&&store.set('user://profile.cfg',text)===0)break;
    }store.set('imported','1');
  }
  Object.assign(G,{ConfigFile:Config,byteMethod,migrate,ProjectSettings:{get_setting:(k,d)=>d,globalize_path:p=>p},
    FileAccess:{COMPRESSION_DEFLATE:1,file_exists:p=>store.get(p)!==null||memory.has(p)},
    DirAccess:{rename_absolute(a,b){if(!memory.has(a))return 1;const err=store.set(b,memory.get(a));memory.delete(a);return err;},remove_absolute(p){memory.delete(p);return store.remove(p);}},
    Crypto:class extends G.Base{generate_random_bytes(n){return crypto.getRandomValues(new Uint8Array(n));}},
    Marshalls:{raw_to_base64(a){let s='';for(let i=0;i<a.length;i+=8192)s+=String.fromCharCode(...a.subarray(i,i+8192));return btoa(s);},base64_to_raw(s){try{return Uint8Array.from(atob(s),c=>c.charCodeAt(0));}catch{return new Uint8Array();}}},
    JavaScriptBridge:{get_interface:k=>window[k]??null,create_callback:fn=>(...args)=>fn(args),force_fs_sync(){}}
  });
})();
