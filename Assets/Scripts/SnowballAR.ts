interface SnowProbePixels extends APJS.RenderTextureProvider {
  getPixel(x:number,y:number):APJS.Vector4f;
  getPixels(positions:number[]):Float32Array;
}

interface SnowRegion {
  left:number; right:number; bottom:number; top:number; channel:number;
}
interface ObstaclePrint {
  pixels:number[];
  w:number; h:number;
  regionW:number; regionH:number;
  u:number; v:number;
}
interface ViewSample {
  origin:APJS.Vector3f; corner:APJS.Vector3f; across:APJS.Vector3f; up:APJS.Vector3f;
}
interface HeadPatch {
  a:number; b:number; c:number; u:number; v:number;
  axisU:number; axisV:number; area:number; width:number;
}
interface PlacedSnow {
  captured:APJS.Texture|null; target:APJS.Texture; refreshAt:number;
  node:APJS.SceneObject;
  image:APJS.Image;
  layout:APJS.ScreenTransform|null;
  kind:string;
  id:number; species:number; head:HeadPatch|null;
  bx:number; by:number;
  ux:number; uy:number; hasOutline:boolean;
  lastX:number; lastY:number;
  visible:boolean; plane:number;
}

@component()
export class SnowballAR extends APJS.BasicScriptComponent {
  @serializeProperty cameraObject!: APJS.SceneObject;
  @serializeProperty aimingRing!: APJS.SceneObject;
  @serializeProperty snowball!: APJS.SceneObject;
  @serializeProperty snowMesh!: APJS.SceneObject;
  @serializeProperty burst!: APJS.SceneObject;
  @serializeProperty decal!: APJS.SceneObject;
  @serializeProperty frame00!: APJS.Texture;
  @serializeProperty frame01!: APJS.Texture;
  @serializeProperty frame02!: APJS.Texture;
  @serializeProperty frame03!: APJS.Texture;
  @serializeProperty frame04!: APJS.Texture;
  @serializeProperty frame05!: APJS.Texture;
  @serializeProperty frame06!: APJS.Texture;
  @serializeProperty frame07!: APJS.Texture;
  @serializeProperty frame08!: APJS.Texture;
  @serializeProperty frame09!: APJS.Texture;
  @serializeProperty frame10!: APJS.Texture;
  @serializeProperty frame11!: APJS.Texture;
  @serializeProperty frame12!: APJS.Texture;
  @serializeProperty frame13!: APJS.Texture;
  @serializeProperty frame14!: APJS.Texture;
  @serializeProperty frame15!: APJS.Texture;
  @serializeProperty rawCamera!: APJS.Texture;
  @serializeProperty colorMap!: APJS.Texture;
  private colorPixels:Float32Array|null=null;
  private mapVersion=0;
  private hitPrint:ObstaclePrint|null=null;
  private candidates:SnowRegion[]=[];
  private candidateVersion=-1;
  @serializeProperty outlineMap!: APJS.Texture;
  @serializeProperty markTexture0!: APJS.Texture;
  @serializeProperty markTexture1!: APJS.Texture;
  @serializeProperty markTexture2!: APJS.Texture;
  @serializeProperty markTexture3!: APJS.Texture;
  @serializeProperty markTexture4!: APJS.Texture;
  @serializeProperty markTexture5!: APJS.Texture;
  @serializeProperty markTexture6!: APJS.Texture;
  @serializeProperty markTexture7!: APJS.Texture;
  @serializeProperty markTexture8!: APJS.Texture;
  @serializeProperty markTexture9!: APJS.Texture;
  @serializeProperty markTexture10!: APJS.Texture;
  @serializeProperty markTexture11!: APJS.Texture;
  @serializeProperty markTexture12!: APJS.Texture;
  @serializeProperty markTexture13!: APJS.Texture;
  @serializeProperty markTexture14!: APJS.Texture;
  @serializeProperty markTexture15!: APJS.Texture;
  private bank:APJS.Texture[]=[];
  private placed:PlacedSnow[]=[];
  private nextSlot=0;
  private outlinePixels:Float32Array|null=null;
  private coords:number[]=[];
  private mapFrame=-1;
  private mapTime=-10;
  private worldContact:APJS.Vector3f|null=null;
  private pendingView:ViewSample|null=null;
  private sampledView:ViewSample|null=null;
  private firstView:ViewSample|null=null;
  private firstDirection:APJS.Vector3f|null=null;
  private depthSamples:number[]=[];
  private examinedView=-1;
  private patchWidth=0;
  private bodyU=0.5;
  private bodyV=0.5;
  private haveBodyOutline=false;
  private regionCache:Map<number,SnowRegion|null>=new Map<number,SnowRegion|null>();
  private frames: APJS.Texture[] = [];
  @serializeProperty flightSeconds: number = 0.72;
  @serializeProperty snowHoldSeconds: number = 4;

  private camera!: APJS.Camera;
  private material!: APJS.Material;
  private ringLayout!: APJS.ScreenTransform;
  private burstLayout!: APJS.ScreenTransform;
  private burstImage!: APJS.Image;
  private decalImage!: APJS.Image;
  private state = 'ready';
  private elapsed = 0;
  private markAge = 100;
  private markId = -1;
  @serializeProperty faceMark!: APJS.SceneObject;
  @serializeProperty floorCamera!: APJS.SceneObject;
  @serializeProperty ceilingCamera!: APJS.SceneObject;
  @serializeProperty floorMark!: APJS.SceneObject;
  @serializeProperty ceilingMark!: APJS.SceneObject;
  private faceLayout!: APJS.ScreenTransform;
  private faceImage!: APJS.Image;
  private surfaces: APJS.SceneObject[] = [];
  private views: APJS.Camera[] = [];
  private stamps: APJS.Image[] = [];
  private surface = -1;
  private headPatch:HeadPatch|null=null;
  private targetKind = 'miss';
  private stampSpan = 0.22;
  private tx = 0.5;
  private ty = 0.5;
  private aspect = 9/16;
  private captureFrames = 0;
  @serializeProperty singleHint!: APJS.SceneObject;
  @serializeProperty doubleHint!: APJS.SceneObject;
  @serializeProperty aimHint!: APJS.SceneObject;
  @serializeProperty previewCard!: APJS.Texture;
  private hintDeadline = -1;
  private aimHintShown = false;
  @serializeProperty tossPlayer!: APJS.SceneObject;
  @serializeProperty hitPlayer!: APJS.SceneObject;
  @serializeProperty snowComposite!: APJS.Material;
  @serializeProperty stainOutput!: APJS.Texture;
  @serializeProperty burstOutput!: APJS.Texture;
  @serializeProperty snowMask!: APJS.Texture;
  @serializeProperty subjectMask!: APJS.Texture;
  @serializeProperty petMask!: APJS.Texture;
  @serializeProperty relativeDepth!: APJS.Texture;
  @serializeProperty probeOutput!: APJS.Texture;
  @serializeProperty probeMaterial!: APJS.Material;
  private probeFrames = -1;
  private probeAt = -10;
  private lastForeground = -10;
  private bodySpecies = -1;
  private bodyX = 0;
  private bodyY = 0;
  private aimX = 0.5;
  private aimY = 0.5;
  private photo: APJS.Texture|null = null;
  private tossSound!: APJS.AudioComponent;
  private hitSound!: APJS.AudioComponent;
  private tapTime = -10;
  private tapX = 0;
  private tapY = 0;
  private allowThrow = false;
  private scanCount = 0;
  private burstPlaying = false;
  private heldX = 0.74;
  private heldY = 0.23;
  private heldRadius = 0.12;
  @serializeProperty leftHand!: APJS.SceneObject;
  @serializeProperty rightHand!: APJS.SceneObject;
  @serializeProperty releaseHand!: APJS.SceneObject;
  @serializeProperty cupPose!: APJS.Texture;
  @serializeProperty gripPose!: APJS.Texture;
  @serializeProperty openPose!: APJS.Texture;
  private leftLayout!: APJS.ScreenTransform;
  private rightLayout!: APJS.ScreenTransform;
  private rightImage!: APJS.Image;
  private releaseLayout!: APJS.ScreenTransform;
  private readonly releaseAngle=-38;
  private pose = -1;
  private clock = 0;
  private startX = 0;
  private startY = 0;
  private launchX = 0.56;
  private launchY = 0.39;
  private shownFrame = -1;
  private initialized = false;

