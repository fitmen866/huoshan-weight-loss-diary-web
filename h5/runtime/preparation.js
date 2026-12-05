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
  G.warm=()=>Promise.all([title.prepare(),...['Diary','DiaryTitle','DiaryNumber'].map(f=>document.fonts.load('24px '+f))]);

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
    afterImages(group,message,enter){
      if(this.preparingScene)return;
      if(group.ready){enter();return;}
      this.preparingScene=true;
      const overlay=document.querySelector('#loading'),label=overlay.querySelector('span');
      const timer=setTimeout(()=>{label.textContent=message;overlay.hidden=false;},200);
      const finish=()=>{clearTimeout(timer);overlay.hidden=true;this.preparingScene=false;};
      group.prepare().then(()=>{finish();enter();},()=>{
        finish();
        this._toast('图片加载失败，请检查网络后再试');
      });
    }
    _open(screen){
      if(screen!=='title'&&screen!=='run'&&!menus.ready){
        this.afterImages(menus,'正在准备游戏画面…',()=>this._open(screen));
        return;
      }
      if((screen==='shop'||screen==='diet')&&!shopAndDiet.ready){
        this.afterImages(shopAndDiet,'正在准备游戏画面…',()=>this._open(screen));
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
      if(!menus.ready){this.afterImages(menus,'正在准备游戏画面…',()=>this._start());return;}
      if(!shopAndDiet.ready){this.afterImages(shopAndDiet,'正在准备赛道…',()=>this._start());return;}
      this.afterImages(this.courseImages(),'正在准备赛道…',()=>super._start());
    }
  };
})();
