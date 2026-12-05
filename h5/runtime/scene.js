(() => {
  const {Base,Signal,Vector2:V,Rect2:R,Color,Matrix}=G;
  const canvas=document.querySelector('#canvas');
  const touch=navigator.maxTouchPoints>0 || matchMedia('(pointer:coarse)').matches;
  const Engine={time_scale:1,physics_ticks_per_second:60,max_physics_steps_per_frame:8,fraction:0,fps:60,
    get_physics_interpolation_fraction(){return this.fraction;},get_frames_per_second(){return this.fps;}};
  const viewport={size_changed:new Signal(),size:V(1280,720),handled:false,focus:null,showFocus:!touch,
    set_input_as_handled(){this.handled=true;},gui_get_focus_owner(){return this.focus;},get_screen_transform(){return new Matrix();}};
  const tree={paused:false,quit(){window.close();}};
  const gameWindow={content_scale_aspect:0};
  class Node extends Base {
    children=[]; parent=null; name=''; visible=true; z_index=0; position=V(); scale=V(1,1); size=V(); pivot_offset=V();
    modulate=Color(1,1,1);self_modulate=Color(1,1,1); draw=new Signal();meta=new Map();process_mode=0;
    _dead=false; _attached=false; _initialized=false; _processing=true; _receivesInput=true;_connections=new Set();
    add_child(n){ if(n.parent)n.parent.remove_child(n);this.children.push(n);n.parent=this;if(this._attached)n.attach(); }
    attach(){this._attached=true;for(const child of this.children)child.attach();if(!this._initialized){this._initialized=true;return this._ready?.();}}
    detach(){this._attached=false;for(const child of this.children)child.detach();}
    remove_child(n){const i=this.children.indexOf(n);if(i>=0){this.children.splice(i,1);n.parent=null;n.detach();}}
    move_child(n,i){const from=this.children.indexOf(n);if(from>=0){this.children.splice(from,1);this.children.splice(i<0?this.children.length:i,0,n);}}
    queue_free(){if(this._dead)return;this._dead=true;this.parent?.remove_child(this);for(const n of [...this.children])n.queue_free();
      for(const signal of this._connections)signal.callbacks=signal.callbacks.filter(fn=>fn.owner!==this);this._connections.clear();
      for(const own of Object.values(this))if(own instanceof Signal){for(const fn of own.callbacks)fn.owner?._connections?.delete(own);own.callbacks=[];}
      if(this===viewport.focus)viewport.focus=null;this._exit_tree?.();}
    is_queued_for_deletion(){return this._dead;}
    get_children(){return this.children.slice();}
    get_node_or_null(path){let n=this;for(const name of path.split('/'))n=n?.children.find(c=>c.name===name);return n??null;}
    get_node(path){return this.get_node_or_null(path);}
    get_tree(){return tree;}
    get_window(){return gameWindow;}
    get_viewport(){for(let p=this;p;p=p.parent)if(p instanceof SubViewport)return p;return viewport;}
    get_viewport_rect(){return R(V(),viewport.size);}
    set_process(v){this._processing=v;}
    set_process_input(v){this._receivesInput=v;}
    is_visible_in_tree(){return this.visible && this._attached && (!this.parent||this.parent.is_visible_in_tree());}
    get active(){return this._attached && !this._dead && (!tree.paused || this.process_mode===3 || (!this.process_mode&&this.parent?.active));}
    hide(){this.visible=false;}
    show(){this.visible=true;}
    get_canvas_item(){return this;}
    get localTransform(){if(this.transform)return this.transform;const {position:p,scale:s,pivot_offset:q}=this;return new Matrix(s.x,0,0,s.y,p.x+q.x*(1-s.x),p.y+q.y*(1-s.y));}
    get_global_transform_with_canvas(){return this.parent?this.parent.get_global_transform_with_canvas().multiply(this.localTransform):this.localTransform;}
    get global_position(){return this.get_global_transform_with_canvas().multiply(V());}
    set_meta(k,v){this.meta.set(k,v);}
    get_meta(k,d=null){return this.meta.get(k)??d;}
    has_meta(k){return this.meta.has(k);}
    queue_redraw(){this._dirty=true;}
    create_tween(){return new Tween(this);}
    grab_focus(){viewport.focus=this;}
    accept_event(){viewport.handled=true;}
  }
  Node.PROCESS_MODE_ALWAYS=3;
  class Control extends Node {
    themeData={};mouse_filter=0;gui_input=new Signal(); custom_minimum_size=V();
    add_theme_font_override(k,v){this.themeData[k]=v;}
    add_theme_color_override(k,v){this.themeData[k]=v;}
    add_theme_constant_override(k,v){this.themeData[k]=v;}
    add_theme_stylebox_override(k,v){this.themeData[k]=v;}
    add_theme_font_size_override(k,v){this.themeData[k]=v;}
    get_theme_stylebox(k){return this.themeData[k];}
    set_anchors_and_offsets_preset(k){this.preset=k;}
    get_rect(){return R(this.position,this.size);}
    get end(){return G.add(this.position,this.size);}
    _has_point(v){return R(V(),this.size).has_point(v);}
  }
  Object.assign(Control,{MOUSE_FILTER_STOP:0,MOUSE_FILTER_PASS:1,MOUSE_FILTER_IGNORE:2,FOCUS_NONE:0,GROW_DIRECTION_BEGIN:0,PRESET_FULL_RECT:15,PRESET_BOTTOM_RIGHT:8,LAYOUT_DIRECTION_RTL:3,CURSOR_POINTING_HAND:2,CURSOR_HSIZE:10});
  class Label extends Control {
    text='';mouse_filter=2;vertical_alignment=1;horizontal_alignment=0;visible_characters=-1;
    get_total_character_count(){return Array.from(this.text).length;}
    get_minimum_size(){const count=G.textLines(this,this.text).length,s=this.themeData.font_size??16,font=this.themeData.font??G.scripts.art.font();return V(1,count*(font.get_ascent(s)+font.get_descent(s))+(count-1)*3);}
  }
  class Button extends Label {
    mouse_filter=0;horizontal_alignment=1;pressed=new Signal();button_down=new Signal();button_up=new Signal();disabled=false;
  }
  class TouchScreenButton extends Node {
    pressed=new Signal();released=new Signal();is_pressed(){return !!this.held;}
    _has_point(v){return v.length()<=this.shape.radius;}
  }
  class Slider extends Control {
    min_value=0;max_value=100;step=1;page=0;_value=0;value_changed=new Signal();drag_started=new Signal();drag_ended=new Signal();
    get value(){return this._value;}
    set value(v){const next=G.clampf(this.step?G.snappedf(v,this.step):v,this.min_value,Math.max(this.min_value,this.max_value-this.page));if(next!==this._value){this._value=next;this.value_changed.emit(next);}}
  }
  class Panel extends Control {}
  class ColorRect extends Control {color=Color.WHITE;}
  class Sprite2D extends Node {offset=V();frame=0;hframes=1;vframes=1;}
  class CenterContainer extends Control {}
  class VScrollBar extends Slider {}
  class SubViewport extends Node {
    static UPDATE_ONCE=1;
    get_texture(){return this.texture??=G.viewportTexture(this);}
  }
  class Style extends Base {
    bg_color=Color.WHITE;border_color=Color.BLACK;radius=0;border=0;draw_center=true;modulate_color=Color.WHITE;
    set_border_width_all(v){this.border=v;}
    set_corner_radius_all(v){this.radius=v;}
    set_texture_margin_all(v){this.margin=v;}
    set_expand_margin_all(v){this.expand=v;}
  }
  class Theme extends Base {
    items={};set_stylebox(k,t,v){this.items[t+'.'+k]=v;}set_color(k,t,v){this.items[t+'.'+k]=v;}set_constant(k,t,v){this.items[t+'.'+k]=v;}
  }
  class Dialog extends Control {
    visible=false;confirmed=new Signal();z_index=99;
    popup_centered(s){this.size=V(s);this.position=G.mul(G.sub(viewport.size,s),.5);this.show();
      const ui=G.scripts.ui;ui.clear(this);
      const w=s.x/2-24;
      this.cancel=ui.button(this,R(14,s.y-44,w,36),this.cancel_button_text,()=>this.hide(),false,false,16);
      ui.button(this,R(s.x/2+10,s.y-44,w,36),this.ok_button_text,()=>{this.hide();this.confirmed.emit();},true,false,16);
    }
    get_cancel_button(){return this.cancel;}
  }
  class Timer extends Node {
    timeout=new Signal();wait_time=1;remaining=0;running=false;
    _ready(){if(this.autostart)this.start();}
    start(t=this.wait_time){this.remaining=t;this.running=true;}
    stop(){this.running=false;}
    is_stopped(){return !this.running;}
    tick(dt){if(!this.running)return;this.remaining-=dt;if(this.remaining<=0){if(this.one_shot)this.stop();else this.remaining+=this.wait_time;this.timeout.emit();}}
  }
  const tweens=new Set();
  class Tween {
    static TRANS_QUAD=1;static TRANS_BACK=2;static EASE_OUT=1;
    constructor(owner){this.owner=owner;this.tracks=[];this.elapsed=0;this.finished=new Signal();tweens.add(this);}
    set_ignore_time_scale(){this.real=true;return this;} set_parallel(){this.parallel=true;return this;}
    set_trans(v){this.trans=v;return this;}set_ease(v){this.ease=v;return this;}
    add(duration,apply){const step={start:this.parallel?0:this.tracks.reduce((max,t)=>Math.max(max,t.start+t.delay+t.duration),0),duration,delay:0,trans:this.trans,apply,
      set_delay(v){this.delay=v;return this;},set_trans(v){this.trans=v;return this;},set_ease(){return this;}};
      this.tracks.push(step);return step;}
    tween_interval(d){return this.add(d,()=>{});}
    tween_callback(fn){return this.add(0,fn);}
    tween_method(fn,a,b,d){return this.add(d,t=>fn(G.lerpf(a,b,t)));}
    tween_property(target,path,to,d){
      const parts=path.split(':');let from;
      return this.add(d,t=>{const obj=parts.length>1?target[parts[0]]:target,k=parts.at(-1);if(from===undefined)from=G.copy(obj[k]);
        obj[k]=from instanceof G.Vec?from.lerp(to,t):G.lerpf(from,to,t);});
    }
    kill(){tweens.delete(this);}
    tick(dt){this.elapsed+=dt;for(const s of this.tracks){const elapsed=this.elapsed-s.start-s.delay;if(elapsed<0||s.done)continue;
      let t=s.duration?Math.min(1,elapsed/s.duration):1;s.done=t>=1;
      if(s.trans===1)t=1-(1-t)**2;else if(s.trans===2)t=1+2.70158*(t-1)**3+1.70158*(t-1)**2;s.apply(t);}
      if(this.tracks.every(s=>s.done)){this.kill();this.finished.emit();}}
  }
  class ShaderMaterial extends Base {params={};set_shader_parameter(k,v){this.params[k]=v;}}
  class AudioStreamRandomizer extends Base {add_stream(_,s){this.source=s;}}
  const players=new Set();
  let mixer;
  const buffers=new Map();
  async function warmAudio(){
    if(location.protocol==='file:'||!(window.AudioContext||window.webkitAudioContext))return;
    try{mixer=new (window.AudioContext||window.webkitAudioContext)({latencyHint:'interactive'});}catch{return;}
    await Promise.all(Object.keys(G.assets).filter(p=>p.endsWith('.wav')).map(async path=>{
      try{const response=await fetch(path.slice(6));if(response.ok)buffers.set(path,await mixer.decodeAudioData(await response.arrayBuffer()));}catch{/* Media elements also support the original WAV. */}
    }));
  }
  function resumeAudio(){if(mixer?.state==='suspended')mixer.resume().catch(()=>{});}
  const oggSupported=!!new Audio().canPlayType('audio/ogg; codecs="vorbis"');
  function voice(stream,volume,pitch,finish){
    const data=buffers.get(stream.path);
    if(data&&mixer?.state==='running'){
      const source=mixer.createBufferSource(),gain=mixer.createGain();source.buffer=data;source.playbackRate.value=pitch;
      gain.gain.value=volume;source.connect(gain);gain.connect(mixer.destination);
      source.onended=()=>{source.disconnect();gain.disconnect();finish();};source.start();
      return {set volume(v){gain.gain.value=v;},pause(){try{source.stop();}catch{}},loop:false};
    }
    let url=stream.path.slice(6);
    if(url.endsWith('.ogg')&&!oggSupported)url=url.replace(/\.ogg$/,'.m4a');
    const a=new Audio(url);a.loop=stream.path.endsWith('.ogg');a.volume=volume;a.playbackRate=pitch;a.preservesPitch=false;
    a.onended=finish;a.play().catch(()=>{});return a;
  }
  class AudioStreamPlayer extends Node {
    voices=[];playing=false;_volume=1;max_polyphony=1;
    set volume_linear(v){this._volume=v;for(const a of this.voices)a.volume=G.clampf(v,0,1);}
    get volume_linear(){return this._volume;}
    play(){if(!this.stream)return;const stream=this.stream.source??this.stream;
      while(this.voices.length>=this.max_polyphony)this.voices.shift().pause();
      let pitch=this.pitch_scale??1,volume=this._volume;
      if(this.stream.source){pitch*=Math.pow(this.stream.random_pitch,Math.random()*2-1);volume*=G.db_to_linear((Math.random()*2-1)*this.stream.random_volume_offset_db);}
      const a=voice(stream,G.clampf(volume,0,1),pitch,()=>{this.voices=this.voices.filter(v=>v!==a);this.playing=this.voices.length>0;});
      this.voices.push(a);this.playing=true;players.add(this);}
    stop(){for(const a of this.voices)a.pause();this.voices=[];this.playing=false;players.delete(this);}
  }
  const bindings=new Map(),held=new Map(),just=new Set();
  const Input={is_action_pressed:a=>!!held.get(a)?.size,is_action_just_pressed:a=>just.has(a),
    press(a,source){if(!a)return;if(!this.is_action_pressed(a))just.add(a);if(!held.has(a))held.set(a,new Set());held.get(a).add(source);},release(a,source){held.get(a)?.delete(source);},
    reset(){just.clear();held.clear();},endTick(){just.clear();}};
  class InputEvent extends Base {static DEVICE_ID_EMULATION=-1;is_action_pressed(){return false;}}
  class InputEventKey extends InputEvent {
    is_action_pressed(a){return this.pressed && (bindings.get(this.physical_keycode)===a || ({Tab:this.shift_pressed?'ui_focus_prev':'ui_focus_next',ArrowDown:'ui_down',ArrowUp:'ui_up',ArrowRight:'ui_right',ArrowLeft:'ui_left'})[this.physical_keycode]===a);}
  }
  class MouseButton extends InputEvent {is_canceled(){return !!this.canceled;}}
  class MouseMotion extends InputEvent {}
  const OS={has_feature(k){return k==='web'||(k==='mobile'&&touch)||(k==='web_ios'&&/iPad|iPhone/.test(navigator.userAgent))||(k==='web_android'&&/Android/i.test(navigator.userAgent));},get_user_data_dir:()=>'user://火山的瘦身日记',shell_open:url=>window.open(url,'_blank','noopener,noreferrer')};
  Object.assign(G,{canvas,touch,viewport,tree,gameWindow,Engine,tweens,players,warmAudio,resumeAudio,bindings,Input,OS,Node,Node2D:Node,CanvasLayer:Node,CanvasGroup:class extends Node{},Control,Label,Button,Panel,ColorRect,Sprite2D,TouchScreenButton,CenterContainer,SubViewport,
    CircleShape2D:Base,CanvasItemMaterial:Base,ButtonGroup:Base,StyleBoxTexture:class extends Style{},StyleBoxFlat:Style,StyleBoxEmpty:class extends Base{},Theme,ShaderMaterial,ConfirmationDialog:Dialog,
    AudioStreamPlayer,AudioStreamRandomizer,Timer,Tween,HSlider:Slider,VScrollBar,InputEvent,InputEventKey,InputEventMouseButton:MouseButton,InputEventMouseMotion:MouseMotion,
    Window:{CONTENT_SCALE_ASPECT_KEEP:0,CONTENT_SCALE_ASPECT_EXPAND:1},TextServer:{AUTOWRAP_WORD_SMART:1,VC_CHARS_AFTER_SHAPING:1},
    DisplayServer:{get_name:()=>'web',is_touchscreen_available:()=>touch,get_display_safe_area:()=>G.safeArea??R(V(),viewport.size)},
    Performance:{TIME_PROCESS:0,TIME_PHYSICS_PROCESS:1,get_monitor:i=>(G.timings??[0,0])[i]},
    InputMap:{has_action:a=>[...bindings.values()].includes(a),add_action(){},action_add_event:(a,e)=>bindings.set(e.physical_keycode,a)},
    HORIZONTAL_ALIGNMENT_LEFT:0,HORIZONTAL_ALIGNMENT_CENTER:1,HORIZONTAL_ALIGNMENT_RIGHT:2,VERTICAL_ALIGNMENT_TOP:0,VERTICAL_ALIGNMENT_CENTER:1,
    MOUSE_FILTER_IGNORE:2,MOUSE_BUTTON_LEFT:1,MOUSE_BUTTON_MASK_LEFT:1,MOUSE_BUTTON_WHEEL_UP:4,MOUSE_BUTTON_WHEEL_DOWN:5,SIDE_RIGHT:2,
    NOTIFICATION_APPLICATION_FOCUS_OUT:1,NOTIFICATION_WM_WINDOW_FOCUS_OUT:2,NOTIFICATION_WM_CLOSE_REQUEST:3,NOTIFICATION_VISIBILITY_CHANGED:4});
  for(const c of ['D','E','M','Q','S','V','W'])G['KEY_'+c]='Key'+c;
  Object.assign(G,{KEY_F9:'F9',KEY_ESCAPE:'Escape',KEY_DOWN:'ArrowDown',KEY_UP:'ArrowUp',KEY_SPACE:'Space',KEY_SHIFT:'ShiftLeft'});
})();