  onStart(): void {
    if(!this.cameraObject || !this.snowMesh || !this.snowball || !this.burst || !this.decal || !this.aimingRing) return;
    if(!this.leftHand || !this.rightHand || !this.releaseHand || !this.cupPose || !this.gripPose || !this.openPose) return;
    this.leftLayout=this.leftHand.getComponent('ScreenTransform') as APJS.ScreenTransform;
    this.rightLayout=this.rightHand.getComponent('ScreenTransform') as APJS.ScreenTransform;
    this.rightImage=this.rightHand.getComponent('Image') as APJS.Image;
    this.releaseLayout=this.releaseHand.getComponent('ScreenTransform') as APJS.ScreenTransform;
    (this.releaseHand.getComponent('Image') as APJS.Image).texture=this.openPose;
    this.frames=[this.frame00,this.frame01,this.frame02,this.frame03,this.frame04,this.frame05,this.frame06,this.frame07,this.frame08,this.frame09,this.frame10,this.frame11,this.frame12,this.frame13,this.frame14,this.frame15];
    this.camera=this.cameraObject.getComponent('Camera') as APJS.Camera;
    this.material=(this.snowMesh.getComponent('MeshRenderer') as APJS.MeshRenderer).mainMaterial!;
    this.ringLayout=this.aimingRing.getComponent('ScreenTransform') as APJS.ScreenTransform;
    this.burstLayout=this.burst.getComponent('ScreenTransform') as APJS.ScreenTransform;
    this.burstImage=this.burst.getComponent('Image') as APJS.Image;
    this.decalImage=this.decal.getComponent('Image') as APJS.Image;
    if(!this.faceMark || !this.floorCamera || !this.ceilingCamera || !this.floorMark || !this.ceilingMark) return;
    this.faceLayout=this.faceMark.getComponent('ScreenTransform') as APJS.ScreenTransform;
    this.faceImage=this.faceMark.getComponent('Image') as APJS.Image;
    this.surfaces=[this.floorMark,this.ceilingMark];
    this.views=[this.floorCamera.getComponent('Camera') as APJS.Camera,this.ceilingCamera.getComponent('Camera') as APJS.Camera];
    this.stamps=[this.floorMark.getComponent('Image') as APJS.Image,this.ceilingMark.getComponent('Image') as APJS.Image];
    if(!this.tossPlayer || !this.hitPlayer || !this.snowComposite || !this.snowMask || !this.stainOutput || !this.burstOutput) return;
    this.tossSound=this.tossPlayer.getComponent('AudioComponent') as APJS.AudioComponent;
    this.hitSound=this.hitPlayer.getComponent('AudioComponent') as APJS.AudioComponent;
    this.bank=[this.markTexture0,this.markTexture1,this.markTexture2,this.markTexture3,this.markTexture4,this.markTexture5,this.markTexture6,this.markTexture7,this.markTexture8,this.markTexture9,this.markTexture10,this.markTexture11,this.markTexture12,this.markTexture13,this.markTexture14,this.markTexture15];
    for(let y=0;y<80;y++) for(let x=0;x<48;x++) this.coords.push(x,y);
    this.initialized=true;
    this.beforeRecording();
    const events=APJS.EventManager.getGlobalEmitter();
    events.on(APJS.EventType.Touch,this.touch,this);
    events.on(APJS.EventType.RecordStart,this.startRecording,this);
    events.on(APJS.EventType.RecordEnd,this.beforeRecording,this);
    console.log('[SnowballAR] ready, burst frames='+this.frames.length);
  }

  private setHints(visible:boolean):void {
    if(this.singleHint) this.singleHint.setEnabledInHierarchy(visible);
    if(this.doubleHint) this.doubleHint.setEnabledInHierarchy(visible);
  }

  private setHintMode(recording:boolean):void {
    this.hintDeadline=recording ? this.clock+3 : -1;
    this.setHints(true);
    if(this.singleHint && this.previewCard){
      const card=this.singleHint.getComponent('Image') as APJS.Image;
      card.texture=this.previewCard;
    }
    this.aimHintShown=false;
    if(this.aimHint) this.aimHint.setEnabledInHierarchy(false);
  }

  private updateHints():void {
    if(this.hintDeadline>=0 && this.clock>=this.hintDeadline){
      this.setHints(false);
      this.hintDeadline=-2;
    }
    const show=this.hintDeadline!==-2 && this.state==='held';
    if(this.aimHint && show!==this.aimHintShown){
      this.aimHint.setEnabledInHierarchy(show);
      this.aimHintShown=show;
    }
  }

  private beforeRecording=():void=>{
    this.clearPlaced();
    this.setHintMode(false);
    this.reset(false);
  };

  private startRecording=():void=>{
    this.clearPlaced();
    this.setHintMode(true);
    this.reset(true);
  };

  private reset(openViewfinder:boolean):void {
    this.tossSound.stop();
    this.hitSound.stop();
    this.clearHit();
    this.burst.setEnabledInHierarchy(false);
    this.burstPlaying=false;
    this.tapTime=-10;
    this.allowThrow=false;
    this.decalImage.opacity=0;
    this.layoutRing();
    if(openViewfinder || !this.photo) this.openViewfinder();
    else this.refill();
  }

  private openViewfinder():void {
    this.photo=null;
    this.tapTime=-10;
    this.allowThrow=false;
    this.clearHit();
    this.burstPlaying=false;
    this.burst.setEnabledInHierarchy(false);
    this.snowball.setEnabledInHierarchy(false);
    this.aimingRing.setEnabledInHierarchy(true);
    this.receive(0);
    this.elapsed=0;
    this.state='aim';
    console.log('[SnowballAR] waiting for capture tap');
  }

  private composeSnow(mask:APJS.Texture,output:APJS.Texture,phase:number,photo:APJS.Texture|null=this.photo):void {
    if(!photo) return;
    const uniforms=new APJS.MaterialPropertyBlock();
    uniforms.setTexture('_ScanPhoto',photo);
    uniforms.setTexture('_SnowShape',mask);
    uniforms.setFloat('_BurstPhase',phase);
    const batch=new APJS.CommandBuffer();
    batch.blitWithMaterial(mask,output,this.snowComposite,0,false,uniforms);
    this.getSceneObject().scene.commitCommandBuffer(batch);
  }

