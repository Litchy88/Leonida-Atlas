/* Leonida Atlas. Windows x64, public VISE and WebView2 APIs only.
 * One STA at a time. No game memory access, injection, subclassing or global input hooks. */
#include "vise.h"
typedef uint16_t W;
typedef int32_t I;
typedef uint32_t U;
typedef uint64_t Q;
typedef void *H;
typedef struct {I x,y,r,b;} Rect;
typedef struct {U a;W b,c;uint8_t d[8];} Guid;
typedef struct {H h;U msg;Q wp,lp;U time;I x,y;U priv;} Msg;
typedef I (*Method)(void*,...);
typedef struct {Method *v;} Com;
#define call(p,i,...) ((p)->v[i]((p),##__VA_ARGS__))
#define drop(p) do{if(p){call(p,2);p=0;}}while(0)
#define SV(s) ((vise_str_view_t){s,sizeof(s)-1})
extern I GetModuleHandleExW(U,H,H*);
extern void FreeLibraryAndExitThread(H,U) __attribute__((noreturn));
extern U GetModuleFileNameW(H,W*,U);
extern H LoadLibraryExW(const W*,H,U);
extern I FreeLibrary(H);
extern H GetProcAddress(H,const char*);
extern U GetCurrentProcessId(void);
extern U GetCurrentThreadId(void);
extern I PostThreadMessageW(U,U,Q,Q);
extern U GetEnvironmentVariableW(const W*,W*,U);
extern I CreateDirectoryW(const W*,H);
extern U GetFileAttributesW(const W*);
extern H CreateThread(H,Q,U(*)(H),H,U,U*);
extern I CloseHandle(H);
extern Q GetTickCount64(void);
extern I MultiByteToWideChar(U,U,const char*,I,W*,I);
extern H GetForegroundWindow(void);
extern H GetFocus(void);
extern H SetFocus(H);
extern U GetWindowThreadProcessId(H,U*);
extern I GetClientRect(H,Rect*);
extern I GetWindowRect(H,Rect*);
extern I IsWindow(H);
extern I IsIconic(H);
extern H MonitorFromWindow(H,U);
extern int16_t GetAsyncKeyState(I);
extern I PeekMessageW(Msg*,H,U,U,U);
extern I TranslateMessage(Msg*);
extern Q DispatchMessageW(Msg*);
extern H SetWindowsHookExW(I,Q(*)(I,Q,Q),H,U);
extern Q CallNextHookEx(H,I,Q,Q);
extern I UnhookWindowsHookEx(H);
extern U MsgWaitForMultipleObjectsEx(U,H,U,U,U);
extern U GetDpiForWindow(H);
extern H GetWindowDpiAwarenessContext(H);
extern H SetThreadDpiAwarenessContext(H);
extern I CoInitializeEx(H,U);
extern void CoUninitialize(void);
extern void CoTaskMemFree(H);
extern I UrlCreateFromPathW(const W*,W*,U*,U);
extern I CreateDXGIFactory1(const Guid*,Com**);
#include "obj/boot.h"
_Static_assert(sizeof(Msg)==48 && sizeof(Rect)==16 && sizeof(W)==2,"Win64");
typedef struct {
 W name[32]; Rect desktop; I active,rotation; H monitor; U bits,space; float primaries[11];
} Desc;
_Static_assert(offsetof(Desc,space)==100 && sizeof(Desc)==152,"DXGI_OUTPUT_DESC1");
/* Monitor and color space belong to the current game window, never guessed from resolution. */
static I display_mode(H monitor){
 static const Guid factoryId={0x770aae78,0xf26f,0x4dba,{0xa8,0x29,0x25,0x3c,0x83,0xd1,0xb3,0x87}};
 static const Guid out6Id={0x068346e8,0xaaec,0x4b84,{0xad,0xd7,0x13,0x7f,0x51,0x3f,0x77,0xa1}};
 Com *fac=0,*ad=0,*out=0,*six=0;
 I mode=-1;
 if(CreateDXGIFactory1(&factoryId,&fac)<0||!fac)return mode;
 for(U i=0;i<32&&mode<0&&call(fac,12,i,&ad)>=0&&ad;i++){
  for(U j=0;j<64&&mode<0&&call(ad,7,j,&out)>=0&&out;j++){
   Desc desc;
   if(call(out,0,&out6Id,&six)>=0&&six&&call(six,27,&desc)>=0&&desc.monitor==monitor){
    mode=desc.space==12?1:desc.space==0?0:-1;
   }
   drop(six);drop(out);
  }
  drop(ad);
 }
 drop(fac);
 return mode;
}
/* Asynchronous single-producer/single-consumer mailboxes, bounded and nonblocking. */
typedef struct { _Atomic U n; char data[32768]; } Mail;
static Mail initMsg,coord,prefs,route,receipt,hunt,step;
static void send(Mail *m,vise_str_view_t s){
 if(!s.len||s.len>sizeof(m->data)||m->n)return;
 for(U i=0;i<s.len;i++)m->data[i]=s.data[i];
 m->n=(U)s.len;
}
static _Atomic I state,want,busy,visible;
static _Atomic U webThread;
static _Atomic I htmlReady;
static U warmRetries;
static void wakeWeb(void){
 U id=webThread;
 // WM_NULL only wakes our own message pump. Polling still works during startup.
 if(id)PostThreadMessageW(id,0,0,0);
}
// -1: the game was not in front. Nothing was tried, so keep waiting for it.
static I retryWarm(I status,U tries){
 return status==-1||(tries<3&&(status==-4||status==-9||status==-11));
}
static _Atomic Q beat;
static H game;
extern I IsChild(H,H);
static I atlasFront(void){
 H fg=GetForegroundWindow();
 return fg&&game&&(fg==game||IsChild(game,fg));
}
static Com *controller,*view,*saver;
static I modeKey=333,exitKey=123;
static I combo(I k){
 return k&&((GetAsyncKeyState(17)<0)==(k>=256))&&GetAsyncKeyState(k%256)<0;
}
#include "mouse.h"
static W path[2048],url[6144],profile[2048],wide[32769];
static I phase,shown,nav,transparent,exposed,painted;
static Q reg;
static void fail(I code){if(want)state=-code;want=0;visible=0;}
static int append(W *s,U pos,const W *t){
 while(*t&&pos<2047)s[pos++]=*t++;
 s[pos]=0;return !*t;
}
static H loadFiles(H self){
 U len=GetEnvironmentVariableW(L"LOCALAPPDATA",profile,2048);
 if(!len||len>=1940)return 0;
 // Load the matching HTML and loader from the plugin directory only.
 U z=GetModuleFileNameW(self,path,2048);
 if(!z||z>=1980)return 0;
 while(z&&path[z-1]!='\\')z--;
 if(!z||!append(path,z,L"Leonida\\Atlas.html")||GetFileAttributesW(path)==0xffffffff)return 0;
 U n=6144;
 if(UrlCreateFromPathW(path,url,&n,0)<0)return 0;
 if(!append(profile,len,L"\\LeonidaAtlasInGame"))return 0;
 CreateDirectoryW(profile,0);
 z=0;while(path[z])z++;
 while(z&&path[z-1]!='\\')z--;
 if(!z||!append(path,z,L"WebView2Loader.dll"))return 0;
 return LoadLibraryExW(path,0,0x900);
}
// Single producer on the WebView STA. Keep the final selection if the game
// has not yet polled the preceding message. Never overwrite a reader.
typedef struct { char data[360]; U len; } Last;
static Last finalRoute,finalHunt,finalKeys;static Mail bindings;
static void latest(Mail *m, Last *next, const char *s, U n){
 if(!m->n){next->len=0;send(m,(vise_str_view_t){s,n});return;}
 for(U i=0;i<n;++i)next->data[i]=s[i];
 next->len=n;
}
static void retryLast(Mail *m, Last *next){
 if(next->len&&!m->n){send(m,(vise_str_view_t){next->data,next->len});next->len=0;}
}
static _Atomic I padEnabled=1;
static I optSDL,langPending;
static _Atomic I faultCode,sonyLive,usbScore;
static _Atomic Q guardedAt,deniedAt,padHold,usbTail;
static Q allowStep;
static Q webHold;
// Timestamps measured on the same monotonic clock. Only the VISE callback
// writes the log, once per opening. No raw keystrokes or device identifiers.
static _Atomic Q requestedAt,exposedAt,padReadyAt,firstActionAt,guardEnded;
static Q offsetMs(Q at,Q base){return at>=base&&base?at-base+1:0;}
// First loss and first recovery of the raw mouse in each opening.
static _Atomic Q lostAt,regainedAt,lastMoveAt,closeAt;
static I ownerSeen;static Q ownerNext,retakeAt;
static void watchOwner(Q now){
 if(now<ownerNext)return;
 ownerNext=now+50;
 RawDevice d;I owner=rawMouse(&d);
 if(owner==1){
  if(!ownerSeen&&lostAt&&!regainedAt)regainedAt=offsetMs(now,requestedAt);
  ownerSeen=1;
 }else if(owner!=-1&&(ownerSeen||lostAt)){
  ownerSeen=0;if(!lostAt)lostAt=offsetMs(now,requestedAt);
  // Only a full release makes DirectInput register again; relative() reacquires.
  if(dev&&now>=retakeAt){retakeAt=now+250;noteLender();dev->device->unacquire(dev);}
 }
}
static void metric(const vise_host_api_v1 *h,const char *prefix,Q value){
 if(!h->log||!value)return;
 char buf[128],digits[24];U i=0,n=0;
 while(*prefix&&i<96)buf[i++]=*prefix++;
 value--;
 do{digits[n++]='0'+value%10;value/=10;}while(value);
 while(n)buf[i++]=digits[--n];
 buf[i++]=' ';buf[i++]='m';buf[i++]='s';
 h->log(h->ctx,VISE_LOG_INFO,(vise_str_view_t){buf,i});
}
static I message(W *s){
 if(!s)return 0;
 if(s[0]=='L'&&(s[1]=='0'||s[1]=='1')&&!s[2]){__atomic_store_n(&langPending,s[1]=='1'?2:1,__ATOMIC_RELEASE);return 0;}
 if(s[0]=='S'&&(s[1]=='0'||s[1]=='1')&&!s[2]){optSDL=s[1]-'0';return 0;}
 if(s[0]=='G'&&(s[1]=='0'||s[1]=='1')&&!s[2]){padEnabled=s[1]-'0';return 0;}
 if(s[0]=='H'&&!s[1]&&shown&&padEnabled){webHold=GetTickCount64()+320;return 0;}
 if(s[0]=='h'&&!s[1]){webHold=0;return 0;}
 if(s[0]=='B'&&!s[1]){if(shown&&visible&&acquired)rebaseline=1;return 0;}
 if((s[0]=='N'||s[0]=='A')&&!s[1]&&shown&&visible){
  if(s[0]=='N')padReadyAt=offsetMs(GetTickCount64(),requestedAt);
  else{padInUse=1;firstActionAt=offsetMs(GetTickCount64(),requestedAt);}
  return 0;
 }
 if(s[0]=='R'&&!s[1]){if(shown&&visible)frameReady=1;return 0;}
 if(s[0]=='M'&&!s[1]){if(acquired&&shown&&visible){receivedMotion=1;firstOpen=0;}return 0;}
 if(s[0]=='P'&&!s[1]){pointerReady=1;return 0;}
 if(s[0]=='q'&&!s[1]){visible=0;return 0;}
 if(s[0]=='V'&&!s[1]){painted=1;return 0;}
 if(s[0]=='y'&&!s[1]){phase=4;htmlReady=1;return 0;}
 if(s[0]=='e'&&!s[1]){fail(8);return 0;}
 if(s[0]=='K'){
  char buf[21];buf[0]=buf[20]='"';buf[1]='K';
  I k[6]={0};
  for(I i=1;i<19;++i){
   if(s[i]<'0'||s[i]>'9')return 0;
   buf[i+1]=(char)s[i];k[(i-1)/3]=k[(i-1)/3]*10+s[i]-'0';
  }
  if(s[19])return 0;
  modeKey=k[3];exitKey=k[4];
  latest(&bindings,&finalKeys,buf,21);return 0;
 }
 if(s[0]=='T'){
  char buf[360];U j=1;buf[0]='"';buf[1]='T';
  for(;j<350&&s[j];j++){
   W c=s[j];if(c<32||c>126||c=='"'||c==92)return 0;
   buf[1+j]=(char)c;
  }
  if(!s[j]&&j>=2){buf[1+j]='"';latest(&hunt,&finalHunt,buf,j+2);}
  return 0;
 }
 if((s[0]=='W'||s[0]=='C')&&((shown&&visible)||allowStep)){
  char buf[64];U j=1;buf[0]='"';buf[1]=(char)s[0];
  while(j<55&&s[j]){
   W c=s[j];if((c<'0'||c>'9')&&c!=':'&&c!='-')return 0;
   buf[1+j]=(char)c;j++;
  }
  if(!s[j]&&j>=8){buf[1+j]='"';latest(&route,&finalRoute,buf,j+2);allowStep=0;}
  return 0;
 }
 if(s[0]!='r'||prefs.n)return 0;
 U i=1; prefs.data[0]='"';prefs.data[1]='r';
 while(i<11100&&s[i]>='0'&&s[i]<='9'){
  prefs.data[i+1]=(char)s[i];i++;
 }
 if(!s[i]&&i>8){prefs.data[i+1]='"';prefs.n=i+2;}
 return 0;
}
typedef struct {Method *v;U type;} Handler;
static Method table[4];static Handler cb[7];
static I query(Handler *me,const Guid *id,H *p){
 if(!p||!id)return (I)0x80004003;
 *p=0;
 /* IUnknown and the seven specific interfaces explicitly registered below. */
 static const U iids[]={0x4e8a3389,0x6c4819f3,0xb99369f3,0x57213f19,0x9adbe429,0xd4c185fe,0x79e0aea4};
 if(id->a!=0&&id->a!=iids[me->type])return (I)0x80004002;
 *p=me;return 0;
}
static I ref(Handler *me){(void)me;return 2;}
static I invoke(Handler *me,Q result,H data){
 I hr=(I)result;
 if(me->type==4){ /* Block all later top-level navigations, including reload and drops. */
  Com *args=data;
  if(nav++||!want)call(args,8,1);
  return 0;
 }
 if(me->type==5){Com *args=data;call(args,6,1);return 0;}
 if(!want)return 0;
 if(me->type==6){ /* Browser (0) or page (1) process gone: end this run, the next F8 starts a new one. */
  Com *args=data;I kind=-1;
  if(call(args,3,&kind)>=0&&(kind==0||kind==1))fail(11);
  return 0;
 }
 if(me->type==3){
  W *s=0;Com *args=data;
  if(call(args,5,&s)>=0)message(s);
  if(s)CoTaskMemFree(s);
  return 0;
 }
 if(hr<0||!data){fail(4+me->type);return 0;}
 if(me->type==0){
  Com *env=data;phase=1;
  if(call(env,3,game,&cb[1])<0)fail(5);
 }else if(me->type==1){
  controller=data;call(controller,1);
  call(controller,4,0);
  // ICoreWebView2Controller2::put_DefaultBackgroundColor(transparent).
  static const Guid id2={0xc979903e,0xd4ca,0x4228,{0x92,0xeb,0x47,0xee,0x3f,0xa9,0x6e,0xab}};
  Com *extra=0;
  if(call(controller,0,&id2,&extra)>=0&&extra){
   transparent=call(extra,27,(U)0)>=0;drop(extra);
  }
  // ICoreWebView2Controller3. Leave bounds in raw pixels and browser zoom at 1.
  static const Guid id3={0xf9614724,0x5d2b,0x41dc,{0xae,0xf7,0x73,0xd6,0x2b,0x51,0x54,0x3b}};
  if(call(controller,0,&id3,&extra)>=0&&extra){
   call(extra,31,1); // put_ShouldDetectMonitorScaleChanges
   drop(extra);
  }
  if(call(controller,25,&view)<0||!view){fail(6);return 0;}
  // ICoreWebView2_19, absent from older runtimes: the map then works as before.
  static const Guid id19={0x6921f954,0x79b0,0x437f,{0xa9,0x97,0xc8,0x58,0x11,0x89,0x7c,0x68}};
  if(call(view,0,&id19,&saver)<0)saver=0;
  Com *settings=0;
  if(call(view,3,&settings)>=0&&settings){
    call(settings,10,0);call(settings,12,0);call(settings,14,0);
    call(settings,16,0);call(settings,18,0);drop(settings);
  }
  phase=2;
  if(call(view,34,&cb[3],&reg)<0||call(view,7,&cb[4],&reg)<0||
     call(view,44,&cb[5],&reg)<0||call(view,25,&cb[6],&reg)<0||call(view,27,boot,&cb[2])<0)fail(6);
 }else if(me->type==2){
  phase=3;if(call(view,5,url)<0)fail(7);
 }
 return 0;
}
// Memory target while the map is closed. Unlike TrySuspend, scripts keep running, so tours do too.
static void saveMemory(I on){
 static I saving;
 if(!saver)saving=0;
 else if(saving!=on){saving=on;call(saver,120,on);} // put_MemoryUsageTargetLevel, best effort
}
static void flush(Mail *m){
 U n=m->n;if(!n)return;
 I count=MultiByteToWideChar(65001,8,m->data,(I)n,wide,32768);
 if(count>0){wide[count]=0;if(call(view,32,wide)<0)return;}
 m->n=0;
}
typedef I (*CreateEnvironment)(const W*,const W*,H,Handler*);
// Public VISE XInput mask, also read by vise-mnk. Only release our own
// mask. The per-frame PAD guard in the Luau script remains independent.
static U (*maskRead)(void);
static void (*maskSet)(uint16_t);
static I ownMask;static U priorMask;
static void guard(I enabled){
 if(!maskRead||!maskSet)return;
 U mask=maskRead();
 if(mask!=65535)ownMask=0;
 if(enabled&&mask!=65535){priorMask=mask;maskSet(65535);ownMask=1;}
 if(!enabled&&ownMask){maskSet((uint16_t)priorMask);ownMask=0;}
}
// Hide polled keys from the game while the map is in front. Only the VISE
// bridge is used: it filters the game alone, so F8 and F12 stay readable here.
// The bridge forgets the request on every tick, so ours must follow it on the
// same thread. The deadline frees the keyboard if the web thread ever stalls.
static void (*blockInput)(U);
static _Atomic Q keysUntil;
static void findKeyBlock(void){
 H vh=GetModuleHandleW(L"ViceHook.dll");
 blockInput=vh&&GetProcAddress(vh,"vise_compat_vicehook_get_stats")?(void(*)(U))GetProcAddress(vh,"blockGameInput"):0;
}
static void tick(void *ctx,double dt){
 (void)ctx;(void)dt;
 if(GetTickCount64()<keysUntil&&blockInput)blockInput(1); // VH_BLOCK_KEYBOARD
}
#include "pad.h"
#include "isolate.h"
// Own a clip only while our relative cursor is active in the foreground.
// A different clip chosen by the game is left alone at release.
extern I ClipCursor(const Rect*);
extern I GetClipCursor(Rect*);
extern I ClientToScreen(H,void*);
static Rect limited,previous;
static I clipped;
// Only hand focus back if our queue still owns a child of the foreground game.
static void returnFocus(void){
 H child=GetFocus();
 if(child&&child!=game&&atlasFront()&&IsChild(game,child))SetFocus(game);
}
static I equalRect(Rect a,Rect b){return a.x==b.x&&a.y==b.y&&a.r==b.r&&a.b==b.b;}
static void fence(I enable){
 Rect r,now;
 if(!enable){
  if(clipped&&GetClipCursor(&now)&&equalRect(now,limited)){
   // A previous clip may belong to a removed monitor.
   Rect client;
   if(atlasFront()&&GetWindowRect(game,&client)&&previous.r>client.x&&previous.x<client.r&&
       previous.b>client.y&&previous.y<client.b)ClipCursor(&previous);
   else ClipCursor(0);
  }
  clipped=0;return;
 }
 if(!GetClientRect(game,&r)||!ClientToScreen(game,&r.x)||!ClientToScreen(game,&r.r)||
    r.r<=r.x||r.b<=r.y||!GetClipCursor(&now))return;
 if(equalRect(now,r))return;
 if(!clipped)previous=now;
 if(ClipCursor(&r)){limited=r;clipped=1;}
}
#include "tracker.h"
// VODKA cycles and saves its vehicle camera mode on the F8 window message.
// VISE polls the key instead, so Atlas still sees it.
static Q dropF8(I code,Q wp,Q lp){
 Msg *m=(Msg*)lp;
 if(code>=0&&m->msg==256&&m->wp==119)m->msg=0;
 return CallNextHookEx(0,code,wp,lp);
}
static H hideF8(H win){return SetWindowsHookExW(3,dropF8,0,GetWindowThreadProcessId(win,0));}
static U run(H self){
 H loader=0,f8=hideF8(game);
 I com=CoInitializeEx(0,2);
 Q start=GetTickCount64(),colorAt=0;
 H mon=0;
 I width=0,height=0,prev=-2;
 U dpi=0; Q checkParent=0; Rect parent={0};
 Q closedAt=0,appeared=0,hideAt=0;Q asideUntil=0;I asideDone=0;I previousSource=-1,previousUsb=-1,previousMap=-1,previousGate=-1,previousScore=-1;Q reportAt=0;
 phase=shown=exposed=nav=transparent=painted=0;firstOpen=1;frameDeadline=0;
 finalRoute.len=finalHunt.len=finalKeys.len=0;bindings.n=0;allowStep=0;
 Drain drain={0};Q toggleEnd=0,neutralAt=0,releaseAt=0,draining=0,safetyEnd=0;webHold=0;
 H xi=GetModuleHandleW(L"xinput1_4.dll");
 maskRead=xi?(U(*)(void))GetProcAddress(xi,"vise_xinput_get_suppress_mask"):0;
 maskSet=xi?(void(*)(uint16_t))GetProcAddress(xi,"vise_xinput_set_suppress_mask"):0;
 rawRead=xi?(U(*)(U,RawPad*))GetProcAddress(xi,"vise_xinput_get_raw_state"):0;
 findKeyBlock();
 optSDL=0;usbTail=0;sonyLive=0;usbScore=0;resetPad();
 clearMouse();lastF10=1;if(autoFallback){mouseMode=1;autoFallback=0;}
 if(com<0){fail(2);goto done;}
 SetThreadDpiAwarenessContext(GetWindowDpiAwarenessContext(game));
 atlasAssets(self);
 loader=loadFiles(self);
 CreateEnvironment create=loader?(CreateEnvironment)GetProcAddress(loader,"CreateCoreWebView2EnvironmentWithOptions"):0;
 if(!create){fail(3);goto done;}
 table[0]=(Method)query;table[1]=(Method)ref;table[2]=(Method)ref;table[3]=(Method)invoke;
 for(U i=0;i<7;i++){cb[i].v=table;cb[i].type=i;}
 if(create(0,profile,0,&cb[0])<0){fail(4);goto done;}
 webThread=GetCurrentThreadId();
 while(want){
  Msg m;
  for(U i=0;i<96&&PeekMessageW(&m,0,0,0,1);i++){
   if(m.msg==18){want=0;break;}
   TranslateMessage(&m);DispatchMessageW(&m);
  }
  Q now=GetTickCount64(),alive=beat;
  if(!want||!IsWindow(game)||(now>alive&&now-alive>(shown?5500u:60000u)))break;
  if(phase<4&&now-start>22000){fail(9);break;}
  I active=atlasFront();
  if(visible||!shown)updateCard(now,active);
  if(!visible&&!shown&&releaseAt){
   if(!active||now>=safetyEnd||now>alive+500||combo(exitKey)){
    releaseAt=usbTail=tailBeat=padHold=0;
   }else{
    I padDown=drainPad(&drain,now);
    if(padDown||(now-drain.start<6000&&keysHeld())||now<padHold){
     tailBeat=now;usbTail=drain.usb?now:0;releaseAt=now+95;
    }else{
     usbTail=tailBeat=0;
     if(now>=releaseAt)releaseAt=0;
    }
   }
  }
  keepOwner(now);
  if(visible){closedAt=0;releaseAt=safetyEnd=usbTail=tailBeat=padHold=0;}
  // Refresh the public output mask before polling a physical device.
  guard(visible||shown||(active&&now<releaseAt));
  keysUntil=active&&(visible||shown||now<releaseAt)?now+250:0;
  if(closedAt&&!releaseAt&&!visible&&!shown){
   guardEnded=offsetMs(now,closedAt);closedAt=0;
  }
  I strict=optSDL&&padEnabled;
  I requested=active&&(visible||shown||now<releaseAt);
  I keep=0;
  if(!strict&&active&&savedMap&&psDevice&&(visible||shown||(toggleEnd&&requested))){
   keep=deferRelease(now,(visible||shown)?psHeld(now):!!drain.usb,&toggleEnd,&neutralAt)&&psDevice;
   if(now>=toggleEnd)keep=0;
  }else toggleEnd=0;
  if(psDevice&&!keep&&(!padEnabled||!requested))psStop();
  if(padEnabled&&active&&visible&&!psDevice){I obs[8];psRead(now,obs);}
  I liveUSB=requested&&psDevice&&psStatus==3;
  if(!liveUSB)usbScore=0;
  sonyLive=liveUSB;
  isolatePad((strict&&requested)||keep,now);
  if(allowStep&&now>allowStep)allowStep=0;
  retryLast(&bindings,&finalKeys);retryLast(&route,&finalRoute);retryLast(&hunt,&finalHunt);
  if(phase==4&&view){
   if(step.n){allowStep=now+1800;flush(&step);}
   flush(&receipt);
  }
  if(shown&&!visible&&!draining){
   capturePad(&drain,now);snapshotKeys();
   // A delayed close notification cannot acquire a fresh USB command.
   if(sourceKind==4&&rawSent)drain.usb&=heldBits(prior);
  }else if(shown&&!visible&&draining){drainPad(&drain,now);keysHeld();}
  if(shown&&!visible&&active&&now<webHold&&!combo(exitKey)&&(!draining||now<draining)){
   if(!draining){draining=now+900;call(view,32,L"{\"drain\":true}");}
   tailBeat=now;guard(1);fence(0);
   MsgWaitForMultipleObjectsEx(0,0,10,0x04ff,4);continue;
  }
  if(visible&&draining){draining=0;call(view,32,L"{\"drain\":false}");previousGate=-1;rebaseline=1;}
  if(shown&&!visible){draining=0;webHold=0;safetyEnd=now+9000;closedAt=now;releaseAt=now+110;tailBeat=usbTail=0;padMsg.n=0;rawSent=0;firstOpen=0;frameDeadline=0;
   if(mouseMode){lastMoveAt=offsetMs(lastMove,requestedAt);closeAt=offsetMs(now,requestedAt);}
   fence(0);clearMouse();owedUntil=now+1500;returnFocus();
   call(view,32,L"{\"visible\":false}");
   hideAt=now+120; // Already transparent: leave the page time to release its bitmaps.
   shown=0;state=0;coord.n=0;initMsg.n=0;updateCard(now,active);
  }
  if(hideAt&&now>=hideAt){hideAt=0;if(call(controller,4,0)<0){fail(10);break;}}
  if(asideUntil&&(painted||now>=asideUntil)){asideUntil=0;width=height=0;} // Real bounds, just below.
  if(phase==4&&!shown&&!visible&&!hideAt)saveMemory(1);
  if(active&&shown&&combo(exitKey))visible=0; // F12
  if(controller&&view&&!IsIconic(game)&&(visible||!width||prev==-2)){
   // The game can move while hidden or switch DPI at identical client size.
   I changed=0;
   if(now>=checkParent||(!shown&&visible)){
    checkParent=now+100;
    U next=GetDpiForWindow(game); Rect box;
    changed=next!=dpi;dpi=next;
    if(GetWindowRect(game,&box)&&(!equalRect(box,parent)||changed)){
     parent=box;call(controller,23);
    }
   }
   Rect r;
   if(GetClientRect(game,&r)&&r.r>0&&r.b>0&&(changed||width!=r.r||height!=r.b)){
    width=r.r;height=r.b;
    if(call(controller,6,&r)<0){fail(10);break;}
   }
   if(phase==4){
    H current=MonitorFromWindow(game,2);
    if(now>=colorAt||current!=mon){
     colorAt=now+2500;
     mon=current;
     I mode=display_mode(mon);
     if(prev!=mode){prev=mode;call(view,32,mode==1?L"{\"hdr\":1}":mode==0?L"{\"hdr\":0}":L"{\"hdr\":-1}");}
    }
    if(!shown&&visible&&active&&width&&height){
     guard(1);hideAt=0;saveMemory(0);
     call(view,32,transparent?L"{\"glass\":true}":L"{\"glass\":false}");
     call(view,32,GetModuleHandleW(L"vise-mnk.asi")?L"{\"mnk\":true}":L"{\"mnk\":false}");
     lastF10=1;appeared=now;previousGate=-1;
     if(autoFallback){mouseMode=1;autoFallback=0;}
     waitForFrame(now);
     lostAt=regainedAt=lastMove=0;ownerSeen=0;ownerNext=retakeAt=0;
     // Let the document prepare the canvas before exposing the first surface.
     call(view,32,maskRead&&maskSet&&maskRead()==65535?L"{\"isolation\":true}":L"{\"isolation\":false}");
     shown=1;exposed=0;state=2;
     if(call(view,32,L"{\"visible\":true}")<0){fail(10);break;}
    }
    if(shown){flush(&initMsg);flush(&coord);active=atlasFront();if(!exposed&&visible&&active&&(frameReady||now>=appeared+180)){
      if(!asideDone){ // WebView2 paints its very first surface opaque dark grey: let it pass beside the game's client area.
       Rect aside={width,0,width*2,height};asideDone=1;
       if(call(controller,6,&aside)>=0)asideUntil=now+1000;
      }
      if(call(controller,4,1)<0){fail(10);break;}
      call(controller,12,0);exposed=1;exposedAt=offsetMs(GetTickCount64(),requestedAt);
     }
     if(exposed){
      drivePointer(visible&&active,now);
      if(acquired)watchOwner(now);
      // A stale gate must never survive a lost foreground or refocus.
      if(!active||!visible){guardedAt=0;usbScore=0;}
      I gate=!active||!visible?0:!maskRead||!maskSet||maskRead()!=65535?1:!guardedAt||now>=guardedAt+420?(deniedAt&&now<deniedAt+420?faultCode:2):3;
      I score=gate==3&&liveUSB?usbScore:0;
      gate=usbPermission(gate,strict,score);
      if(gate==3&&!strict&&liveUSB&&score!=9)gate=score?7:2;
      I reporting=sourceKind!=previousSource||psStatus!=previousUsb||score!=previousScore||gate!=previousGate||mapStatus!=previousMap||now>=reportAt;
      if(reporting&&gate!=3&&active&&visible&&padEnabled){I obs[8];psRead(now,obs);}
      if(reporting){
       previousSource=sourceKind;previousUsb=psStatus;previousScore=score;previousGate=gate;previousMap=mapStatus;reportAt=now+600;
       W buf[48],*w=buf;const W *q=L"{\"padGate\":[";
       while(*q)*w++=*q++;
       w=decimal(w,gate);*w++=',';w=decimal(w,sourceKind);*w++=',';w=decimal(w,psStatus);*w++=',';w=decimal(w,mapStatus);*w++=',';w=decimal(w,score);*w++=']';*w++='}';*w=0;
       call(view,32,buf);
      }
      if(gate==3)pumpPad(now,strict);
      else{padMsg.n=0;rawSent=sourceKind=0;}
     }}
   }
  }
  if(shown&&visible&&state==1)state=2;
  fence(active&&shown&&visible&&acquired&&mouseMode&&!IsIconic(game));
  if(shown&&IsIconic(game)){
   guardedAt=0;usbScore=0;previousGate=-1;padMsg.n=0;
   if(dev||acquired||retryMouse)sampleMouse(0,now);
  }
  MsgWaitForMultipleObjectsEx(0,0,(visible&&active)?8:releaseAt?12:20,0x04ff,4);
 }
done:
 keysUntil=0;
 if(f8)UnhookWindowsHookEx(f8);
 webThread=0;htmlReady=0;
 stopCard();atlasFree();
 for(I attempt=0;savedMap&&attempt<3;attempt++)restoreMap();
 usbTail=0;sonyLive=0;usbScore=0;psStop();fence(0);guard(0);clearMouse();
 want=0;
 if(controller){if(shown)returnFocus();call(controller,4,0);call(controller,24);}
 drop(saver);saveMemory(0);drop(view);drop(controller);
 if(com>=0)CoUninitialize();
 if(loader)FreeLibrary(loader);
 visible=0;if(state>0)state=0;
 busy=0;
 FreeLibraryAndExitThread(self,0);
}
static void begin(I show){
 if(__atomic_exchange_n((I*)&busy,1,__ATOMIC_ACQ_REL)){
  beat=GetTickCount64();
  if(show&&want){usbTail=0;usbScore=0;guardedAt=0;deniedAt=0;state=1;visible=1;wakeWeb();}
  return;
 }
 H h=GetForegroundWindow();U pid=0;
 H self=0;
 if(!h||!GetWindowThreadProcessId(h,&pid)||pid!=GetCurrentProcessId()||
    !GetModuleHandleExW(4,(H)run,&self)){state=-1;busy=0;return;}
 game=h;coord.n=0;initMsg.n=0;prefs.n=0;route.n=0;receipt.n=0;step.n=hunt.n=0;
 guardedAt=0;beat=GetTickCount64();state=show;visible=show;want=1;
 H thread=CreateThread(0,0,run,self,0,0);
 if(thread)CloseHandle(thread);
 else{FreeLibrary(self);fail(2);busy=0;}
}
static vise_handle_t subscription,ticking;
static void event(void *ctx,vise_str_view_t name,vise_str_view_t s){
 (void)name;
 const vise_host_api_v1 *host=ctx;
 if(s.len){
  if(s.data[0]=='t'){
   requestedAt=GetTickCount64();exposedAt=padReadyAt=firstActionAt=guardEnded=0;
   if(host->log){
    if(htmlReady)host->log(host->ctx,VISE_LOG_INFO,SV("[Atlas Web] HTML precharge"));
    else if(busy&&want)host->log(host->ctx,VISE_LOG_INFO,SV("[Atlas Web] HTML en cours de chargement"));
    else host->log(host->ctx,VISE_LOG_INFO,SV("[Atlas Web] Demarrage a froid"));
   }
   begin(1);
  }
  else if(s.len==6&&s.data[0]=='"'&&s.data[1]=='w'){warmRetries=0;begin(0);}
  else if(s.len==6&&s.data[0]=='"'&&s.data[1]=='s')want=0;
  else if(s.len==6&&s.data[0]=='"'&&s.data[1]=='i'){
   beat=GetTickCount64();
   // Only retry transient failures on the existing idle heartbeat.
   if(!busy&&!visible&&retryWarm(state,warmRetries)){
    if(state!=-1)++warmRetries;
    begin(0);
   }
  }
  else if(s.data[0]=='f'){visible=0;state=0;wakeWeb();}
  else if(s.len==6&&s.data[0]=='"'&&(s.data[1]=='l'||s.data[1]=='f')){faultCode=s.data[1]=='l'?4:5;guardedAt=0;deniedAt=GetTickCount64();}
  else if(s.len==6&&s.data[0]=='"'&&s.data[1]=='g'){usbScore=0;guardedAt=GetTickCount64();}
  else if(s.len==6&&s.data[0]=='"'&&s.data[1]=='u'&&s.data[2]=='0'&&s.data[3]=='0'&&s.data[4]>='0'&&s.data[4]<='8'&&s.data[5]=='"'&&visible&&sonyLive){
   usbScore=1+s.data[4]-'0';guardedAt=GetTickCount64();
  }
  else if(s.len==6&&s.data[0]=='"'&&s.data[1]=='h')padHold=GetTickCount64()+165;
  else if(s.len>3&&s.len<120&&s.data[0]=='"'&&s.data[1]=='G'){
   if(visible&&padEnabled){sdlTime=GetTickCount64();send(&padMsg,s);}
  }
  else if(s.len>=3&&s.len<=1400&&s.data[0]=='"'&&s.data[1]=='V'&&!visible&&want)send(&hudMail,s);
  else if(s.len>=5&&s.len<=20&&s.data[0]=='"'&&s.data[1]=='D')send(&receipt,s);
  else if(s.len>=5&&s.len<90&&s.data[0]=='"'&&s.data[1]=='J')send(&step,s);
  else if(s.data[0]=='{')send(&initMsg,s);
  else if(s.data[0]=='[')send(&coord,s);
  return;
 }
 beat=GetTickCount64();
 metric(host,"[Atlas Web] Demande -> affichage ",__atomic_exchange_n((Q*)&exposedAt,0,__ATOMIC_ACQ_REL));
 metric(host,"[Atlas Web] Demande -> manette prete (neutre) ",__atomic_exchange_n((Q*)&padReadyAt,0,__ATOMIC_ACQ_REL));
 metric(host,"[Atlas Web] Demande -> action manette (attente joueur incluse) ",__atomic_exchange_n((Q*)&firstActionAt,0,__ATOMIC_ACQ_REL));
 metric(host,"[Atlas Web] Protection native apres fermeture ",__atomic_exchange_n((Q*)&guardEnded,0,__ATOMIC_ACQ_REL));
 if(closeAt){ // One group per opening, published once Atlas is closed.
  metric(host,"[Atlas Web] Souris perdue ",__atomic_exchange_n((Q*)&lostAt,0,__ATOMIC_ACQ_REL));
  metric(host,"[Atlas Web] Souris reprise ",__atomic_exchange_n((Q*)&regainedAt,0,__ATOMIC_ACQ_REL));
  metric(host,"[Atlas Web] Souris dernier mouvement ",__atomic_exchange_n((Q*)&lastMoveAt,0,__ATOMIC_ACQ_REL));
  metric(host,"[Atlas Web] Souris fermeture ",__atomic_exchange_n((Q*)&closeAt,0,__ATOMIC_ACQ_REL));
 }
 if(!visible&&sonyLive&&usbTail&&beat-usbTail<150){
  host->emit_event(host->ctx,SV("atlas.web.reply"),SV("\"Y\""),VISE_EVENT_EMIT_DEFERRED);
 }else if(sonyLive&&(visible||(tailBeat&&beat-tailBeat<190))){
  host->emit_event(host->ctx,SV("atlas.web.reply"),SV("\"U\""),VISE_EVENT_EMIT_DEFERRED);
 }
 if(!visible&&tailBeat&&beat-tailBeat<190){
  host->emit_event(host->ctx,SV("atlas.web.reply"),SV("\"H\""),VISE_EVENT_EMIT_DEFERRED);
 }
 U bk=bindings.n;
 if(bk){
  vise_str_view_t v={bindings.data,bk};
  if(host->emit_event(host->ctx,SV("atlas.web.reply"),v,VISE_EVENT_EMIT_DEFERRED)==VISE_OK)bindings.n=0;
 }
 U queued=route.n;
 if(queued){
  vise_str_view_t v={route.data,queued};
  if(host->emit_event(host->ctx,SV("atlas.web.reply"),v,VISE_EVENT_EMIT_DEFERRED)==VISE_OK)route.n=0;
 }
 U h=hunt.n;
 if(h){
  vise_str_view_t v={hunt.data,h};
  if(host->emit_event(host->ctx,SV("atlas.web.reply"),v,VISE_EVENT_EMIT_DEFERRED)==VISE_OK)hunt.n=0;
 }
 I lang=__atomic_exchange_n(&langPending,0,__ATOMIC_ACQ_REL);
 if(lang){vise_str_view_t v=lang==2?SV("\"L1\""):SV("\"L0\"");host->emit_event(host->ctx,SV("atlas.web.reply"),v,VISE_EVENT_EMIT_DEFERRED);}
 U n=prefs.n;
 if(n){
  vise_str_view_t v={prefs.data,n};
  if(host->emit_event(host->ctx,SV("atlas.web.reply"),v,VISE_EVENT_EMIT_DEFERRED)==VISE_OK)prefs.n=0;
 }
 I code=state;
 char b[4];U i=0;
 if(code<0){b[i++]='-';code=-code;}
 if(code>=10)b[i++]='1';
 b[i++]=(char)('0'+code%10);
 vise_str_view_t v={b,i};
 host->emit_event(host->ctx,SV("atlas.web.reply"),v,VISE_EVENT_EMIT_DEFERRED);
}
/* VISE 0.9.5 SDK. Atlas uses the event table shared by ABI 1.8-1.10.
   Keep the minimum at ABI 1.8. No access to newer draw or pause fields. */
