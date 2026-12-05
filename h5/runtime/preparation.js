// Prepare drawable images before entering a scene. A running course never waits for art.
(() => {
  const {art,routes,daily,challenge,game}=G.scripts;
  const asset='res://assets/';
  const imagePaths=Object.keys(G.assets).filter(p=>Array.isArray(G.assets[p]));
  const panoramas=routes.SCENES.map((_,i)=>routes.backdrop_path(i,true));
  const gymSheets=challenge.TIERS.map(tier=>asset+'stations/gym-'+tier+'.png');
  const variants=new Set([...panoramas,...gymSheets,...art.SLIDE_PATHS,...art.EXHAUSTED_PATHS]);
  const titlePaths=new Set([
    ...art.RUN_ATLAS_PATHS,...imagePaths.filter(p=>p.includes('/title-blends/')||p.includes('/interface/')),
    panoramas[0],art.SHADOW.path,art.COIN.path,art.SPARK.path,art.FIRE.path,asset+'foreground/stone-road.png'
  ]);
  const menuPaths=[],shopAndDietPaths=[],coursePaths=[];
  for(const path of imagePaths){
    if(titlePaths.has(path)||variants.has(path))continue;
    const courseOnly=/\/(foreground|stations|track)\//.test(path)&&!path.includes('/track/training/');
    if(courseOnly)coursePaths.push(path);
    else if(path.includes('/track/training/')||path.includes('/shop-')||
      Object.values(game.MENU_BACKDROP_PATHS).includes(path))shopAndDietPaths.push(path);
    else menuPaths.push(path);
  }

  class ImageGroup {
    constructor(paths){this.paths=paths;this.ready=false;this.job=null;}
    get completed(){return this.paths.reduce((sum,path)=>sum+Number(!!G.load(path).bitmap),0);}
    prepare(){
      if(this.ready)return Promise.resolve();
      if(!this.job){
        const queue=this.paths.values();
        const worker=async()=>{for(const path of queue)await G.load(path).prepare();};
        this.job=Promise.all([worker(),worker(),worker()])
          .then(()=>{this.ready=true;}).finally(()=>{this.job=null;});
      }
      return this.job;
    }
  }
  const title=new ImageGroup([...titlePaths]),menus=new ImageGroup(menuPaths),shopAndDiet=new ImageGroup(shopAndDietPaths);
  const overlay=document.querySelector('#loading'),meter=document.querySelector('#load-meter');
  const message=document.querySelector('#load-message'),percent=document.querySelector('#load-percent');
  let refreshTimer;
  function showProgress(label,read){
    clearInterval(refreshTimer);
    message.textContent=label;
    const update=()=>{
      const [done,total]=read();
      const value=Math.floor(100*done/total);
      meter.style.setProperty('--done',String(done/total));
      meter.setAttribute('aria-valuenow',String(value));
      percent.textContent=value+'%';
    };
    update();
    refreshTimer=setInterval(update,80);
    meter.hidden=false;overlay.hidden=false;
  }
  function hideProgress(){
    clearInterval(refreshTimer);
    overlay.hidden=true;
  }
  G.showLoadingError=error=>{
    clearInterval(refreshTimer);
    message.textContent='运行出错 · '+(error?.message??error);
    percent.textContent='';meter.hidden=true;overlay.hidden=false;
  };
  G.prepareStartup=async attach=>{
    const fonts=['Diary','DiaryTitle','DiaryNumber'];
    // Font faces, sound preparation, local saves and scene initialization each count once.
    const total=title.paths.length+fonts.length+3;
    let finished=0;
    const count=async task=>{await task;finished++;};
    showProgress('正在准备开场画面…',()=>[title.completed+finished,total]);
    await Promise.all([title.prepare(),...fonts.map(f=>count(document.fonts.load('24px '+f))),
      count(G.warmAudio()),count(G.migrate().catch(()=>{}))]);
    message.textContent='正在读取进度…';
    await count(attach());
    hideProgress();
  };

  G.BrowserGame=class extends game {
    courseImages(){
      const district=routes.chapter(this.profile.completed),tier=daily.portrait_index(this.profile.weight);
      const key=district+'/'+tier;
      if(this.courseGroup?.key===key)return this.courseGroup;
      const previous=this.courseGroup;
      const specific=[panoramas[district],art.SLIDE_PATHS[tier],art.EXHAUSTED_PATHS[tier],gymSheets[tier]];
      this.courseGroup=new ImageGroup([...specific,...coursePaths]);
      Object.assign(this.courseGroup,{key,specific});
      if(previous){
        const discard=()=>{
          for(const p of previous.specific){
            if(!titlePaths.has(p)&&!this.courseGroup.specific.includes(p))G.load(p).release();
          }
        };
        if(previous.job)previous.job.then(discard,discard);else discard();
      }
      return this.courseGroup;
    }
    afterImages(groups,label,enter){
      if(this.preparingScene)return;
      if(groups.every(group=>group.ready)){enter();return;}
      this.preparingScene=true;
      const total=groups.reduce((sum,g)=>sum+g.paths.length,0);
      const timer=setTimeout(()=>showProgress(label,()=>[groups.reduce((sum,g)=>sum+g.completed,0),total]),200);
      const finish=()=>{clearTimeout(timer);hideProgress();this.preparingScene=false;};
      const prepare=async()=>{for(const group of groups)await group.prepare();};
      prepare().then(()=>{finish();enter();},()=>{
        finish();
        this._toast('图片加载失败，请检查网络后再试');
      });
    }
    _open(screen){
      const special=screen==='shop'||screen==='diet';
      if(screen!=='title'&&screen!=='run'&&(!menus.ready||(special&&!shopAndDiet.ready))){
        const label=screen==='shop'?'正在准备商店…':screen==='diet'?'正在准备配餐…':'正在准备游戏画面…';
        this.afterImages(special?[menus,shopAndDiet]:[menus],label,()=>this._open(screen));
        return;
      }
      super._open(screen);
      if(['title','hub','bank'].includes(screen)){
        // Finish menu art first, then use time on the title, in the hub or at settlement.
        menus.prepare().then(()=>shopAndDiet.prepare()).then(()=>{
          if(!this.run)return this.courseImages().prepare();
        }).catch(()=>{/* A foreground entry retries a failed prefetch. */});
      }
    }
    _start(){
      if(G.is_instance_valid(this.run))return;
      this.afterImages([menus,shopAndDiet,this.courseImages()],'正在准备赛道…',()=>super._start());
    }
  };
})();