  private layoutRing():void {
    const output=this.camera.renderTexture;
    if(output && output.getWidth()>0 && output.getHeight()>0){
      this.aspect=output.getWidth()/output.getHeight();
    }
    this.placeOverlay(this.ringLayout,0.5,0.57,0.5*Math.min(1,1/this.aspect));
  }

  private placeOverlay(layout:APJS.ScreenTransform,x:number,y:number,span:number):void {
    const half=span/2, vertical=half*this.aspect;
    layout.anchors=new APJS.Vector4f(x-half,x+half,y-vertical,y+vertical);
    layout.sizeDelta=new APJS.Vector2f(0,0);
    layout.anchoredPosition=new APJS.Vector2f(0,0);
  }

  private clearHit():void {
    this.probeFrames=-1;
    this.lastForeground=-10;
    this.hitPrint=null;
    this.worldContact=null;
    this.firstView=null;this.firstDirection=null;this.depthSamples=[];
    this.examinedView=-1;this.patchWidth=0;
    this.haveBodyOutline=false;
    this.bodySpecies=-1;
    this.headPatch=null;
    this.markId=-1;
    this.markAge=100;
    this.surface=-1;
    this.targetKind='miss';
    this.faceImage.opacity=0;
    for(const stamp of this.stamps) stamp.opacity=0;
  }

  private faceAt(x:number,y:number,tracked:boolean,id:number=this.markId):APJS.Face106Interface|null {
    const result=APJS.AlgorithmManager.getResult();
    if(!result) return null;
    for(let i=0;i<result.getFaceCount();i++){
      const face=result.getFaceBaseInfo(i);
      if(!face) continue;
      if(tracked){
        if(face.ID===id) return face;
      }else{
        const r=face.rect;
        const nx=(x-r.x)/Math.max(0.001,r.width)*2-1;
        // Face106's native box ends near the eyebrows. Include the forehead above them.
        const ny=(y-r.y)/Math.max(0.001,r.height*1.40)*2-1;
        if(nx*nx+ny*ny<=1.20) return face;
      }
    }
    return null;
  }

  private petAt(x:number,y:number,tracked:boolean):APJS.FacePetInfoInterface|null {
    const result=APJS.AlgorithmManager.getResult();
    if(!result) return null;
    let nearest:APJS.FacePetInfoInterface|null=null;
    let best=1.45;
    for(let i=0;i<result.getFacePetInfoCount();i++){
      const pet=result.getFacePetInfo(i);
      if(!pet || pet.score<0.45) continue;
      const kind=pet.facePetType===APJS.FacePetType.Cat ? 'cat' : pet.facePetType===APJS.FacePetType.Dog ? 'dog' : '';
      if(!kind) continue;
      if(tracked){
        if(pet.ID===this.markId && kind===this.targetKind) return pet;
        continue;
      }
      const r=pet.rect;
      const dx=2*(x-r.x)/Math.max(0.001,r.width)-1;
      const dy=2*(y-r.y)/Math.max(0.001,r.height*1.14)-1;
      const dist=dx*dx+dy*dy;
      if(dist<=best){best=dist;nearest=pet;}
    }
    return nearest;
  }

  private bodyAnchor():void {
    const result=APJS.AlgorithmManager.getResult();
    if(!result) return;
    let best=2.8, second=100;
    let choice:APJS.FacePetInfoInterface|null=null;
    for(let i=0;i<result.getFacePetInfoCount();i++){
      const pet=result.getFacePetInfo(i);
      if(!pet || pet.score<0.55 || (pet.facePetType!==APJS.FacePetType.Cat && pet.facePetType!==APJS.FacePetType.Dog)) continue;
      const r=pet.rect;
      const x=(this.aimX-r.x)/Math.max(0.001,r.width)-0.5;
      const y=(this.aimY-r.y)/Math.max(0.001,r.height)-0.5;
      if(Math.abs(x)>1.1 || y>0.78 || y< -2.7) continue;
      const d=Math.sqrt(x*x+y*y);
      if(d<best){second=best;best=d;choice=pet;}
      else if(d<second) second=d;
    }
    if(!choice || second-best<0.22) return;
    this.markId=choice.ID;
    this.bodySpecies=choice.facePetType;
    this.bodyX=(this.aimX-choice.rect.x)/Math.max(0.001,choice.rect.width);
    this.bodyY=(this.aimY-choice.rect.y)/Math.max(0.001,choice.rect.height);
    this.targetKind='petBody';
    const region=this.petRegion(choice);
    if(region) this.setFractions(region,this.aimX,this.aimY);
  }

  private followBody():boolean {
    const result=APJS.AlgorithmManager.getResult();
    if(!result) return false;
    for(let i=0;i<result.getFacePetInfoCount();i++){
      const pet=result.getFacePetInfo(i);
      if(!pet || pet.ID!==this.markId || pet.facePetType!==this.bodySpecies || pet.score<0.45) continue;
      this.aimX=pet.rect.x+this.bodyX*pet.rect.width;
      this.aimY=pet.rect.y+this.bodyY*pet.rect.height;
      const region=this.haveBodyOutline ? this.petRegion(pet) : null;
      if(region){
        const point=this.fromFractions(region,this.bodyU,this.bodyV);
        this.aimX=point.x;this.aimY=point.y;
      }
      this.tx=this.aimX;this.ty=this.aimY;
      this.stampSpan=Math.max(0.085,Math.min(0.35,pet.rect.width*0.55));
      return this.tx>0 && this.tx<1 && this.ty>0 && this.ty<1;
    }
    return false;
  }

  private updateMap():void {
    if(!this.outlineMap || !this.probeMaterial) return;
    if(this.mapFrame>=0 && --this.mapFrame===0){
      this.mapFrame=-1;
      const reader=this.outlineMap.getControl() as SnowProbePixels;
      if(reader && typeof reader.getPixels==='function'){
        this.outlinePixels=reader.getPixels(this.coords);
        this.regionCache.clear();
        const colors=this.colorMap ? this.colorMap.getControl() as SnowProbePixels : null;
        this.colorPixels=colors && typeof colors.getPixels==='function' ? colors.getPixels(this.coords) : null;
        this.sampledView=this.pendingView;
        this.mapVersion++;
      }
    }
    if(this.mapFrame>=0 || this.clock-this.mapTime<0.12) return;
    if(this.state!=='held' && this.state!=='throw' && this.state!=='flight' && !this.placed.length) return;
    const block=new APJS.MaterialPropertyBlock();
    block.setTexture('_Subject',this.subjectMask);
    block.setTexture('_Pet',this.petMask);
    block.setTexture('_Depth',this.relativeDepth);
    block.setVector('_Aim',new APJS.Vector4f(0,0,this.aspect,1));
    const batch=new APJS.CommandBuffer();
    if(this.rawCamera && this.colorMap) batch.blit(this.rawCamera,this.colorMap);
    batch.blitWithMaterial(this.subjectMask,this.outlineMap,this.probeMaterial,0,false,block);
    this.getSceneObject().scene.commitCommandBuffer(batch);
    this.pendingView=this.sampleView();
    this.mapFrame=2;this.mapTime=this.clock;
  }

  private covered(x:number,y:number,ch:number):boolean {
    if(!this.outlinePixels || x<0 || x>=48 || y<0 || y>=80) return false;
    const k=4*(y*48+x);
    return this.outlinePixels[k+ch]>0.55*this.outlinePixels[k+3] && this.outlinePixels[k+3]>0;
  }

