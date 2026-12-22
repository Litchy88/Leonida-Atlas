/* Independent mouse axes. No cursor position changes or global hook. */
extern H GetModuleHandleW(const W*);
typedef struct {const Guid *guid;uint32_t offset,type,flags;} ObjectFmt;
typedef struct {uint32_t size,objSize,flags,dataSize,count;ObjectFmt *objects;} Format;
typedef struct Obj Obj;
typedef int32_t Result;
typedef struct {
 void *unknown[2];uint32_t (*release)(Obj*);
 Result (*create)(Obj*,const Guid*,Obj**,void*);
} Driver;
typedef struct {
 void *unknown[2];uint32_t (*release)(Obj*);
 void *unused[4];
 Result (*acquire)(Obj*);Result (*unacquire)(Obj*);
 Result (*read)(Obj*,uint32_t,void*);
 void *getData;
 Result (*format)(Obj*,const Format*);
 void *notify;
 Result (*cooperate)(Obj*,void*,uint32_t);
} Device;
struct Obj {union {Driver *driver;Device *device;};};
_Static_assert(sizeof(Format)==32 && sizeof(ObjectFmt)==24 && offsetof(Device,cooperate)==104,"DirectInput x64 ABI");
extern void *GetModuleHandleW(const uint16_t*);
extern Result DirectInput8Create(void*,uint32_t,const Guid*,Obj**,void*);
static const Guid iid={0xbf798031,0x483a,0x4da2,{0xaa,0x99,0x5d,0x64,0xed,0x36,0x97,0}};
static const Guid sysMouse={0x6f1d2b60,0xd5a0,0x11cf,{0xbf,0xc7,0x44,0x45,0x53,0x54,0,0}};
#define AXIS(n) {0xa36d02e0u+n,0xc9f3,0x11cf,{0xbf,0xc7,0x44,0x45,0x53,0x54,0,0}}
static const Guid axes[]={AXIS(0),AXIS(1),AXIS(2)};
static Obj *di,*dev;
static void *bound;
static int unavailable;
/* Windows keeps one raw mouse target per process. DirectInput receives it
   through a hidden DIEmWin window, which the runner can replace. */
