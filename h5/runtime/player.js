(() => {
  const {canvas,viewport,Engine,Vector2:V}=G;
  const stage=document.querySelector('#stage'),loading=document.querySelector('#loading');
  // Pointer events drive gameplay. Cancel the parallel native gestures only inside the game.
  function suppressBrowserGesture(event){if(event.cancelable)event.preventDefault();}
  for(const type of ['selectstart','dragstart','contextmenu','touchstart','touchmove','touchend','gesturestart','gesturechange','gestureend']){
    stage.addEventListener(type,suppressBrowserGesture,{capture:true,passive:false});
  }
  let root,screenScale=1,offset=V(),last=0,accumulator=0,frame=0,boundsKey='';
  const grabs=new Map();let hovered=null;
  function size(){
    const w=stage.clientWidth,h=stage.clientHeight,dpr=window.devicePixelRatio||1;
    const bw=Math.max(1,Math.round(w*dpr)),bh=Math.max(1,Math.round(h*dpr));
    const key=[w,h,dpr,G.gameWindow.content_scale_aspect].join(':');if(key===boundsKey)return;boundsKey=key;
    if(canvas.width!==bw||canvas.height!==bh){canvas.width=bw;canvas.height=bh;}
    screenScale=Math.min(bw/1280,bh/720);
    const logical=G.gameWindow.content_scale_aspect===1?V(bw/screenScale,bh/screenScale):V(1280,720);
    offset=V((bw-logical.x*screenScale)/2,(bh-logical.y*screenScale)/2);
    const css=getComputedStyle(stage),sides=['left','top','right','bottom'].map(side=>parseFloat(css.getPropertyValue('--safe-'+side))||0);
    if(css.transform!=='none')sides.push(sides.shift());
    const [l,t,r,b]=sides.map(v=>v*dpr/screenScale),safe=G.Rect2(l,t,logical.x-l-r,logical.y-t-b);
    if(!G.eq(logical,viewport.size)||!G.eq(safe,G.safeArea)){viewport.size=logical;G.safeArea=safe;viewport.size_changed.emit();}
  }
  function walk(n,fn){
    if(n._dead||!n._attached)return;
    fn(n);for(const c of [...n.children])walk(c,fn);
  }
  function fail(error){cancelAnimationFrame(frame);loading.hidden=false;loading.querySelector('span').textContent='运行出错 · '+(error?.message??error);console.error(error);}
  function loop(now){
    try{size();
      const dt=Math.min(.133,Math.max(0,(now-(last||now))/1000));last=now;
      const tick=1/Engine.physics_ticks_per_second;accumulator=Math.min(accumulator+dt,tick*Engine.max_physics_steps_per_frame);
      const start=performance.now();
      while(accumulator+1e-9>=tick){
        walk(root,n=>{if(n.active)n._physics_process?.(tick*Engine.time_scale);});G.Input.endTick();accumulator-=tick;
      }Engine.fraction=Math.max(0,accumulator/tick);const afterPhysics=performance.now();
      walk(root,n=>{if(!n.active)return;if(n._processing)n._process?.(dt*Engine.time_scale);if(n instanceof G.Timer)n.tick(dt*(n.ignore_time_scale?1:Engine.time_scale));});
      for(const tw of [...G.tweens]){if(tw.owner._dead)tw.kill();else if(tw.owner.active)tw.tick(dt*(tw.real?1:Engine.time_scale));}
      G.render(root,offset.x,offset.y,screenScale);G.timings=[(performance.now()-start)/1000,(afterPhysics-start)/1000];
      if(dt)Engine.fps=G.lerpf(Engine.fps,1/dt,.05);frame=requestAnimationFrame(loop);
    }catch(e){fail(e);}
  }
  function point(e){
    const r=canvas.getBoundingClientRect(),rot=getComputedStyle(stage).transform!=='none';
    const x=rot?(e.clientY-r.top)/r.height:(e.clientX-r.left)/r.width;
    const y=rot?(r.right-e.clientX)/r.width:(e.clientY-r.top)/r.height;
    return V((x*canvas.width-offset.x)/screenScale,(y*canvas.height-offset.y)/screenScale);
  }
  function hit(at){
    if(!root)return null;const modal=root.clear_save_dialog?.visible?root.clear_save_dialog:null;
    for(const {n,m,clips} of G.flatten(root).reverse()){
      if(!n.active||!(n instanceof G.Control||n instanceof G.TouchScreenButton)||n.mouse_filter===2||clips.some(c=>!c.has_point(at)))continue;
      if(modal&&n!==modal&&n.parent!==modal)continue;
      if(n._has_point(m.affine_inverse().multiply(at)))return n;
    }return null;
  }
  function deliver(event){
    viewport.handled=false;if(!root)return;
    const nodes=[];walk(root,n=>{if(n.active&&n._receivesInput&&n._input)nodes.push(n);});
    for(const n of nodes.reverse()){if(viewport.handled)break;n._input(event);}
  }
  function gui(n,e,at){
    for(let p=n;p&&!p._dead;p=p.parent){
      if(!(p instanceof G.Control))continue;
      e.position=p.get_global_transform_with_canvas().affine_inverse().multiply(at);
      p.gui_input.emit(e);if(!viewport.handled)p._gui_input?.(e);
      if(viewport.handled||p.mouse_filter===0)break;
    }
  }
  function slider(n,at){
    const p=n.get_global_transform_with_canvas().affine_inverse().multiply(at);
    let t=n instanceof G.VScrollBar?p.y/n.size.y:(p.x-8)/(n.size.x-16);
    if(n.layout_direction===G.Control.LAYOUT_DIRECTION_RTL)t=1-t;
    n.value=n.min_value+G.clampf(t,0,1)*(n.max_value-n.page-n.min_value);
  }
  function press(n,source,at){
    if(n instanceof G.Button||n instanceof G.TouchScreenButton){
      if(n.disabled)return;n.held=true;
      if(n instanceof G.TouchScreenButton){G.Input.press(n.action,source);n.pressed.emit();}
      else{n.grab_focus();n.button_down.emit();}
    }else if(n instanceof G.HSlider){n.grab_focus();n.held=true;n.drag_started.emit();n._startValue=n.value;slider(n,at);}
  }
  function release(n,source,activate){
    if(!n)return;
    if(n._dead){if(n instanceof G.TouchScreenButton)G.Input.release(n.action,source);return;}
    if(n instanceof G.TouchScreenButton){G.Input.release(n.action,source);n.held=G.Input.is_action_pressed(n.action);n.released.emit();}
    else if(n instanceof G.Button&&n.held){
      n.held=false;n.button_up.emit();
      if(activate&&!n.disabled&&!n._dead){if(n.toggle_mode){if(n.button_group){walk(root,b=>{if(b.button_group===n.button_group)b.button_pressed=false;});}n.button_pressed=true;}n.pressed.emit();}
    }else if(n instanceof G.HSlider){n.held=false;n.drag_ended.emit(n.value!==n._startValue);}
  }
  function unlockAudio(){G.resumeAudio();for(const player of G.players)for(const a of player.voices)if(a.loop&&a.paused)a.play().catch(()=>{});}
  function pointer(e){
    if(!root||root.preparingScene)return;e.preventDefault();
    const at=point(e),over=hit(at),id=e.pointerId,down=e.type==='pointerdown',move=e.type==='pointermove',cancel=e.type==='pointercancel';
    const ev=move?new G.InputEventMouseMotion():new G.InputEventMouseButton();
    Object.assign(ev,{position:at,global_position:at,pressed:down,button_mask:e.buttons&1,button_index:1,canceled:cancel,device:e.pointerType==='touch'?-1:0});
    if(down){viewport.showFocus=e.pointerType!=='touch';unlockAudio();canvas.focus({preventScroll:true});canvas.setPointerCapture(id);}
    if(move&&e.pointerType==='mouse'){if(hovered)hovered.hover=false;hovered=over;if(over)over.hover=true;canvas.style.cursor=over instanceof G.Button&&!over.disabled?'pointer':'default';}
    deliver(ev);const n=grabs.get(id)??over;
    if(!viewport.handled&&n&&!n._dead)gui(n,ev,at);
    if(down&&over&&!over._dead){grabs.set(id,over);press(over,id,at);}
    else if(move&&grabs.get(id) instanceof G.HSlider)slider(n,at);
    else if(!move&&!down){release(grabs.get(id),id,!cancel&&n===over);grabs.delete(id);}
  }
  for(const type of ['pointerdown','pointermove','pointerup','pointercancel'])canvas.addEventListener(type,pointer);
  canvas.addEventListener('wheel',e=>{e.preventDefault();const at=point(e),n=hit(at);if(!n)return;
    if(n instanceof G.VScrollBar)n.value+=Math.sign(e.deltaY);
    else{viewport.handled=false;gui(n,Object.assign(new G.InputEventMouseButton(),{pressed:true,button_index:e.deltaY<0?4:5}),at);}}, {passive:false});
  let armed=null;
  function key(e){
    if(!root||root.preparingScene||e.metaKey||e.ctrlKey||e.altKey)return;
    const code=e.code==='ShiftRight'?'ShiftLeft':e.code,down=e.type==='keydown',action=G.bindings.get(code);
    if(!action&&!['Enter','NumpadEnter','Tab','Escape','F9','KeyM','KeyQ','KeyV','ArrowLeft','ArrowRight'].includes(code))return;
    e.preventDefault();if(down){viewport.showFocus=true;unlockAudio();}
    const ev=Object.assign(new G.InputEventKey(),{physical_keycode:code,pressed:down,echo:e.repeat,shift_pressed:e.shiftKey});
    if(root.clear_save_dialog.visible&&code==='Escape'&&down){root.clear_save_dialog.hide();return;}
    deliver(ev);
    if(action){if(down&&!e.repeat&&!viewport.handled)G.Input.press(action,e.code);else if(!down)G.Input.release(action,e.code);}
    if(viewport.handled)return;
    const focus=viewport.focus;
    if(down&&(code==='Tab'||code.startsWith('Arrow'))){
      const modal=root.clear_save_dialog.visible?root.clear_save_dialog:null;
      const buttons=G.flatten(root).map(x=>x.n).filter(n=>(n instanceof G.Button||n instanceof G.HSlider)&&n.focus_mode!==G.Control.FOCUS_NONE&&n.active&&!n.disabled&&(!modal||n.parent===modal));
      if(code==='Tab'){if(buttons.length)buttons[G.posmod(buttons.indexOf(focus)+(e.shiftKey?-1:1),buttons.length)].grab_focus();}
      else if(focus instanceof G.HSlider&&focus.is_visible_in_tree()){
        const forward=['ArrowRight','ArrowUp'].includes(code);focus.value+=focus.step*(forward?1:-1)*(focus.layout_direction===G.Control.LAYOUT_DIRECTION_RTL?-1:1);
      }else if(root.screen!=='run'||root.paused||root.challenge||root.test_panel.visible){
        const center=n=>n.get_global_transform_with_canvas().multiply(G.mul(n.size,.5));
        if(!buttons.includes(focus))buttons[0]?.grab_focus();
        else{const pos=center(focus),dir={ArrowUp:V(0,-1),ArrowRight:V(1,0),ArrowDown:V(0,1),ArrowLeft:V(-1,0)}[code];
          let nearest=null,best=Infinity;
          for(const n of buttons){const diff=G.sub(center(n),pos),ahead=diff.dot(dir),across=Math.abs(diff.cross(dir));
            if(ahead<=0||across>ahead*2)continue;const cost=ahead+across*3;if(cost<best){best=cost;nearest=n;}}
          nearest?.grab_focus();}
      }
    }
    if((code==='Enter'||code==='NumpadEnter'||code==='Space')&&focus instanceof G.Button&&focus.is_visible_in_tree()&&focus.active&&!focus.disabled){
      if(down&&!e.repeat){armed=focus;press(focus,'keyboard');}
      else if(!down&&armed){release(armed,'keyboard',armed===focus);armed=null;}
    }
  }
  addEventListener('keydown',key);addEventListener('keyup',key);
  addEventListener('resize',()=>{boundsKey='';});
  function blur(){if(!root)return;for(const [id,n] of grabs)release(n,id,false);grabs.clear();G.Input.reset();armed=null;walk(root,n=>{n._notification?.(G.NOTIFICATION_WM_WINDOW_FOCUS_OUT);n._notification?.(G.NOTIFICATION_APPLICATION_FOCUS_OUT);});last=0;accumulator=0;}
  addEventListener('blur',blur);document.addEventListener('visibilitychange',()=>{if(document.hidden)blur();});
  addEventListener('pagehide',()=>{root?._save_volume();});
  async function start(){
    const toyHost=window.toy||new URLSearchParams(location.search).get('toy')==='1'||/biliapp|biliDroid/i.test(navigator.userAgent)||/(^|\.)(bilibili\.com|hdslb\.com)$/.test(location.hostname)||/https:\/\/[^/]*(?:bilibili\.com|biligame\.com)\//.test(document.referrer);
    if(toyHost){const sdk=loadToySdk().catch(()=>null);window.toyCloudSave=createToyCloudSave(sdk);if(G.touch)void requestToyLandscape(sdk);}
    await Promise.all([G.warm(),G.warmAudio(),G.migrate().catch(()=>{})]);
    size();root=G.BrowserGame.new();G.root=root;await root.attach();
    loading.hidden=true;frame=requestAnimationFrame(loop);canvas.focus({preventScroll:true});
  }
  start().catch(fail);
})();