  private outline(x:number,y:number,channel:number):SnowRegion|null {
    const sx=Math.max(0,Math.min(47,Math.floor(x*48))),sy=Math.max(0,Math.min(79,Math.floor(y*80)));
    if(!this.covered(sx,sy,channel)) return null;
    const key=(channel*80+sy)*48+sx;
    if(this.regionCache.has(key)) return this.regionCache.get(key)!;
    const queue=[sy*48+sx],seen=new Uint8Array(48*80);
    seen[queue[0]]=1;
    let left=sx,right=sx,bottom=sy,top=sy;
    for(let k=0;k<queue.length;k++){
      const pos=queue[k], px=pos%48,py=Math.floor(pos/48);
      left=Math.min(left,px);right=Math.max(right,px);bottom=Math.min(bottom,py);top=Math.max(top,py);
      for(let n=0;n<4;n++){
        const nx=px+(n===0 ? -1 : n===1 ? 1 : 0),ny=py+(n===2 ? -1 : n===3 ? 1 : 0);
        const at=ny*48+nx;
        if(!this.covered(nx,ny,channel) || seen[at]) continue;
        seen[at]=1;queue.push(at);
      }
    }
    const out=queue.length>=8 && queue.length<3456 ? {left:left/48,right:(right+1)/48,bottom:bottom/80,top:(top+1)/80,channel:channel} : null;
    for(const pos of queue) this.regionCache.set(channel*3840+pos,out);
    return out;
  }

  private band(region:SnowRegion,y:number):number[] {
    const row=Math.max(0,Math.min(79,Math.floor(y*80)));
    let left=48,right=-1;
    for(let i=Math.round(region.left*48);i<Math.round(region.right*48);i++){
      if(!this.covered(i,row,region.channel)) continue;
      left=Math.min(left,i);right=i;
    }
    return right>left ? [left/48,(right+1)/48] : [region.left,region.right];
  }

  private petRegion(f:APJS.FacePetInfoInterface):SnowRegion|null {
    const x=f.rect.x+0.5*f.rect.width,y=f.rect.y+0.5*f.rect.height;
    return this.outline(x,y,1) || this.outline(x,y,0);
  }

  private setFractions(r:SnowRegion,x:number,y:number):void {
    const row=this.band(r,y);
    this.bodyU=(x-row[0])/Math.max(0.01,row[1]-row[0]);
    this.bodyV=(y-r.bottom)/Math.max(0.01,r.top-r.bottom);
    this.haveBodyOutline=this.bodyU>=0 && this.bodyU<=1 && this.bodyV>=0 && this.bodyV<=1;
  }

  private fromFractions(r:SnowRegion,u:number,v:number):APJS.Vector2f {
    const y=r.bottom+(r.top-r.bottom)*v, row=this.band(r,y);
    return new APJS.Vector2f(row[0]+(row[1]-row[0])*u,y);
  }

  private makePrint(x:number,y:number,r:SnowRegion|null):ObstaclePrint|null {
    if(!this.colorPixels || this.colorPixels.length!==48*80*4) return null;
    const rw=r ? r.right-r.left : 0.26,rh=r ? r.top-r.bottom : 0.18;
    const out:ObstaclePrint={pixels:[],w:Math.max(0.048,Math.min(0.14,rw*0.34)),h:Math.max(0.035,Math.min(0.09,rh*0.34)),
      regionW:rw,regionH:rh,u:this.bodyU,v:this.bodyV};
    let variation=0;
    for(let j=-2;j<=2;j++) for(let i=-2;i<=2;i++){
      const px=Math.max(0,Math.min(47,Math.floor((x+i*out.w/2)*48)));
      const py=Math.max(0,Math.min(79,Math.floor((y+j*out.h/2)*80)));
      const k=4*(py*48+px), norm=Math.max(1,this.colorPixels[k+3]);
      for(let c=0;c<3;c++) out.pixels.push(this.colorPixels[k+c]/norm);
    }
    for(let i=0;i<75;i++) variation+=Math.abs(out.pixels[i]-out.pixels[36+i%3]);
    return variation/75>0.027 ? out : null;
  }

  private appearanceDifference(f:ObstaclePrint,x:number,y:number,sx:number,sy:number,limit:number):number {
    const rgb=this.colorPixels;
    if(!rgb || x<0 || x>1 || y<0 || y>1) return 10;
    let total=0, count=0;
    for(let j=-2;j<=2;j++) for(let i=-2;i<=2;i++){
      const a=Math.floor((x+i*f.w*sx/2)*48),b=Math.floor((y+j*f.h*sy/2)*80);
      if(a<0 || a>=48 || b<0 || b>=80) continue;
      const k=(b*48+a)*4,ref=((j+2)*5+i+2)*3,norm=Math.max(1,rgb[k+3]);
      total+=Math.abs(rgb[k]/norm-f.pixels[ref])+Math.abs(rgb[k+1]/norm-f.pixels[ref+1])+Math.abs(rgb[k+2]/norm-f.pixels[ref+2]);
      count+=3;
      if(total>limit*75) return 10;
    }
    return count>=51 ? total/count : 10;
  }

  private visibleRegions():SnowRegion[] {
    if(this.candidateVersion===this.mapVersion) return this.candidates;
    this.candidateVersion=this.mapVersion;
    this.candidates=[];
    for(let row=2;row<80;row+=4) for(let col=2;col<48;col+=4){
      const r=this.outline((col+0.5)/48,(row+0.5)/80,0);
      if(r && this.candidates.indexOf(r)<0) this.candidates.push(r);
    }
    return this.candidates;
  }

  private sampleView():ViewSample {
    const cam=this.views[0], corner=cam.viewportToWorldPoint(new APJS.Vector3f(0,0,40));
    return {origin:this.floorCamera.getTransform().getWorldPosition(),corner:corner,
      across:cam.viewportToWorldPoint(new APJS.Vector3f(1,0,40)).subtract(corner),
      up:cam.viewportToWorldPoint(new APJS.Vector3f(0,1,40)).subtract(corner)};
  }

  private sampleDirection(v:ViewSample,x:number,y:number):APJS.Vector3f {
    return v.corner.clone().add(v.across.clone().multiplyScalar(x)).add(v.up.clone().multiplyScalar(y)).subtract(v.origin).normalize();
  }

  // Only estimate depth before impact. Rendering the landed patch never moves its transform.
  private refineContact():void {
    const f=this.hitPrint, first=this.firstView, now=this.sampledView, a=this.firstDirection;
    if(!f || !first || !now || !a || !this.worldContact || this.examinedView===this.mapVersion) return;
    this.examinedView=this.mapVersion;
    const baseline=now.origin.clone().subtract(first.origin);
    if(baseline.magnitude()<2) return;
    let best=0.085,second=1,bx=-1,by=-1;
    for(const region of this.visibleRegions()){
      const sx=(region.right-region.left)/f.regionW,sy=(region.top-region.bottom)/f.regionH;
      if(sx<0.65 || sx>1.5 || sy<0.65 || sy>1.5) continue;
      const q=this.fromFractions(region,f.u,f.v);
      const e=this.appearanceDifference(f,q.x,q.y,sx,sy,best+0.03);
      if(e<best){second=best;best=e;bx=q.x;by=q.y;}else second=Math.min(second,e);
    }
    if(bx<0 || second-best<0.012) return;
    const b=this.sampleDirection(now,bx,by), cos=a.dot(b), determinant=1-cos*cos;
    if(determinant<0.003 || cos<0.70) return;
    const ad=baseline.dot(a),bd=baseline.dot(b);
    const t=(ad-cos*bd)/determinant, other=(cos*ad-bd)/determinant;
    if(t<6 || t>700 || other<=0) return;
    const separation=a.clone().multiplyScalar(t).subtract(b.clone().multiplyScalar(other)).subtract(baseline).magnitude();
    if(separation>Math.max(0.8,t*0.018)) return;
    this.depthSamples.push(t);
    if(this.depthSamples.length<2) return;
    const sorted=this.depthSamples.slice().sort((l,r)=>l-r);
    const median=sorted[Math.floor(sorted.length/2)];
    if(Math.abs(t-median)>0.15*median || sorted.filter(v=>Math.abs(v-median)<0.12*median).length<2) return;
    const initial=this.worldContact.clone().subtract(first.origin).magnitude();
    if(initial>0.01) this.patchWidth*=median/initial;
    this.worldContact=first.origin.clone().add(a.clone().multiplyScalar(median));
  }