typedef struct {W page,usage;U flags;H target;} RawDevice;
_Static_assert(sizeof(RawDevice)==16,"RAWINPUTDEVICE");
extern U GetRegisteredRawInputDevices(RawDevice*,U*,U);
extern I RegisterRawInputDevices(const RawDevice*,U,U);
extern I GetClassNameW(H,W*,I);
static I rawMouse(RawDevice *out){ // 1 DirectInput, 2 someone else, 0 nobody, -1 unknown
 RawDevice d[16];U n=16,got=GetRegisteredRawInputDevices(d,&n,sizeof(*d));
 if(got==~0u)return -1;
 for(U i=0;i<got;i++)if(d[i].page==1&&d[i].usage==2){
  static const W want[]=L"DIEmWin";
  W name[9]={0};
  *out=d[i];
  if(GetClassNameW(d[i].target,name,9)!=7)return 2;
  for(I k=0;k<7;k++)if(name[k]!=want[k])return 2;
  return 1;
 }
 return 0;
}
static RawDevice lender,owed; // Whose mouse DirectInput borrows, given back by stop().
static void noteLender(void){
 RawDevice d;
 // VODKA's own window comes first. Its game window only replaces a destroyed one.
 if(rawMouse(&d)==2&&(!lender.page||!IsWindow(lender.target)))lender=d;
}
static void giveBack(void){
 RawDevice d;
 if(lender.page&&!rawMouse(&d)&&(!lender.target||IsWindow(lender.target)))RegisterRawInputDevices(&lender,1,sizeof(lender));
 owed=lender;lender=(RawDevice){0};
}
static void stop(void){
 I held=!!dev;
 if(dev){noteLender();dev->device->unacquire(dev);dev->device->release(dev);dev=0;}
 if(di){di->driver->release(di);di=0;}
 if(held)giveBack();
 bound=0;
}
static int relative(void *win,int32_t *xyz){
 if(unavailable)return 0;
 if(win!=bound){
  stop();
  ObjectFmt o[3];
  for(int i=0;i<3;i++)o[i]=(ObjectFmt){axes+i,4u*i,0x00ffff03u|(i==2?0x80000000u:0),0};
  Format fmt={sizeof(Format),sizeof(ObjectFmt),2,12,3,o};
  if(DirectInput8Create(GetModuleHandleW(0),0x800,&iid,&di,0)<0||!di||
     di->driver->create(di,&sysMouse,&dev,0)<0||!dev||
     dev->device->format(dev,&fmt)<0||dev->device->cooperate(dev,win,6)<0){
    stop();unavailable=1;return 0;
  }
  bound=win;
 }
 if(dev->device->read(dev,12,xyz)>=0)return 1;
 noteLender();
 if(dev->device->acquire(dev)<0)return 0;
 return dev->device->read(dev,12,xyz)>=0;
}
static _Atomic Q lastMove;
static int mouseMode=1,acquired,prevKeys,lastF10,autoFallback;
static Q retryMouse,probeAt,ackAt,nextTry;
static I pointerReady,receivedMotion,restarts,frameReady,firstOpen;
static Q frameDeadline,armedAt;
static I rebaseline,padInUse;
static void waitForFrame(Q now){
 padInUse=0;frameReady=0;frameDeadline=now+180;armedAt=0;
}
static int frameCanSample(Q now){
 if(!frameDeadline)return 1;
 if(!frameReady&&now<frameDeadline)return 0;
 frameDeadline=0;return 1;
}
static W *decimal(W *w,I n){
 U x=(U)n;
 if(n<0){*w++='-';x=0u-x;}
 W tmp[10];U i=0;
 do{tmp[i++]='0'+x%10;x/=10;}while(x);
 while(i)*w++=tmp[--i];
 return w;
}
static void postMouse(I dx,I dy,I z,I keys){
 W buf[80];W *w=buf;
 const W *p=L"{\"motion\":[";
 while(*p)*w++=*p++;
 w=decimal(w,dx);*w++=',';w=decimal(w,dy);*w++=',';
 w=decimal(w,z);*w++=',';w=decimal(w,keys);*w++=']';*w++='}';*w=0;
 call(view,32,buf);
}
static void clearMouse(void){
 stop();unavailable=acquired=0;retryMouse=probeAt=ackAt=nextTry=0;
 rebaseline=pointerReady=receivedMotion=restarts=0;armedAt=0;prevKeys=-1;
}
static void sampleMouse(I active,Q now){
 if(!active){
  if(acquired)call(view,32,L"{\"pointer\":-1}");
  clearMouse();lastF10=1;return;
 }
 I f10=combo(modeKey);
 if(f10&&!lastF10){mouseMode=!mouseMode;clearMouse();autoFallback=0;
  if(!mouseMode)call(view,32,L"{\"pointer\":0}");
 }
 lastF10=f10;
 if(!mouseMode||now<nextTry)return;
 I keys=(GetAsyncKeyState(1)<0?1:0)|(GetAsyncKeyState(2)<0?2:0);
 I xyz[3]={0};
 if(!relative(game,xyz)){
  if(!retryMouse){call(controller,12,0);}
  if(acquired){call(view,32,L"{\"pointer\":-1}");acquired=pointerReady=0;}
  if(!retryMouse)retryMouse=now;
  if(now-retryMouse>=1800){
   clearMouse();mouseMode=0;autoFallback=1;call(view,32,L"{\"pointer\":-2}");
  }else{
   stop();unavailable=0;nextTry=now+100;
  }
  return;
 }
 retryMouse=nextTry=0;
 if(rebaseline){rebaseline=0;prevKeys=keys;postMouse(0,0,0,keys);}
 if(!acquired){
  acquired=1;prevKeys=keys;probeAt=now+420;ackAt=now+150;
  call(view,32,L"{\"pointer\":1}");postMouse(0,0,0,keys);
 }else if(!pointerReady&&now>=ackAt){
  call(view,32,L"{\"pointer\":1}");postMouse(0,0,0,prevKeys);ackAt=now+400;
 }
 // Do not treat stale DirectInput deltas as proof that the visible pointer moved.
 if(!armedAt)armedAt=now;
 if(xyz[0]||xyz[1])lastMove=now;
 if(xyz[0]||xyz[1]||xyz[2]||keys!=prevKeys)postMouse(xyz[0],xyz[1],xyz[2],keys);
 prevKeys=keys;
 // Reopen a silent device without dropping any held click. A second,
 // bounded recovery refocuses WebView on the first cold start only.
 if(!receivedMotion&&pointerReady&&!keys&&!xyz[0]&&!xyz[1]&&!xyz[2]&&now>=probeAt){
  if(!restarts){
   restarts=1;probeAt=now+520;
   // The successful read above already checked device health.
   // Another read would consume motion arriving between polls.
  }else if(firstOpen&&restarts==1&&now>=armedAt+1000&&!padInUse){
   restarts=2;stop();unavailable=0;acquired=pointerReady=0;nextTry=now+32;
   call(controller,12,0);
  }
 }
}

// VODKA's game window can take the mouse just after we gave it back. VODKA counts
// that against its fast mouse thread and drops it for the session after three.
static Q owedUntil;
static void keepOwner(Q now){
 RawDevice d;
 if(dev||now>=owedUntil||owed.target==game||!IsWindow(owed.target))return;
 if(rawMouse(&d)==2&&d.target==game)RegisterRawInputDevices(&owed,1,sizeof(owed));
}
static void drivePointer(I active,Q now){
 if(!active){sampleMouse(0,now);return;}
 if(!frameCanSample(now))return;
 sampleMouse(1,now);
}
