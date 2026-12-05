// Browser primitives shared by the translated gameplay modules.
const G = { scripts: Object.create(null) };
(() => {
  const lerp = (a,b,t) => a + (b-a)*t;
  const clamp = (n,a,b) => Math.max(a,Math.min(b,n));
  class Vec {
    constructor(x=0,y=0) { this.x=x; this.y=y; }
    get x(){return this._x;} set x(value){this._x=Math.fround(value);}
    get y(){return this._y;} set y(value){this._y=Math.fround(value);}
    clone() { return new Vec(this.x,this.y); }
    length() { return Math.hypot(this.x,this.y); }
    angle() { return Math.atan2(this.y,this.x); }
    aspect() { return this.x/this.y; }
    normalized() { const n=this.length(); return n ? vectorOp(this,n,(a,b)=>a/b) : new Vec(); }
    orthogonal() { return new Vec(this.y,-this.x); }
    cross(o) { return this.x*o.y-this.y*o.x; }
    dot(o) { return this.x*o.x+this.y*o.y; }
    abs() { return new Vec(Math.abs(this.x),Math.abs(this.y)); }
    max(o) { return vectorOp(this,o,Math.max); }
    round() { return new Vec(G.roundi(this.x),G.roundi(this.y)); }
    floor() { return new Vec(Math.floor(this.x),Math.floor(this.y)); }
    clamp(a,b) { return new Vec(clamp(this.x,a.x,b.x),clamp(this.y,a.y,b.y)); }
    lerp(b,t) { return new Vec(lerp(this.x,b.x,t),lerp(this.y,b.y,t)); }
    slerp(b,t) { const a=this.angle()+Math.atan2(this.cross(b),this.dot(b))*t; return G.mul(Vector2.from_angle(a),lerp(this.length(),b.length(),t)); }
  }
  function Vector2(x=0,y=0) { return x instanceof Vec ? x.clone() : new Vec(x,y); }
  function Vector2i(x=0,y=0) { const p=Vector2(x,y); return new Vec(Math.trunc(p.x),Math.trunc(p.y)); }
  Object.assign(Vector2,{ZERO:new Vec(),ONE:new Vec(1,1),UP:new Vec(0,-1),DOWN:new Vec(0,1),LEFT:new Vec(-1,0),RIGHT:new Vec(1,0),from_angle:a=>new Vec(Math.cos(a),Math.sin(a))});
  Object.assign(Vector2i,Vector2);
  class Vec3 extends Vec {
    constructor(x=0,y=0,z=0){super(x,y);this.z=z;}
    get z(){return this._z;} set z(value){this._z=Math.fround(value);}
    clone(){return new Vec3(this.x,this.y,this.z);}
  }
  function Vector3(x=0,y=0,z=0){return x instanceof Vec3?x.clone():new Vec3(x,y,z);}
  Vector3.ZERO=new Vec3();
  class Rect {
    constructor(p,s) { this.position=p; this.size=s; }
    clone() { return new Rect(this.position.clone(),this.size.clone()); }
    get end() { return G.add(this.position,this.size); }
    get_center() { return G.add(this.position,G.mul(this.size,.5)); }
    get_area() { return this.size.x*this.size.y; }
    has_area() { return this.size.x>0 && this.size.y>0; }
    has_point(p) { return p.x>=this.position.x && p.y>=this.position.y && p.x<this.end.x && p.y<this.end.y; }
    grow(d) { return Rect2(this.position.x-d,this.position.y-d,this.size.x+2*d,this.size.y+2*d); }
    grow_side(_,d) { return Rect2(this.position.x,this.position.y,this.size.x+d,this.size.y); }
    intersection(r) { const p=this.position.max(r.position); return new Rect(p,G.sub(vectorOp(this.end,r.end,Math.min),p).max(Vector2.ZERO)); }
    merge(r) { const p=vectorOp(this.position,r.position,Math.min); return new Rect(p,G.sub(this.end.max(r.end),p)); }
  }
  function Rect2(x=0,y=0,w=0,h=0) { if(x instanceof Rect) return x.clone(); return x instanceof Vec ? new Rect(x.clone(),y.clone()) : new Rect(new Vec(x,y),new Vec(w,h)); }
  class Tint {
    constructor(r,g,b,a) { Object.assign(this,{r,g,b,a}); }
    clone() { return new Tint(this.r,this.g,this.b,this.a); }
    lerp(o,t) { return new Tint(...['r','g','b','a'].map(k=>lerp(this[k],o[k],t))); }
    darkened(t) { return new Tint(this.r*(1-t),this.g*(1-t),this.b*(1-t),this.a); }
    css() { return 'rgba('+[this.r,this.g,this.b].map(v=>Math.round(clamp(v,0,1)*255)).concat(clamp(this.a,0,1)).join(',')+')'; }
  }
  function Color(r=0,g,b,a=1) {
    if(r instanceof Tint) return new Tint(r.r,r.g,r.b,g??r.a);
    if(typeof r==='string') { const h=r.replace('#',''); const parts=h.match(/../g).map(n=>parseInt(n,16)/255); return new Tint(parts[0],parts[1],parts[2],g??parts[3]??1); }
    return new Tint(r,g??0,b??0,a);
  }
  Object.assign(Color,{WHITE:Color(1,1,1),BLACK:Color(0,0,0),TRANSPARENT:Color(0,0,0,0)});
  class Matrix {
    constructor(a=1,b=0,c=0,d=1,e=0,f=0) { Object.assign(this,{a,b,c,d,e,f}); }
    clone() { return new Matrix(this.a,this.b,this.c,this.d,this.e,this.f); }
    affine_inverse() { const {a,b,c,d,e,f}=this,k=a*d-b*c; return new Matrix(d/k,-b/k,-c/k,a/k,(c*f-d*e)/k,(b*e-a*f)/k); }
    translated_local(p) { return this.multiply(new Matrix(1,0,0,1,p.x,p.y)); }
    multiply(o) {
      const {a,b,c,d,e,f}=this;
      if(o instanceof Vec) return new Vec(a*o.x+c*o.y+e,b*o.x+d*o.y+f);
      if(o instanceof Rect) { const p=this.multiply(o.position),q=this.multiply(o.end); return new Rect(vectorOp(p,q,Math.min),G.sub(q,p).abs()); }
      if(Array.isArray(o)) return o.map(p=>this.multiply(p));
      return new Matrix(a*o.a+c*o.b,b*o.a+d*o.b,a*o.c+c*o.d,b*o.c+d*o.d,a*o.e+c*o.f+e,b*o.e+d*o.f+f);
    }
  }
  function Transform2D(angle=0,scale=Vector2.ONE,skew=0,origin=Vector2.ZERO) {
    if(angle instanceof Vec) return new Matrix(angle.x,angle.y,scale.x,scale.y,skew.x,skew.y);
    return new Matrix(Math.cos(angle)*scale.x,Math.sin(angle)*scale.x,-Math.sin(angle+skew)*scale.y,Math.cos(angle+skew)*scale.y,origin.x,origin.y);
  }
  Transform2D.IDENTITY=new Matrix();
  function vectorOp(a,b,fn) { const x=fn(a.x??a,b.x??b),y=fn(a.y??a,b.y??b);return a instanceof Vec3||b instanceof Vec3?new Vec3(x,y,fn(a.z??a,b.z??b)):new Vec(x,y); }
  const bin=fn=>(a,b)=>a instanceof Vec || b instanceof Vec ? vectorOp(a,b,fn) : fn(a,b);
  const maps=new WeakMap();
  function equivalentKey(map,k){
    if(map && k instanceof Vec && !map.has(k))for(const old of map.keys())if(equal(old,k))return old;
    return k;
  }
  function dict(init={}) { const d=Object.assign(Object.create(null),init); maps.set(d,new Map(Object.keys(init).map(k=>[k,k]))); return d; }
  function put(o,k,v) {
    if(Array.isArray(o) && k<0) k+=o.length;
    if(maps.has(o)) { const m=maps.get(o);k=equivalentKey(m,k);if(!m.has(k)) m.set(k,typeof k==='object'?Symbol():String(k)); o[m.get(k)]=v; }
    else o[k]=v;
    return v;
  }
  function keys(o) {
    if(!maps.has(o)) return Object.keys(o);
    const m=maps.get(o);
    // Dot assignments may introduce a string key without passing through put().
    for(const k of Object.keys(o)) if(!m.has(k) && !m.has(Number(k))) m.set(k,k);
    return [...m.keys()];
  }
  function at(o,k) { if(o instanceof Vec && typeof k==='number')return o[['x','y','z'][k]];if(maps.has(o)){const m=maps.get(o);return o[m.get(equivalentKey(m,k))??k];} return (Array.isArray(o)||typeof o==='string') && k<0 ? o.at(k) : o[k]; }
  const copy=v=>v instanceof Vec || v instanceof Tint || v instanceof Rect || v instanceof Matrix ? v.clone() : v;
  function duplicate(o,deep=false) {
    const clone=v=> deep && (maps.has(v)||Array.isArray(v)) ? duplicate(v,true) : copy(v);
    return Array.isArray(o) ? o.map(clone) : entries(keys(o).map(k=>[k,clone(at(o,k))]));
  }
  function entries(items) { const d=dict(); for(const [k,v] of items) put(d,k,v); return d; }
  function equal(a,b) {
    if(a===b || (a==null && b==null)) return true;
    if(a instanceof Vec && b instanceof Vec) return a.x===b.x && a.y===b.y;
    if(a instanceof Rect && b instanceof Rect) return equal(a.position,b.position) && equal(a.size,b.size);
    if(maps.has(a)&&maps.has(b) || Array.isArray(a)&&Array.isArray(b)) { const k=keys(a); return k.length===keys(b).length && k.every(i=>equal(at(a,i),at(b,i))); }
    return false;
  }
  function has(o,k) { if(typeof o==='string') return o.includes(k); if(Array.isArray(o)) return o.some(i=>equal(i,k));const m=maps.get(o);return !!m?.has(equivalentKey(m,k))||Object.hasOwn(o,k); }
  function* range(a,b,step=1) { if(b===undefined) { b=a;a=0; } for(let i=a;step>0?i<b:i>b;i+=step) yield i; }
  function format(fmt,arg) {
    const args=Array.isArray(arg)?arg:[arg]; let i=0;
    return fmt.replace(/%([+0-]*)(\d*)(?:\.(\d+))?([%sdf])/g,(_,flags,width,precision,type)=>{
      if(type==='%') return '%';
      const n=args[i++]; let value=type==='s'?String(n):type==='d'?String(Math.trunc(n)):Number(n).toFixed(Number(precision??6));
      if(flags.includes('+') && n>=0) value='+'+value;
      return value.padStart(Number(width),flags.includes('0')?'0':' ');
    });
  }
  const emptyCallable=()=>{};
  function invoke(o,m,...args) {
    const [a,b]=args;
    if(o!=null && !maps.has(o) && typeof o[m]==='function' && !['bind','call','find','reverse','slice','filter','keys','values','join','substr'].includes(m)) return o[m](...args);
    switch(m) {
      case 'get': return at(o,a)??b??null;
      case 'clear': if(Array.isArray(o)) o.length=0; else { for(const k of Reflect.ownKeys(o)) delete o[k]; maps.get(o)?.clear(); } return;
      case 'keys': return keys(o);
      case 'values': return keys(o).map(k=>at(o,k));
      case 'size': case 'length': return o.length??keys(o).length;
      case 'is_empty': return (o.length??keys(o).length)===0;
      case 'has': case 'contains': return has(o,a);
      case 'erase': if(Array.isArray(o)) {const i=o.indexOf(a); if(i>=0)o.splice(i,1);} else {const map=maps.get(o),k=equivalentKey(map,a);delete o[map?.get(k)??k];map?.delete(k);} return;
      case 'duplicate': return duplicate(o,a);
      case 'append': return o.push(copy(a));
      case 'append_array': return o.push(...a);
      case 'assign': o.splice(0,o.length,...a); return;
      case 'back': return o.at(-1);
      case 'pop_back': return o.pop();
      case 'pop_front': return o.shift();
      case 'push_front': return o.unshift(a);
      case 'remove_at': return o.splice(a,1);
      case 'resize': o.length=a;return;
      case 'slice': case 'reverse': case 'filter': case 'substr': return o[m](...args);
      case 'sort_custom': return o.sort((x,y)=>a(x,y)?-1:a(y,x)?1:0);
      case 'find': return o.findIndex ? o.findIndex(v=>equal(v,a)) : o.indexOf(a);
      case 'shuffle': for(let i=o.length-1;i>0;i--){const j=G.randi_range(0,i);[o[i],o[j]]=[o[j],o[i]];}return;
      case 'pick_random': return o[G.randi_range(0,o.length-1)];
      case 'format': return o.replace(/\{([^}]+)\}/g,(s,k)=>a[k]??s);
      case 'join': return a.join(o);
      case 'begins_with': return o.startsWith(a);
      case 'trim_prefix': return o.startsWith(a)?o.slice(a.length):o;
      case 'trim_suffix': return o.endsWith(a)?o.slice(0,-a.length):o;
      case 'left': return o.slice(0,a);
      case 'get_slice': return o.split(a)[b]??'';
      case 'get_base_dir': return o.slice(0,o.lastIndexOf('/'));
      case 'path_join': return o+'/'+a;
      case 'is_valid': return typeof o==='function' && o!==emptyCallable;
      case 'bind': return Object.assign((...passed)=>o(...passed,...args),{owner:o.owner});
      case 'call': return o(...args);
      default: if(G.byteMethod) return G.byteMethod(o,m,...args); throw Error('Unknown method '+m);
    }
  }
  class Base {
    static new(...args) { const instance=new this(); instance._init?.(...args);return instance; }
    get_script() { return this.constructor; }
    get(k) { return this[k]; }
    set(k,v) { this[k]=v; }
  }
  class Signal {
    callbacks=[];
    connect(fn) { this.callbacks.push(fn);if(fn.owner?._connections)fn.owner._connections.add(this); }
    emit(...args) { for(const fn of [...this.callbacks]) { if(!fn.owner?._dead) fn(...args); } this.callbacks=this.callbacks.filter(fn=>!fn.owner?._dead); }
    wait() {
      // Register now, before an already queued Toy callback can emit the signal.
      return new Promise(resolve=>{
        const listener=value=>{
          this.callbacks=this.callbacks.filter(fn=>fn!==listener);
          resolve(value);
        };
        this.connect(listener);
      });
    }
  }
  const callback=(owner,name)=>Object.assign(owner[name].bind(owner),{owner});
  G.member=(owner,name)=>typeof owner[name]==='function'?callback(owner,name):owner[name];
  class RNG extends Base {
    constructor() {super();this.randomize();}
    set seed(n) { this.state=0n;this.next();this.state=BigInt.asUintN(64,this.state+BigInt(n));this.next(); }
    next() { const old=this.state; this.state=BigInt.asUintN(64,old*6364136223846793005n+2885390081777926815n); const x=Number(BigInt.asUintN(32,((old>>18n)^old)>>27n)),r=Number(old>>59n);return ((x>>>r)|(x<<((-r)&31)))>>>0; }
    randomize() { this.seed=Math.floor(Math.random()*Number.MAX_SAFE_INTEGER); }
    randf() { const exp=this.next();return exp ? Math.fround(((this.next()|0x80000001)>>>0)*2**(-32-Math.clz32(exp))) : 0; }
    randf_range(a,b) { return Math.fround(a+(b-a)*this.randf()); }
    randi_range(a,b) { if(a===b)return a; const width=Math.abs(b-a)+1,min=(2**32-width)%width;let n; do n=this.next();while(n<min);return Math.min(a,b)+n%width; }
  }
  const packed=a=>Array.from(a??[],copy);
  Object.assign(G,{Vec,Rect,Tint,Matrix,Vector2,Vector2i,Vector3,Rect2,Rect2i:Rect2,Color,Transform2D,Base,RefCounted:Base,Resource:Base,Signal,RandomNumberGenerator:RNG,
    range,iter:o=>typeof o==='number'?range(o):o?.[Symbol.iterator]?o:keys(o),copy,at,put,dict,entries,keys,has,eq:equal,invoke,callback,Dictionary:dict,Array,
    is:(o,t)=>t===dict?maps.has(o):t===String?typeof o==='string':t===G.int?Number.isInteger(o):t===packed?Array.isArray(o):t===Vector2i||t===Vector2?o instanceof Vec:typeof t==='function' && o instanceof t,
    is_instance_valid:o=>o!=null&&!o._dead,Callable:()=>emptyCallable,
    PackedVector2Array:packed,PackedColorArray:packed,PackedStringArray:packed,PackedFloat64Array:packed,PackedInt32Array:packed,
    add:bin((a,b)=>Array.isArray(a)?a.concat(b):a+b),sub:bin((a,b)=>a-b),mul:(a,b)=>a instanceof Matrix?a.multiply(b):a instanceof Vec||b instanceof Vec?vectorOp(a,b,(x,y)=>x*y):a*b,
    div:bin((a,b)=>a/b),idiv:(a,b)=>Math.trunc(a/b),neg:a=>G.mul(a,-1),mod:(a,b)=>typeof a==='string'?format(a,b):a%b,band:(a,b)=>a&b,bor:(a,b)=>a|b,shl:(a,b)=>a<<b,
    PI:Math.PI,TAU:2*Math.PI,INF:Infinity,OK:0,absf:Math.abs,ceilf:Math.ceil,ceili:Math.ceil,clampf:clamp,clampi:clamp,
    cos:Math.cos,sin:Math.sin,exp:Math.exp,pow:Math.pow,sqrt:Math.sqrt,signf:Math.sign,floorf:Math.floor,floori:Math.floor,roundi:n=>Math.sign(n)*Math.round(Math.abs(n)),
    maxf:Math.max,maxi:Math.max,minf:Math.min,mini:Math.min,int:n=>Math.trunc(Number(n))||0,float:Number,str:String,String,bool:Boolean,
    lerpf:lerp,inverse_lerp:(a,b,n)=>(n-a)/(b-a),posmod:(a,b)=>((a%b)+b)%b,snappedf:(n,s)=>Math.round(n/s)*s,db_to_linear:n=>10**(n/20),
    is_finite:Number.isFinite,is_inf:n=>Math.abs(n)===Infinity,is_zero_approx:n=>Math.abs(n)<.00001,randi_range:(a,b)=>a+Math.floor(Math.random()*(b-a+1)),
    move_toward:(a,b,d)=>a+Math.sign(b-a)*Math.min(Math.abs(b-a),d),smoothstep:(a,b,n)=>{const t=clamp((n-a)/(b-a),0,1);return t*t*(3-2*t);},
    push_warning:console.warn, Time:{get_ticks_msec:()=>Math.floor(performance.now()),get_ticks_usec:()=>Math.floor(performance.now()*1000)}
  });
  G.fposmod=G.posmod;G.pingpong=(v,l)=>l-Math.abs(G.posmod(v,2*l)-l);
  G.String.num=(v,d)=>String(Number(v.toFixed(d)));
  G.Geometry2D={JOIN_MITER:0,offset_polygon(points,delta){
    const ccw=points.reduce((s,p,i)=>s+p.cross(points[(i+1)%points.length]),0)>0;
    return [points.map((p,i)=>{const prev=points[(i+points.length-1)%points.length],next=points[(i+1)%points.length];
      const a=G.sub(p,prev).normalized().orthogonal(),b=G.sub(next,p).normalized().orthogonal();
      return G.add(p,G.mul(G.add(a,b),(ccw?delta:-delta)/Math.max(.001,1+a.dot(b))));})];
  }};
})();