  private fixWorldPoint():void {
    const cam=this.views[0], x=this.aimX,y=this.aimY;
    const region=this.outline(x,y,0);
    if(region) this.setFractions(region,x,y);
    this.hitPrint=this.makePrint(x,y,region);
    const baseY=region && region.bottom>0.015 ? region.bottom : y;
    const ray=cam.viewportPointToRay(new APJS.Vector2f(x,baseY));
    const t=this.surfaces[0].parent!.getTransform();
    const normal=t.getWorldRotation().multiplyVector(new APJS.Vector3f(0,1,0));
    const incidence=ray.direction.dot(normal);
    let z=90;
    if(this.outlinePixels){
      const k=4*(Math.min(79,Math.max(0,Math.floor(80*y)))*48+Math.min(47,Math.max(0,Math.floor(48*x))));
      const d=this.outlinePixels[k+2]/Math.max(1,this.outlinePixels[k+3]);
      z=40+140*d;
    }
    if(incidence < -0.035){
      const distance=t.getWorldPosition().subtract(ray.origin).dot(normal)/incidence;
      if(distance>5 && distance<1000){
        const support=ray.origin.add(ray.direction.multiplyScalar(distance));
        const q=cam.worldToViewportPoint(support);
        if(q.z>4) z=q.z;
      }
    }
    this.worldContact=cam.viewportToWorldPoint(new APJS.Vector3f(x,y,z));
    const edge=cam.viewportToWorldPoint(new APJS.Vector3f(x+this.stampSpan,y,z));
    this.patchWidth=edge.subtract(this.worldContact).magnitude();
    this.firstView=this.sampleView();
    this.firstDirection=this.sampleDirection(this.firstView,x,y);
  }

  private trackedPet(id:number,species:number):APJS.FacePetInfoInterface|null {
    const result=APJS.AlgorithmManager.getResult();
    if(!result) return null;
    for(let i=0;i<result.getFacePetInfoCount();i++){
      const f=result.getFacePetInfo(i);
      if(f && f.ID===id && f.facePetType===species && f.score>=0.45) return f;
    }
    return null;
  }

  private clearPlaced():void {
    for(const m of this.placed) this.getSceneObject().scene.removeSceneObject(m.node);
    this.placed=[];this.nextSlot=0;this.outlinePixels=null;this.mapFrame=-1;this.regionCache.clear();
  }

  private placeLastHit():void {
    const slot=this.nextSlot;
    const tex=this.bank[slot];
    if(!tex) return;
    const previous=this.placed[slot];
    if(previous) this.getSceneObject().scene.removeSceneObject(previous.node);
    const plane=this.surface>=0;
    const obstacle=this.targetKind==='object' && this.worldContact!==null;
    const layer=plane ? this.surface : obstacle ? 0 : -1;
    const node=(layer>=0 ? this.surfaces[layer] : this.faceMark).clone();
    const image=node.getComponent('Image') as APJS.Image;
    if(obstacle && this.worldContact){
      const transform=node.getTransform();
      transform.setWorldPosition(this.worldContact);
      transform.setWorldRotation(this.floorCamera.getTransform().getWorldRotation());
      transform.setWorldScale(new APJS.Vector3f(1,1,1));
      image.size=new APJS.Vector2f(this.patchWidth,this.patchWidth);
    }
    this.composeSnow(this.snowMask,tex,-1);
    image.texture=tex;image.opacity=0.94;
    node.setEnabledInHierarchy(true);
    const kind=this.targetKind;
    this.placed[slot]={
      captured:this.photo,target:tex,refreshAt:this.clock+1+(slot%4)*0.12,node:node,image:image,layout:layer>=0 ? null : node.getComponent('ScreenTransform') as APJS.ScreenTransform,
      kind:kind,id:this.markId,species:kind==='cat' ? APJS.FacePetType.Cat : kind==='dog' ? APJS.FacePetType.Dog : this.bodySpecies,
      head:this.headPatch,bx:this.bodyX,by:this.bodyY,
      ux:this.bodyU,uy:this.bodyV,hasOutline:this.haveBodyOutline,lastX:this.tx,lastY:this.ty,visible:true,plane:layer};
    this.nextSlot=(slot+1)%this.bank.length;
    console.log('[SnowballAR] retained '+kind+' slot='+slot+' id='+this.markId);
  }

  private noteVisibility(m:PlacedSnow,visible:boolean):void {
    if(visible===m.visible) return;
    m.visible=visible;
    console.log('[SnowballAR] anchor '+m.kind+(visible ? ' reentered' : ' offscreen'));
  }

  private redrawMarks():void {
    let refreshed=false;
    for(const m of this.placed){
      if(!refreshed && this.clock>=m.refreshAt && m.captured){
        this.composeSnow(this.snowMask,m.target,-1,m.captured);
        m.refreshAt=this.clock+1.25;refreshed=true;
      }
      if(!m.layout){
        const q=this.views[m.plane].worldToViewportPoint(m.node.getTransform().getWorldPosition());
        this.noteVisibility(m,q.z>0 && q.x>=0 && q.x<=1 && q.y>=0 && q.y<=1);
        continue;
      }
      let x=-2,y=-2,width=0.18;
      if(m.kind==='petBody' && m.species<0 && m.hasOutline){
        const r=this.outline(m.lastX,m.lastY,1);
        if(r){
          const spot=this.fromFractions(r,m.ux,m.uy);x=spot.x;y=spot.y;
          m.lastX=x;m.lastY=y;
        }
      }else if(m.kind==='face' || m.kind==='cat' || m.kind==='dog' || m.kind==='petBody'){
        const f=m.kind==='face' ? this.faceAt(0,0,true,m.id) : this.trackedPet(m.id,m.species);
        if(f){
          width=Math.max(0.085,Math.min(0.40,f.rect.width*0.56));
          if(m.kind==='petBody'){
            const pet=f as APJS.FacePetInfoInterface;
            const region=m.hasOutline ? this.petRegion(pet) : null;
            if(region){
              const spot=this.fromFractions(region,m.ux,m.uy);x=spot.x;y=spot.y;
            }else{
              x=f.rect.x+m.bx*f.rect.width;y=f.rect.y+m.by*f.rect.height;
            }
          }else if(m.head){
            const pose=this.headPose(m.head,f);
            if(pose){x=pose.x;y=pose.y;width=pose.z;m.layout.rotation=pose.w;}
          }
        }
      }
      const visible=x>=-width/2 && x<=1+width/2 && y>=-width*this.aspect/2 && y<=1+width*this.aspect/2;
      m.image.opacity=visible ? 0.94 : 0;
      this.noteVisibility(m,visible);
      if(visible) this.placeOverlay(m.layout,x,y,width);
    }
  }

