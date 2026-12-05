(() => {
  const {Vector2:V,Rect2:R,Color,Base}=G;
  const context=G.canvas.getContext('2d',{alpha:false});
  let ctx=context, baseMatrix;
  const canvasOf=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
  const resources=new Map(),pending=new Set();let textureId=0;
  class Texture extends Base {
    constructor(path,w,h,url=path.slice(6)){super();Object.assign(this,{path,w,h,url});this.id=++textureId;}
    get_size(){return V(this.w,this.h);}get_width(){return this.w;}get_height(){return this.h;}get_rid(){return this;}
    get bitmap(){
      if(!this.image){this.image=new Image();this.image.src=this.url;const p=this.image.decode();pending.add(p);p.then(()=>pending.delete(p),e=>{pending.delete(p);console.error('图片加载失败',this.path,e);});}
      return this.image.complete && this.image.naturalWidth ? this.image : null;
    }
  }
  class AtlasTexture extends Base {
    get_size(){return this.region.size.clone();}get_width(){return this.region.size.x;}get_height(){return this.region.size.y;}
  }
  class Font extends Base {
    constructor(family='Diary'){super();this.family=family;}
    css(s){return s+'px '+(this.base_font?.family??this.family)+', "Microsoft YaHei", sans-serif';}
    get_string_size(text,align,width,size=16){ctx.save();ctx.font=this.css(size);const w=ctx.measureText(text).width;ctx.restore();return V(Math.round(w),this.get_ascent(size)+this.get_descent(size));}
    get_ascent(size){return Math.ceil(size*({Diary:1.16,DiaryTitle:.88,DiaryNumber:1}[this.base_font?.family??this.family]));}
    get_descent(size){return Math.ceil(size*({Diary:.288,DiaryTitle:.12,DiaryNumber:.2}[this.base_font?.family??this.family]));}
  }
  function load(path){
    if(path.endsWith('.gd'))return G.scripts[path.split('/').at(-1).slice(0,-3)];
    if(resources.has(path))return resources.get(path);
    const resource=G.resources[path],dims=G.assets[path];let obj=null;
    if(resource?.script){obj=G.scripts[resource.script].new();Object.assign(obj,resource.values);}
    else if(resource)obj={data:resource.data};
    else if(/\.ttf$|cjk.tres$/.test(path))obj=new Font(path.includes('Barlow')?'DiaryNumber':path.includes('ZCOOL')?'DiaryTitle':'Diary');
    else if(Array.isArray(dims))obj=new Texture(path,...dims);
    else if(dims)obj={path};
    resources.set(path,obj);return obj;
  }
  function imageFromCanvas(c){const img=new Texture('',c.width,c.height);Object.defineProperty(img,'bitmap',{get:()=>c});return img;}
  const ImageFactory={FORMAT_RGBA8:1,create_empty(w,h){const c=canvasOf(w,h),cx=c.getContext('2d'),pixels=cx.createImageData(w,h);
    return {get_width:()=>w,get_height:()=>h,set_pixel(x,y,color){const i=(y*w+x)*4;['r','g','b','a'].forEach((k,j)=>pixels.data[i+j]=color[k]*255);},
      fill(color){for(let y=0;y<h;y++)for(let x=0;x<w;x++)this.set_pixel(x,y,color);},finish(){cx.putImageData(pixels,0,0);return imageFromCanvas(c);}};}};
  const tinted=new Map();let cacheSize=0;
  function bitmap(tex,c){
    const source=tex?.bitmap;if(!source || !c || (c.r===1&&c.g===1&&c.b===1))return source;
    const key=tex.id+'|'+[c.r,c.g,c.b].map(v=>Math.round(v*255)).join(',');
    if(tinted.has(key))return tinted.get(key);
    const out=canvasOf(source.width,source.height),g=out.getContext('2d');g.drawImage(source,0,0);
    g.globalCompositeOperation='multiply';g.fillStyle=Color(c,1).css();g.fillRect(0,0,out.width,out.height);
    g.globalCompositeOperation='destination-in';g.drawImage(source,0,0);
    tinted.set(key,out);cacheSize+=out.width*out.height;
    while(cacheSize>14e6 && tinted.size>1){const old=tinted.keys().next().value,im=tinted.get(old);cacheSize-=im.width*im.height;tinted.delete(old);}
    return out;
  }
  function blit(tex,dest,source=null,tint=Color.WHITE){
    if(!tex||!dest.has_area()||tint.a<=0)return;
    if(tex instanceof AtlasTexture){const sub=source??R(V(),tex.get_size());source=R(G.add(tex.region.position,sub.position),sub.size);tex=tex.atlas;}
    const img=bitmap(tex,tint);if(!img)return;
    const s=source??R(0,0,img.width,img.height),d=dest;
    if(!s.has_area())return; const alpha=ctx.globalAlpha;ctx.globalAlpha=alpha*G.clampf(tint.a,0,1);
    ctx.drawImage(img,s.position.x,s.position.y,s.size.x,s.size.y,d.position.x,d.position.y,d.size.x,d.size.y);ctx.globalAlpha=alpha;
  }
  function ninePatch(style,r){
    const tex=style.texture,m=style.margin??0;
    if(!m){blit(tex,r,null,style.modulate_color);return;}
    const sx=[0,m,tex.w-m,tex.w],sy=[0,m,tex.h-m,tex.h],dx=[r.position.x,r.position.x+Math.min(m,r.size.x/2),r.end.x-Math.min(m,r.size.x/2),r.end.x],dy=[r.position.y,r.position.y+Math.min(m,r.size.y/2),r.end.y-Math.min(m,r.size.y/2),r.end.y];
    for(let i=0;i<3;i++)for(let j=0;j<3;j++)blit(tex,R(dx[i],dy[j],dx[i+1]-dx[i],dy[j+1]-dy[j]),R(sx[i],sy[j],sx[i+1]-sx[i],sy[j+1]-sy[j]),style.modulate_color);
  }
  function stylebox(style,r){
    if(!style||style instanceof G.StyleBoxEmpty||!r.has_area())return;
    if(style.expand)r=r.grow(style.expand);
    if(style instanceof G.StyleBoxTexture){ninePatch(style,r);return;}
    const b=style.border??0,x=r.position.x,y=r.position.y,w=r.size.x,h=r.size.y,rad=Math.min(style.radius??0,w/2,h/2);
    ctx.save();ctx.beginPath();ctx.roundRect(x+b/2,y+b/2,Math.max(0,w-b),Math.max(0,h-b),Math.max(0,rad-b/2));
    if(style.draw_center){if(style.shadow_size){ctx.shadowColor=style.shadow_color.css();ctx.shadowBlur=style.shadow_size;ctx.shadowOffsetY=style.shadow_offset.y;}ctx.fillStyle=style.bg_color.css();ctx.fill();ctx.shadowBlur=ctx.shadowOffsetY=0;ctx.shadowColor='transparent';}
    if(b){ctx.strokeStyle=style.border_color.css();ctx.lineWidth=b;ctx.stroke();}ctx.restore();
  }
  function path(points,closed=false){ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));if(closed)ctx.closePath();}
  function stroke(c,w){ctx.strokeStyle=c.css();ctx.lineWidth=w>0?w:1;ctx.lineJoin='round';ctx.stroke();}
  function text(font,p,value,alignment,width,size,color,outline=0){
    ctx.save();ctx.font=font.css(size);ctx.textBaseline='alphabetic';ctx.textAlign=['left','center','right'][alignment]??'left';
    ctx.translate(p.x+Math.max(0,width)*(alignment||0)/2,p.y);
    if(outline){ctx.lineWidth=outline*.5;ctx.lineJoin='round';ctx.strokeStyle=color.css();ctx.strokeText(value,0,0);}
    else{ctx.fillStyle=color.css();ctx.fillText(value,0,0);}ctx.restore();
  }
  function matrix(m){ctx.setTransform(baseMatrix);ctx.transform(m.a,m.b,m.c,m.d,m.e,m.f);}
  function triangle(points,uv,img,c){
    const [p,q,r]=points,[a,b,d]=uv.map(p=>V(p.x*img.width,p.y*img.height));
    const u=G.sub(b,a),v=G.sub(d,a),den=u.cross(v);if(Math.abs(den)<1e-9)return;
    const l=G.sub(q,p),m=G.sub(r,p),xx=(l.x*v.y-m.x*u.y)/den,xy=(m.x*u.x-l.x*v.x)/den,yx=(l.y*v.y-m.y*u.y)/den,yy=(m.y*u.x-l.y*v.x)/den;
    ctx.save();path(points,true);ctx.clip();ctx.transform(xx,yx,xy,yy,p.x-xx*a.x-xy*a.y,p.y-yx*a.x-yy*a.y);ctx.globalAlpha*=G.clampf(c.a,0,1);ctx.drawImage(img,0,0);ctx.restore();
  }
  function primitive(points,colors,uvs,tex){
    if(points.length<3)return;const c=colors[0]??Color.WHITE;
    if(tex){const img=bitmap(tex,c);if(!img)return;for(let i=1;i+1<points.length;i++)triangle([points[0],points[i],points[i+1]],[uvs[0],uvs[i],uvs[i+1]],img,c);return;}
    path(points,true);let fill=c.css();if(colors.length>1){const index=colors.findIndex(v=>v.css()!==fill);if(index>0){const end=points[index===2&&points.length===4?3:index],grad=ctx.createLinearGradient(points[0].x,points[0].y,end.x,end.y);grad.addColorStop(0,fill);grad.addColorStop(1,colors[index].css());fill=grad;}}ctx.fillStyle=fill;ctx.fill();
  }
  Object.assign(G.Node.prototype,{
    draw_texture_rect(tex,rect,tile,tint){if(this.material?.params?.cue_shape!==undefined){drawCue(this.material.params.cue_shape,tint);return;}blit(tex,rect,null,tex?.viewport&&tint?Color(1,1,1,tint.a):tint);},
    draw_texture_rect_region(tex,rect,region,tint){blit(tex,rect,region,tex?.viewport&&tint?Color(1,1,1,tint.a):tint);},
    draw_style_box:stylebox,draw_string:text,
    draw_string_outline(f,p,t,a,w,s,outline,c){text(f,p,t,a,w,s,c,outline);},
    draw_rect(r,c,filled=true,w=1){ctx.beginPath();ctx.rect(r.position.x,r.position.y,r.size.x,r.size.y);if(filled){ctx.fillStyle=c.css();ctx.fill();}else stroke(c,w);},
    draw_circle(p,r,c,filled=true,w=1){if(r<=0)return;ctx.beginPath();ctx.arc(p.x,p.y,r,0,Math.PI*2);if(filled){ctx.fillStyle=c.css();ctx.fill();}else stroke(c,w);},
    draw_arc(p,r,a,b,steps,c,w){if(r<0)return;ctx.beginPath();ctx.arc(p.x,p.y,r,a,b,b<a);stroke(c,w);},
    draw_line(a,b,c,w){path([a,b]);stroke(c,w);},draw_dashed_line(a,b,c,w,d=2){ctx.save();ctx.setLineDash([d,d]);path([a,b]);stroke(c,w);ctx.restore();},
    draw_polyline(points,c,w){path(points);stroke(c,w);},draw_colored_polygon(points,c){path(points,true);ctx.fillStyle=c.css();ctx.fill();},
    draw_primitive:primitive,draw_set_transform(p,rot=0,scale=V(1,1)){matrix(G.Transform2D(rot,scale,0,p));},draw_set_transform_matrix:matrix
  });
  const cueCache=new Map();
  function drawCue(shape,c){
    const key=[shape,c.r,c.g,c.b].join(',');if(!cueCache.has(key)){
      const n=96,canvas=canvasOf(n,n),g=canvas.getContext('2d'),im=g.createImageData(n,n);
      const segment=(x,y,a,b,z,w)=>{const dx=z-a,dy=w-b,t=G.clampf(((x-a)*dx+(y-b)*dy)/(dx*dx+dy*dy),0,1);return Math.hypot(x-a-dx*t,y-b-dy*t);};
      const polygon=[[.76,.24],[-.11,-.34],[-.11,-.07],[-.76,-.24],[.15,.34],[.15,.07]];
      for(let j=0;j<n;j++)for(let i=0;i<n;i++){
        const x=(i+.5)/n*2-1,y=(j+.5)/n*2-1,along=G.smoothstep(-.75,.58,x);let dist;
        if(shape===0)dist=Math.min(segment(x,y,-.65,0,.56,0),segment(x,y,.09,-.38,.56,0),segment(x,y,.09,.38,.56,0));
        else if(shape===1)dist=Math.min(segment(x,y,-.01,0,.56,0),Math.hypot(x+.46,y)+.015);
        else{let inside=false;dist=2;polygon.forEach(([a,b],k)=>{const [z,w]=polygon[(k+1)%6];dist=Math.min(dist,segment(x,y,a,b,z,w));if((b>y)!==(w>y)&&x<(z-a)*(y-b)/(w-b)+a)inside=!inside;});dist=(inside?-dist:dist)+.125;}
        const fill=1-G.smoothstep(.105,.145,dist),edge=1-G.smoothstep(.175,.215,dist),hi=shape?G.lerpf(.06,.24,along):along*.78;
        const col=Color(.19,.19,.21).lerp(c,.28).lerp(c.lerp(Color(1,.98,.87),hi),fill),p=(j*n+i)*4;
        im.data.set([col.r*255,col.g*255,col.b*255,edge*(shape?G.lerpf(.82,1,along):G.lerpf(.04,1,along))*255],p);
      }g.putImageData(im,0,0);cueCache.set(key,imageFromCanvas(canvas));
    }blit(cueCache.get(key),R(-.5,-.5,1,1),null,Color(1,1,1,c.a));
  }
  function textLines(n,value){
    const f=n.themeData.font??defaultFont,s=n.themeData.font_size??16;
    if(!n.autowrap_mode)return value.split('\n');
    const out=[];for(const para of value.split('\n')){let line='';for(const c of para){if(line && f.get_string_size(line+c,0,-1,s).x>n.size.x){out.push(line);line='';}line+=c;}out.push(line);}return out;
  }
  const defaultFont=new Font();
  let surfaces;
  function titleSprite(n,d,s,blend){
    const a=n.texture.bitmap,b=n.material.params.next_atlas?.bitmap,overlap=load('res://assets/title-blends/'+n._tier+'.png')?.bitmap;
    if(!a||!b||!overlap){blit(n.texture,d,s);return;}
    const w=s.size.x,h=s.size.y,x=s.position.x,y=s.position.y;
    if(!surfaces)surfaces=Array.from({length:3},()=>canvasOf(w,h).getContext('2d'));
    const [mask,first,second]=surfaces,fast=G.smoothstep(.42,.58,blend);
    function cell(g,img){g.drawImage(img,x,y,w,h,0,0,w,h);}
    for(const g of surfaces){g.globalAlpha=1;g.globalCompositeOperation='source-over';g.clearRect(0,0,w,h);}
    mask.fillStyle='rgba(255,255,255,'+fast+')';mask.fillRect(0,0,w,h);
    if(blend>=fast){mask.globalCompositeOperation='lighter';mask.globalAlpha=blend-fast;}
    else{mask.globalCompositeOperation='destination-out';mask.globalAlpha=(fast-blend)/fast;}
    cell(mask,overlap);cell(first,a);cell(second,b);
    first.globalCompositeOperation='destination-out';first.drawImage(mask.canvas,0,0);
    second.globalCompositeOperation='destination-in';second.drawImage(mask.canvas,0,0);
    first.globalCompositeOperation='lighter';first.drawImage(second.canvas,0,0);
    ctx.drawImage(first.canvas,d.position.x,d.position.y,d.size.x,d.size.y);
  }
  function widget(n){
    const bounds=R(V(),n.size),th=n.themeData??{};
    if(n instanceof G.ConfirmationDialog){
      stylebox(n.theme.items['AcceptDialog.panel'],bounds);
      text(defaultFont,V(15,27),n.title,0,-1,20,G.scripts.art.INK);
      n.dialog_text.split('\n').forEach((s,i)=>text(defaultFont,V(15,53+20*i),s,0,-1,14,G.scripts.art.INK));
    }else if(n instanceof G.ColorRect)n.draw_rect(bounds,n.color);
    else if(n instanceof G.Panel)stylebox(th.panel,bounds);
    else if(n instanceof G.Label){
      const button=n instanceof G.Button,st=n.disabled?'disabled':n.held||n.button_pressed?'pressed':n.hover?'hover':'normal';
      if(button&&n.material?.params.pulse_scale){const t=n.material.params.pulse_scale;ctx.translate(n.size.x*(1-t)/2,n.size.y*(1-t)/2);ctx.scale(t,t);}
      const style=button?(th[st]??th.normal):th.normal;stylebox(style,bounds);
      if(button&&G.viewport.showFocus&&G.viewport.focus===n)stylebox(th.focus,bounds);
      const font=th.font??defaultFont,size=th.font_size??16,lines=textLines(n,n.text),lineH=font.get_ascent(size)+font.get_descent(size)+3,align=n.horizontal_alignment??0;
      const tint=th[button&&st!=='normal'?'font_'+st+'_color':'font_color']??th.font_color??Color.WHITE;
      let remaining=n.visible_characters??-1;
      const top=n.vertical_alignment===0?0:Math.max(0,(n.size.y-(lines.length*lineH-3))/2);
      if(n.clip_text){ctx.save();ctx.beginPath();ctx.rect(0,0,n.size.x,n.size.y);ctx.clip();}
      for(let i=0;i<lines.length;i++){const line=remaining<0?lines[i]:lines[i].slice(0,remaining);if(remaining>=0)remaining=Math.max(0,remaining-line.length);
        text(font,V(0,Math.floor(top)+i*lineH+font.get_ascent(size)+(button?((style?.content_margin_top??0)-(style?.content_margin_bottom??0))/2:0)),line,align,n.size.x,size,tint);}
      if(n.clip_text)ctx.restore();
      if(n.icon){const scale=Math.min(1,(th.icon_max_width??n.icon.w)/n.icon.w,(n.size.y-6)/n.icon.h),size=G.mul(n.icon.get_size(),scale);blit(n.icon,R(G.mul(G.sub(n.size,size),.5),size));}
    }else if(n instanceof G.HSlider){
      const vertical=n instanceof G.VScrollBar;
      let t=(n.value-n.min_value)/Math.max(1,n.max_value-n.min_value-n.page);if(n.layout_direction===G.Control.LAYOUT_DIRECTION_RTL)t=1-t;
      const track=vertical?bounds:R(0,n.size.y/2-3,n.size.x,6);
      if(th.slider||th.scroll)stylebox(th.slider??th.scroll,track);else n.draw_rect(track,Color('#ac9782'));
      if(vertical){const h=Math.min(n.size.y,n.size.y*(n.page||1)/Math.max(1,n.max_value-n.min_value));stylebox(th.grabber??G.scripts.ui.color_style(Color('#e7ca99'),Color('#846a50'),4),R(0,(n.size.y-h)*t,n.size.x,h));}
      else{
        const x=8+(n.size.x-16)*t,fill=(n.hover||n.held?th.grabber_area_highlight:null)??th.grabber_area;
        if(fill)stylebox(fill,R(track.position.x,track.position.y,Math.max(0,x-track.position.x),track.size.y));
        n.draw_circle(V(x,n.size.y/2),8,Color(n.held?'#ffffff':'#dadada'));n.draw_circle(V(x,n.size.y/2),8,Color('#5e5e5e'),false,1);
      }
    }else if(n instanceof G.Sprite2D&&n.texture){
      const w=n.texture.w/n.hframes,h=n.texture.h/n.vframes,s=R((n.frame%n.hframes)*w,Math.floor(n.frame/n.hframes)*h,w,h),d=R(n.offset.x-w/2,n.offset.y-h/2,w,h);
      const blend=n.material?.params.weight_blend??0;if(blend)titleSprite(n,d,s,blend);else blit(n.texture,d,s);
    }
  }
  function flatten(root,inner=false){
    const nodes=[];
    function visit(n,world,alpha,z,clips){
      if(!n.visible||n._dead||n instanceof G.SubViewport&&!inner)return;
      if(n.preset===G.Control.PRESET_FULL_RECT&&n.parent)n.size=V(n.parent.size);
      if(n.parent instanceof G.CenterContainer){n.size=V(n.custom_minimum_size);n.position=G.mul(G.sub(n.parent.size,n.size),.5);}
      const m=world.multiply(n.localTransform),opacity=alpha*n.modulate.a,depth=z+n.z_index;
      const next=n.clip_contents?[...clips,m.multiply(R(V(),n.size))]:clips;
      nodes.push({n,m,opacity:opacity*n.self_modulate.a,z:depth,clips:next});for(const c of n.children)visit(c,m,opacity*(n.constructor===G.CanvasGroup?n.self_modulate.a:1),depth,next);
    }
    visit(root,new G.Matrix(),1,0,[]);return nodes.sort((a,b)=>a.z-b.z);
  }
  function drawNodes(nodes,transform){
    for(const entry of nodes){
      const {n,opacity,clips}=entry,m=n.transform?n.get_global_transform_with_canvas():entry.m;
      if(opacity<=0)continue;ctx.save();ctx.setTransform(transform);for(const r of clips){ctx.beginPath();ctx.rect(r.position.x,r.position.y,r.size.x,r.size.y);ctx.clip();}
      ctx.transform(m.a,m.b,m.c,m.d,m.e,m.f);baseMatrix=ctx.getTransform();ctx.globalAlpha=G.clampf(opacity,0,1);
      widget(n);n._draw?.();n.draw.emit();ctx.restore();
    }
  }
  function viewportTexture(buffer){
    const c=canvasOf(buffer.size.x,buffer.size.y),t=new Texture('',c.width,c.height);t.viewport=true;
    Object.defineProperty(t,'bitmap',{get(){if(buffer.render_target_update_mode===1){buffer.render_target_update_mode=0;const prev=ctx,old=baseMatrix;ctx=c.getContext('2d');ctx.clearRect(0,0,c.width,c.height);drawNodes(flatten(buffer,true),new DOMMatrix());ctx=prev;baseMatrix=old;}return c;}});return t;
  }
  function render(root,x,y,scale){
    ctx=context;ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='#304441';ctx.fillRect(0,0,G.canvas.width,G.canvas.height);
    const nodes=flatten(root);ctx.save();ctx.beginPath();ctx.rect(x,y,G.viewport.size.x*scale,G.viewport.size.y*scale);ctx.clip();
    drawNodes(nodes,new DOMMatrix([scale,0,0,scale,x,y]));ctx.restore();return nodes;
  }
  Object.assign(G,{load,preload:load,Texture,AtlasTexture,FontVariation:Font,Image:ImageFactory,ImageTexture:{create_from_image:i=>i.finish()},render,flatten,textLines,viewportTexture,
    ResourceLoader:{exists:p=>Object.hasOwn(G.assets,p)||Object.hasOwn(G.resources,p),load},
    RenderingServer:{canvas_item_add_triangle_array(item,idx,points,colors,uvs,unused,bones,tex){for(let i=0;i<idx.length;i+=3){const k=idx.slice(i,i+3);primitive(k.map(j=>points[j]),colors,k.map(j=>uvs[j]),tex);}}},
    async warm(){const title=G.scripts.art.RUN_ATLAS_PATHS;for(const p of [...title,...title.slice(1).map((_,i)=>'res://assets/title-blends/'+i+'.png'),'res://assets/backgrounds/riverside-panorama.jpg','res://assets/foreground/stone-road.png','res://assets/interface/panel.svg','res://assets/interface/button.svg','res://assets/interface/button-primary.svg']){void load(p)?.bitmap;}
      await Promise.all([...pending,...['Diary','DiaryTitle','DiaryNumber'].map(f=>document.fonts.load('24px '+f))]);}
  });
})();