enum { AtlasMinMinor=8 };
static int atlasHostOK(const vise_host_api_v1 *host){
 return host && host->size>=sizeof(*host) && host->abi_major==VISE_ABI_MAJOR &&
  host->abi_minor>=AtlasMinMinor && host->emit_event && host->subscribe_event && host->unsubscribe_event;
}
VISE_PLUGIN_EXPORT vise_status_t vise_plugin_init(const vise_host_api_v1 *host,vise_plugin_info_v1 *info){
 if(!info||!atlasHostOK(host))return VISE_ERR_ABI_MISMATCH;
 info->size=sizeof(*info); info->abi_major=VISE_ABI_MAJOR;info->abi_minor=AtlasMinMinor;
 info->name=SV("Leonida Web");info->version=SV("1.1.3");info->author=SV("Leonida Atlas");
 if(host->register_tick)host->register_tick(host->ctx,tick,0,&ticking);
 return host->subscribe_event(host->ctx,SV("atlas.web.request"),event,(void*)host,&subscription);
}
VISE_PLUGIN_EXPORT void vise_plugin_shutdown(const vise_host_api_v1 *host){
 visible=0;want=0;wakeWeb();
 if(ticking.id){host->unregister_tick(host->ctx,ticking);ticking.id=0;}
 if(subscription.id){host->unsubscribe_event(host->ctx,subscription);subscription.id=0;}
}