  private requestProbe():void {
    if(!this.probeOutput || !this.probeMaterial || !this.subjectMask || !this.petMask || !this.relativeDepth) return;
    const block=new APJS.MaterialPropertyBlock();
    block.setTexture('_Subject',this.subjectMask);
    block.setTexture('_Pet',this.petMask);
    block.setTexture('_Depth',this.relativeDepth);
    block.setVector('_Aim',new APJS.Vector4f(this.aimX,this.aimY,this.aspect,0));
    const commands=new APJS.CommandBuffer();
    commands.blitWithMaterial(this.subjectMask,this.probeOutput,this.probeMaterial,0,false,block);
    this.getSceneObject().scene.commitCommandBuffer(commands);
    this.probeFrames=2;
    this.probeAt=this.clock;
  }

  private resolveProbe():void {
    if(this.probeFrames<0) return;
    if(--this.probeFrames>0) return;
    this.probeFrames=-1;
    const reader=this.probeOutput.getControl() as SnowProbePixels;
    if(!reader || typeof reader.getPixel!=='function'){
      if(this.state==='throw') console.log('[SnowballAR] foreground readback unavailable');
      return;
    }
    if(this.state==='throw' && this.lockHead(this.aimX,this.aimY)) return;
    const sample=reader.getPixel(0,0);
    if(!sample || sample.w<=0) return;
    const scale=sample.w>1.01 ? 1/255 : 1;
    const subject=sample.x*scale, pet=sample.y*scale, depth=sample.z*scale;
    if(this.state==='throw') console.log('[SnowballAR] aim subject='+subject+' pet='+pet+' relief='+depth);
    if(pet<0.58 && subject<0.64 && depth<0.13) return;
    this.lastForeground=this.clock;
    if(this.state==='throw'){
      this.surface=-1;
      this.targetKind=pet>=0.58 ? 'petBody' : 'object';
      this.tx=this.aimX;
      this.ty=this.aimY;
      this.stampSpan=0.18;
      if(pet>=0.58 || subject>=0.82) this.bodyAnchor();
      if(this.targetKind==='object') this.fixWorldPoint();
      if(this.targetKind==='petBody' && this.bodySpecies<0){
        const region=this.outline(this.aimX,this.aimY,1);
        if(region) this.setFractions(region,this.aimX,this.aimY);
      }
    }
  }

  private lockHead(x:number,y:number):boolean {
    const pet=this.petAt(x,y,false);
    const f=pet || this.faceAt(x,y,false);
    if(!f) return false;
    const kind=pet ? (pet.facePetType===APJS.FacePetType.Cat ? 'cat' : 'dog') : 'face';
    const p=f.pointsArray, n=pet ? Math.min(p.length,kind==='cat' ? 164 : 152) : p.length;
    const span=Math.max(0.01,f.rect.width*this.aspect*0.35);
    let a=-1,b=-1,c=-1,error=1e9;
    for(let i=0;i+1<n;i+=2){
      if(!(p[i]>0 && p[i+1]>0)) continue;
      const e=Math.hypot((p[i]-x)*this.aspect,p[i+1]-y);
      if(e<error){a=i;error=e;}
    }
    if(a<0) return false;
    error=1e9;
    for(let i=0;i+1<n;i+=2){
      if(!(p[i]>0 && p[i+1]>0)) continue;
      const dx=(p[i]-p[a])*this.aspect,dy=p[i+1]-p[a+1],d=Math.hypot(dx,dy);
      if(d<span*0.60) continue;
      const e=Math.abs(d-span)+0.3*Math.abs(dy);
      if(e<error){error=e;b=i;}
    }
    if(b<0) return false;
    const bx=(p[b]-p[a])*this.aspect,by=p[b+1]-p[a+1];
    error=1e9;
    for(let i=0;i+1<n;i+=2){
      if(!(p[i]>0 && p[i+1]>0)) continue;
      const cx=(p[i]-p[a])*this.aspect,cy=p[i+1]-p[a+1];
      if(Math.abs(bx*cy-by*cx)<span*span*0.35) continue;
      const e=Math.abs(Math.hypot(cx,cy)-span)+Math.abs(bx*cx+by*cy)/span;
      if(e<error){error=e;c=i;}
    }
    if(c<0) return false;
    const cx=(p[c]-p[a])*this.aspect,cy=p[c+1]-p[a+1],area=bx*cy-by*cx;
    const dx=(x-p[a])*this.aspect,dy=y-p[a+1];
    this.headPatch={a:a,b:b,c:c,u:(dx*cy-dy*cx)/area,v:(dy*bx-dx*by)/area,
      axisU:cy/area,axisV:-by/area,area:area,width:Math.max(0.085,Math.min(0.40,f.rect.width*0.56))};
    this.markId=f.ID;this.surface=-1;this.targetKind=kind;this.probeFrames=-1;
    return true;
  }

  private headPose(h:HeadPatch,f:APJS.Face106Interface|APJS.FacePetInfoInterface):APJS.Vector4f|null {
    const p=f.pointsArray;
    if(p.length<=Math.max(h.a,h.b,h.c)+1) return null;
    const bx=p[h.b]-p[h.a],by=p[h.b+1]-p[h.a+1],cx=p[h.c]-p[h.a],cy=p[h.c+1]-p[h.a+1];
    const ratio=(bx*cy-by*cx)*this.aspect/h.area;
    if(!(ratio>0.045)) return null;
    const angle=Math.atan2(by*h.axisU+cy*h.axisV,(bx*h.axisU+cx*h.axisV)*this.aspect);
    return new APJS.Vector4f(p[h.a]+bx*h.u+cx*h.v,p[h.a+1]+by*h.u+cy*h.v,
      Math.max(0.025,Math.min(0.60,h.width*Math.sqrt(ratio))),angle*180/Math.PI);
  }

  private lockTarget(x:number,y:number):void {
    this.tx=x;this.ty=y;
    this.aimX=x;this.aimY=y;
    if(this.lockHead(x,y)) return;
    this.requestProbe();
    let nearest=1500;
    for(let i=0;i<this.views.length;i++){
      const ray=this.views[i].viewportPointToRay(new APJS.Vector2f(x,y));
      const plane=this.surfaces[i].parent!;
      const t=plane.getTransform();
      const p=t.getWorldPosition(), n=t.getWorldRotation().multiplyVector(new APJS.Vector3f(0,1,0));
      const o=ray.origin,d=ray.direction;
      const side=i===0 ? 1 : -1;
      const separation=(o.x-p.x)*n.x+(o.y-p.y)*n.y+(o.z-p.z)*n.z;
      const incidence=d.x*n.x+d.y*n.y+d.z*n.z;
      if(side*separation<3 || side*incidence>=-0.03) continue;
      const distance=-separation/incidence;
      if(!Number.isFinite(distance) || distance<5 || distance>=nearest) continue;
      nearest=distance;
      this.surface=i;
      this.targetKind='surface';
      this.surfaces[i].getTransform().setWorldPosition(new APJS.Vector3f(o.x+d.x*distance,o.y+d.y*distance,o.z+d.z*distance));
    }
    console.log('[SnowballAR] picked '+this.targetKind+' surface='+this.surface+' x='+x+' y='+y);
  }

  private trackHit():boolean {
    if(this.targetKind==='object' || this.targetKind==='petBody'){
      if(this.worldContact){
        if(this.state==='flight') this.refineContact();
        const p=this.views[0].worldToViewportPoint(this.worldContact);
        if(p.z<=0 || p.x<0 || p.y<0 || p.x>1 || p.y>1) return false;
        this.aimX=p.x;this.aimY=p.y;this.tx=p.x;this.ty=p.y;
      }
      if(this.bodySpecies>=0 && !this.followBody()) return false;
      if(this.probeFrames<0 && this.clock-this.probeAt>0.15) this.requestProbe();
      return this.clock-this.lastForeground<0.36;
    }
    if(this.targetKind==='face' || this.targetKind==='cat' || this.targetKind==='dog'){
      const f=this.targetKind==='face' ? this.faceAt(0,0,true) : this.petAt(0,0,true);
      const pose=f && this.headPatch ? this.headPose(this.headPatch,f) : null;
      if(!pose) return false;
      this.tx=pose.x;this.ty=pose.y;this.stampSpan=pose.z;
      return true;
    }
    if(this.surface>=0){
      const p=this.surfaces[this.surface].getTransform().getWorldPosition();
      const q=this.views[this.surface].worldToViewportPoint(p);
      if(!(q.z>0 && Number.isFinite(q.x) && Number.isFinite(q.y))) return false;
      this.tx=q.x;this.ty=q.y;
      const edge=this.views[this.surface].viewportToWorldPoint(new APJS.Vector3f(q.x+0.1,q.y,q.z));
      const span=Math.sqrt((edge.x-p.x)*(edge.x-p.x)+(edge.y-p.y)*(edge.y-p.y)+(edge.z-p.z)*(edge.z-p.z));
      this.stampSpan=Math.max(0.04,Math.min(0.60,1.8/Math.max(0.01,span)));
      return true;
    }
    return false;
  }

  private touch=(event:APJS.IEvent):void=>{
    const touch=event.args[0] as APJS.TouchData;
    if(touch.phase!==APJS.TouchPhase.Began || touch.touchCount>1) return;
    const x=touch.position.x, y=1-touch.position.y;
    const dx=x-this.tapX, dy=(y-this.tapY)/this.aspect;
    if(this.clock-this.tapTime<=0.30 && dx*dx+dy*dy<=0.12*0.12){
      this.openViewfinder();
      return;
    }
    this.tapTime=this.clock;
    this.tapX=x;
    this.tapY=y;
    this.allowThrow=this.state==='held' || this.state==='refill' || this.state==='collect' || this.state==='capture';
  };

  private capture():void {
    this.layoutRing();
    const span=0.5*Math.min(1,1/this.aspect);
    const vertical=span*this.aspect;
    const crop=new APJS.Rect((1-span)/2,0.57-vertical/2,span,vertical);
    this.aimingRing.setEnabledInHierarchy(false);
    this.clearHit();
    const photo=APJS.CaptureFrameHelper.captureCameraOutput(this.camera,crop,1);
    if(!photo){
      this.aimingRing.setEnabledInHierarchy(true);
      this.elapsed=0;
      console.log('[SnowballAR] capture unavailable');
      return;
    }
    this.photo=photo;
    this.scanCount++;
    this.material.setTexture('_AlbedoTexture',photo);
    this.captureFrames=0;
    this.elapsed=0;
    this.state='capture';
    console.log('[SnowballAR] scanned #'+this.scanCount);
  }

  private releaseBall():void {
    this.tossSound.play();
    console.log('[SnowballAR] swish duration='+this.tossSound.duration+' finished='+this.tossSound.isFinished);
    this.elapsed=0;
    this.state='flight';
    console.log('[SnowballAR] release '+this.targetKind);
  }

  private smooth(t:number):number {
    t=Math.max(0,Math.min(1,t));
    return t*t*(3-2*t);
  }

  // The attachment point is measured in each pose, from its lower-left corner.
  private hand(layout:APJS.ScreenTransform,x:number,y:number,width:number,ax:number,ay:number):void {
    // Extend the sleeve past the frame even where it crosses the side of its source tile.
    width=Math.max(width,(y+0.018)/(Math.max(0.4,ay-0.10)*this.aspect));
    const h=width*this.aspect;
    layout.anchors=new APJS.Vector4f(x-ax*width,x+(1-ax)*width,y-ay*h,y+(1-ay)*h);
  }

  private right(pose:number,x:number,y:number,width:number,angle:number=0):void {
    if(pose!==this.pose){
      this.rightHand.setEnabledInHierarchy(pose!==2);
      this.releaseHand.setEnabledInHierarchy(pose===2);
      if(pose!==2) this.rightImage.texture=pose===0 ? this.cupPose : this.gripPose;
      this.pose=pose;
    }
    const ax=pose===0 ? 0.43 : pose===1 ? 0.17 : 0.16;
    const ay=pose===0 ? 0.79 : pose===1 ? 0.71 : 0.90;
    const layout=pose===2 ? this.releaseLayout : this.rightLayout;
    layout.pivot=new APJS.Vector2f(ax,ay);
    layout.rotation=angle;
    this.hand(layout,x,y,pose===0 ? width*0.78 : width*0.86,ax,ay);
  }

  private receive(t:number):void {
    const breath=Math.sin(this.clock*2.2)*0.004;
    this.heldX=0.55+0.002*Math.sin(this.clock*1.8);
    this.heldY=0.246+breath;
    this.heldRadius=0.126;
    const dip=0.022*Math.sin(Math.PI*t);
    this.hand(this.leftLayout,0.30+(this.heldX-0.095-0.30)*t,
      0.17+(this.heldY-0.033-0.17)*t-dip+breath*(1-t),0.50,0.80,0.81);
    this.right(0,0.76+(this.heldX-0.76)*t,
      0.17+(this.heldY-0.17)*t-dip+breath*(1-t),0.68+0.025*t);
  }

  private beginThrow():void {
    this.startX=this.heldX;
    this.startY=this.heldY;
    this.launchX=0.40+0.18*this.tx;
    this.launchY=0.30+0.12*this.ty;
    this.elapsed=0;
    this.state='throw';
  }

  private throwMotion():void {
    const wind=this.smooth(this.elapsed/0.24);
    const swing=Math.max(0,Math.min(1,(this.elapsed-0.24)/0.19));
    const sweep=swing*swing;
    const wrist=this.smooth((swing-0.38)/0.62);
    const backX=0.82,backY=0.235;
    this.heldX=this.startX+(backX-this.startX)*wind+(this.launchX-backX)*sweep;
    this.heldY=this.startY+(backY-this.startY)*wind+(this.launchY-backY)*sweep+0.035*Math.sin(Math.PI*swing);
    this.heldRadius=0.126+0.012*wind-0.056*sweep;
    this.hand(this.leftLayout,this.startX-0.095-0.145*wind,this.startY-0.033-0.080*wind,0.50,0.80,0.81);
    this.right(this.elapsed<0.085 ? 0 : 1,this.heldX,this.heldY,0.705+0.10*wind+0.09*sweep,10*wind+(this.releaseAngle-10)*wrist);
    this.positionBall(this.heldX,this.heldY,16,this.heldRadius,0);
    if(swing>=1){
      this.right(2,this.launchX,this.launchY,0.92,this.releaseAngle);
      this.releaseBall();
    }
  }

  private followThrough(t:number):void {
    const cross=this.smooth(t/0.14);
    const recoil=this.smooth((t-0.14)/0.27);
    const lift=this.smooth((t-0.41)/0.23);
    if(t<0.41){
      this.right(2,this.launchX-0.17*cross+0.42*recoil,
        this.launchY-0.043*cross-(this.launchY+0.072)*recoil,
        0.92+0.10*cross-0.25*recoil,this.releaseAngle*(1-recoil));
    }else{
      this.right(0,this.launchX+0.25+(0.76-this.launchX-0.25)*lift,-0.115+0.285*lift,0.68);
    }
    this.hand(this.leftLayout,0.31-0.01*lift,0.133+0.037*lift,0.50,0.80,0.81);
  }

  private positionBall(x:number,y:number,depth:number,radius:number,u:number):void {
    const p=this.camera.viewportToWorldPoint(new APJS.Vector3f(x,y,depth));
    const edge=this.camera.viewportToWorldPoint(new APJS.Vector3f(x+radius,y,depth));
    const scale=Math.sqrt((edge.x-p.x)*(edge.x-p.x)+(edge.y-p.y)*(edge.y-p.y)+(edge.z-p.z)*(edge.z-p.z));
    const t=this.snowball.getTransform();
    t.setWorldPosition(p);
    t.localScale=new APJS.Vector3f(scale,scale,scale);
    t.localEulerAngles=new APJS.Vector3f(-65*u,195*u,12*u);
  }

  private impact():void {
    this.followThrough(0.7);
    this.hitSound.play();
    console.log('[SnowballAR] thump duration='+this.hitSound.duration+' finished='+this.hitSound.isFinished);
    this.placeLastHit();
    this.markAge=0;
    this.burstPlaying=true;
    this.snowball.setEnabledInHierarchy(false);
    this.placeOverlay(this.burstLayout,this.tx,this.ty,Math.min(0.85,this.stampSpan*2.8));
    this.shownFrame=0;
    this.composeSnow(this.frames[0],this.burstOutput,0);
    this.burstImage.texture=this.burstOutput;
    this.burst.setEnabledInHierarchy(true);
    this.refill();
    console.log('[SnowballAR] hit '+this.targetKind+' surface='+this.surface+' x='+this.tx+' y='+this.ty);
  }

  private refill():void {
    this.aimingRing.setEnabledInHierarchy(false);
    this.receive(1);
    this.positionBall(this.heldX,this.heldY,16,this.heldRadius*0.75,0);
    this.snowball.setEnabledInHierarchy(true);
    this.elapsed=0;
    this.state='refill';
  }

  onUpdate(delta:number):void {
    if(!this.initialized) return;
    const dt=Math.max(0,delta);
    this.elapsed+=dt;this.markAge+=dt;this.clock+=dt;
    this.updateMap();
    this.redrawMarks();
    this.resolveProbe();
    this.updateHints();
    if(this.tapTime>=0 && this.clock-this.tapTime>0.30){
      if(this.state==='aim'){
        this.tapTime=-10;
        this.capture();
      } else if(this.allowThrow && this.state==='held'){
        this.tapTime=-10;
        this.allowThrow=false;
        this.clearHit();
        this.burstPlaying=false;
        this.burst.setEnabledInHierarchy(false);
        this.lockTarget(this.tapX,this.tapY);
        this.beginThrow();
      } else if(!this.allowThrow){
        this.tapTime=-10;
      }
    }
    if(this.state==='aim'){
      this.receive(0);
      return;
    }
    if(this.state==='capture'){
      if(++this.captureFrames<2) return;
      this.composeSnow(this.snowMask,this.stainOutput,-1);
      this.faceImage.texture=this.stainOutput;
      for(const stamp of this.stamps) stamp.texture=this.stainOutput;
      this.elapsed=0;
      this.state='collect';
      this.receive(0);
      this.positionBall(0.5,0.57,16,0.25*Math.min(1,1/this.aspect),0);
      this.snowball.setEnabledInHierarchy(true);
    } else if(this.state==='collect'){
      const t=Math.min(1,this.elapsed/0.42);
      this.receive(this.smooth(t));
      const ease=t*t*(3-2*t);
      const x=0.5+(this.heldX-0.5)*ease;
      const y=0.57+(this.heldY-0.57)*ease;
      const radius=(1-ease)*0.25*Math.min(1,1/this.aspect)+ease*this.heldRadius;
      this.positionBall(x,y,16,radius,0);
      if(t>=1){
        this.state='held';
        console.log('[SnowballAR] held');

      }
    } else if(this.state==='refill'){
      const blend=this.smooth(this.elapsed/0.18);
      this.receive(blend);
      this.positionBall(this.heldX,this.heldY-0.03*(1-blend),16,this.heldRadius*(0.75+0.25*blend),0);
      if(blend>=1) this.state='held';
    } else if(this.state==='held'){
      this.receive(1);
      this.positionBall(this.heldX,this.heldY,16,this.heldRadius,0);
    } else if(this.state==='throw'){
      this.throwMotion();
    } else if(this.state==='flight'){
      this.followThrough(this.elapsed);
      const u=Math.min(1,this.elapsed/Math.max(0.5,Math.min(0.8,this.flightSeconds)));
      const locked=this.trackHit();
      const reach=1-Math.pow(1-u,1.65);
      const arc=u<0.7 ? 1-Math.pow(1-u/0.7,2) : 1-Math.pow((u-0.7)/0.3,2);
      const x=this.heldX+(this.tx-this.heldX)*reach-0.045*Math.sin(Math.PI*u)*Math.exp(-5*u);
      const y=this.heldY+(this.ty-this.heldY)*reach+arc*0.14*this.aspect;
      const end=locked ? Math.min(0.065,this.stampSpan*0.27) : 0.008;
      const radius=(1-u)*this.heldRadius+u*end;
      this.positionBall(x,y,16+20*u,radius,u);
      if(u>=1){
        if(locked || (this.targetKind==='object' && this.worldContact)) this.impact();
        else this.refill();
      }
    }
    if(this.burstPlaying){
      const frame=Math.floor(this.markAge*24);
      if(frame>=this.frames.length){
        this.burstPlaying=false;
        this.burst.setEnabledInHierarchy(false);
      } else if(frame!==this.shownFrame){
        this.composeSnow(this.frames[frame],this.burstOutput,frame/15);
        this.shownFrame=frame;
      }
    }
    if(this.burstPlaying){
      const visible=this.trackHit();
      this.burstImage.opacity=visible ? 1 : 0;
      if(visible) this.placeOverlay(this.burstLayout,this.tx,this.ty,Math.min(0.85,this.stampSpan*2.8));
    }
  }
  onDestroy():void {
    if(this.initialized){
      this.clearPlaced();
      this.tossSound.stop();
      this.hitSound.stop();
    }
    const events=APJS.EventManager.getGlobalEmitter();
    events.off(APJS.EventType.Touch,this.touch,this);
    events.off(APJS.EventType.RecordStart,this.startRecording,this);
    events.off(APJS.EventType.RecordEnd,this.beforeRecording,this);
  }
}