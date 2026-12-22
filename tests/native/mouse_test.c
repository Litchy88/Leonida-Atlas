#include <string.h>
#include "../../Documentation/source/web.c"
#undef drop
static int nstop=0,nrelease=0,enabled=0,valid=0,expectDelta=1,errors=0;
static uint32_t drop(Obj* o){nrelease++;return 0;}
static void *rawTarget;static U rawFlags;static int diWindow,takes; // diWindow set: DirectInput really moves the registration
static Result acquire(Obj*d){enabled=1;if(diWindow){rawTarget=&diWindow;rawFlags=0;takes++;}return 0;}
static Result unacquire(Obj*d){enabled=0;nstop++;if(diWindow)rawTarget=0;return 0;}
static int reads;
static Result get(Obj*d,uint32_t n,void *b){
 reads++;if(!enabled)return -1;
 if(n!=12)return -2;
 int32_t *p=b;p[0]=-150*expectDelta;p[1]=80*expectDelta;p[2]=120*expectDelta;return 0;
}
static Result format(Obj*d,const Format*f){
 if(f->count!=3||f->dataSize!=12||f->objects[1].offset!=4||f->flags!=2)return -1;
 valid++;return 0;
}
static Result coop(Obj*d,void*w,uint32_t flags){return flags==6?0:-1;}
static Device vt={.release=drop,.acquire=acquire,.unacquire=unacquire,.read=get,.format=format,.cooperate=coop};
static Obj deviceObj={.device=&vt};
static Result create(Obj*o,const Guid*g,Obj**d,void*n){*d=&deviceObj;return 0;}
static Driver dt={.release=drop,.create=create};static Obj driverObj={.driver=&dt};
void *GetModuleHandleW(const uint16_t *unused){return &dt;}
Result DirectInput8Create(void*p,uint32_t v,const Guid*g,Obj**o,void*n){if(errors>0){errors--;return -1;}*o=&driverObj;return 0;}
static I f10,left,samples;
static W reply[128];
int16_t GetAsyncKeyState(I n){return ((n==17||n==77)?f10:n==1?left:0)?-32768:0;}
static I post(Com*c,const W*s){
 int i=0;
 while(s[i]&&i<127){reply[i]=s[i];i++;}
 reply[i]=0;samples++;return 0;
}
static int is(const W*s){int i=0;while(s[i]&&s[i]==reply[i])i++;return s[i]==reply[i];}
static Method m[33];static Com browser={m};
static I hideCount,showCount,focusCount;
static I displayTest(Com *c,I state){if(state)showCount++;else hideCount++;return 0;}
static I focusTest(Com *c,I state){focusCount++;return 0;}
static I rawFail,gone;
static const W *className;
U GetRegisteredRawInputDevices(RawDevice*d,U*n,U size){
 if(rawFail||size!=16||*n<2)return ~0u;
 d[0]=(RawDevice){1,6,0,0};d[1]=(RawDevice){1,2,rawFlags,rawTarget};return rawTarget?2:1;
}
I GetClassNameW(H h,W*w,I cap){
 if(h!=rawTarget)return 0;
 const W *name=h==&diWindow?L"DIEmWin":className;
 I i=0;while(name[i]&&i<cap-1){w[i]=name[i];i++;}w[i]=0;return i;
}
static int ownerTest(void){
 rawTarget=&rawFail;className=L"DIEmWin";requestedAt=1000;lostAt=regainedAt=lastMove=0;ownerSeen=0;ownerNext=0;
 className=L"sgaWindowClass";watchOwner(1100);if(lostAt)return 30; // never ours yet
 className=L"DIEmWin";watchOwner(1200);if(lostAt||regainedAt||!ownerSeen)return 31;
 rawFail=1;watchOwner(1300);if(lostAt)return 32; // a failed query proves nothing
 rawFail=0;className=L"DIEmWindow";watchOwner(1400);if(lostAt!=401)return 33;
 watchOwner(1500);if(lostAt!=401)return 34;
 className=L"DIEmWin";watchOwner(1600);if(regainedAt!=601)return 35;
 rawTarget=0;watchOwner(1700);if(lostAt!=401)return 36; // first loss is kept
 return 0;
}
I RegisterRawInputDevices(const RawDevice*d,U n,U size){
 if(n!=1||size!=16||d->page!=1||d->usage!=2)return 0;
 rawTarget=d->target;rawFlags=d->flags;return 1;
}
static int vodka,gameWin;
I IsWindow(H h){return h&&!(gone&&h==&vodka);}
// VODKA takes the mouse back while the map is open, then gets it at closing.
static int handoverTest(void){
 className=L"VodkaRaw";diWindow=1;requestedAt=19000;expectDelta=1;left=f10=errors=0;
 for(gone=0;gone<2;gone++){
  clearMouse();lostAt=regainedAt=0;ownerSeen=0;ownerNext=retakeAt=0;rawTarget=&vodka;rawFlags=0x100;takes=0;
  sampleMouse(1,20000);watchOwner(20000);if(rawTarget!=&diWindow)return 41;
  rawTarget=&gameWin;rawFlags=0;
  int n=samples;watchOwner(20060);sampleMouse(1,20068);
  if(rawTarget!=&diWindow||takes!=2)return 42; // taken back at once
  if(samples!=n+1||!acquired)return 43; // and the map never noticed
  watchOwner(20120);if(!ownerSeen||enabled!=1)return 44;
  // Someone who insists is not fought at every tick.
  takes=0;for(Q t=20200;t<21200;t+=8){rawTarget=&gameWin;watchOwner(t);sampleMouse(1,t);}
  if(takes<2||takes>5)return 45;
  // First owner, or the one that replaced it once its window is destroyed.
  sampleMouse(0,21300);
  if(rawTarget!=(gone?(H)&gameWin:(H)&vodka)||rawFlags!=(gone?0:0x100))return gone?47:46;
 }
 // Fast closing: the game window grabs the mouse after the return. Its first owner gets it back.
 gone=0;game=&gameWin;rawTarget=&vodka;rawFlags=0x100;sampleMouse(1,23000);clearMouse();owedUntil=24500;
 rawTarget=&gameWin;rawFlags=0;keepOwner(23020);if(rawTarget!=&vodka||rawFlags!=0x100)return 49;
 rawTarget=&rawFail;keepOwner(23040);if(rawTarget!=&rawFail)return 50; // someone else is left alone
 rawTarget=&gameWin;keepOwner(24500);if(rawTarget!=&gameWin)return 51; // bounded in time
 gone=1;keepOwner(23060);if(rawTarget!=&gameWin)return 52; // first owner destroyed
 game=&browser;owedUntil=0;
 // A mouse registered by someone else meanwhile is left alone.
 gone=0;rawTarget=&vodka;sampleMouse(1,22000);rawTarget=&gameWin;enabled=0;diWindow=0;clearMouse();
 if(rawTarget!=&gameWin)return 48;
 rawTarget=0;return 0;
}
// Published text, exactly as it reaches vise.log.
static char logged[400];
static void VISE_CALL logTest(void *c,vise_log_level_t l,vise_str_view_t s){(void)c;(void)l;strncat(logged,s.data,s.len);strcat(logged,"|");}
static vise_status_t VISE_CALL emitTest(void *c,vise_str_view_t n,vise_str_view_t v,uint32_t f){(void)c;(void)n;(void)v;(void)f;return VISE_OK;}
static int publishTest(void){
 vise_host_api_v1 h={0};h.log=logTest;h.emit_event=emitTest;
 vise_str_view_t none={0};
 lostAt=401;regainedAt=601;lastMoveAt=391;
 event(&h,none,none);if(logged[0])return 38; // Nothing while Atlas is open.
 closeAt=9001;event(&h,none,none);
 if(strcmp(logged,"[Atlas Web] Souris perdue 400 ms|[Atlas Web] Souris reprise 600 ms|[Atlas Web] Souris dernier mouvement 390 ms|[Atlas Web] Souris fermeture 9000 ms|"))return 39;
 logged[0]=0;event(&h,none,none);if(logged[0]||closeAt)return 40;
 return 0;
}
int main(){
 {int bad=publishTest();if(bad)return bad;}
 {int bad=ownerTest();if(bad)return bad;}
 m[4]=(Method)displayTest;m[12]=(Method)focusTest;controller=&browser;visible=shown=1;
 m[32]=(Method)post;view=&browser;game=&browser;
 sampleMouse(1,100);if(!enabled||!valid||!is(L"{\"motion\":[-150,80,120,0]}"))return 1;
 left=1;sampleMouse(1,110);if(!is(L"{\"motion\":[-150,80,120,1]}"))return 2;
 sampleMouse(0,120);if(enabled||!nstop||nrelease!=2||!is(L"{\"pointer\":-1}"))return 3;
 int n=samples;sampleMouse(0,135);if(samples!=n)return 4;
 sampleMouse(1,140);if(!enabled||!is(L"{\"motion\":[-150,80,120,1]}"))return 5;
 f10=1;sampleMouse(1,150);if(enabled||mouseMode||!is(L"{\"pointer\":0}"))return 6;
 f10=0;sampleMouse(1,160);f10=1;sampleMouse(1,170);if(!enabled||!mouseMode)return 7;
 clearMouse();if(dev||di||enabled)return 8;
 left=f10=0;errors=3;expectDelta=0;
 for(int i=0;i<4;i++)sampleMouse(1,1000+i*100);
 if(!acquired||!mouseMode||!enabled)return 9;
 int before=samples;
 sampleMouse(1,1500);if(samples!=before+2)return 10;
 message(L"P");before=samples;
 reads=0;sampleMouse(1,1750);if(reads!=1)return 24;if(samples!=before||restarts!=1)return 11;
 left=1;sampleMouse(1,2700);if(restarts!=1)return 12;
 left=0;sampleMouse(1,2710);expectDelta=1;sampleMouse(1,2720);
 message(L"M");if(!receivedMotion||!is(L"{\"motion\":[-150,80,120,0]}"))return 13;
 if(lastMove!=2720)return 37;
 clearMouse();errors=100;sampleMouse(1,3000);sampleMouse(1,4900);
 if(mouseMode||!autoFallback||!is(L"{\"pointer\":-2}"))return 14;
 focusCount=0;clearMouse();mouseMode=1;autoFallback=errors=0;firstOpen=1;expectDelta=0;
 waitForFrame(5000);if(enabled||dev)return 15;
 drivePointer(1,5010);if(acquired)return 16;
 message(L"R");drivePointer(1,5050);if(!acquired||!enabled)return 17;
 message(L"P");drivePointer(1,5500);left=1;drivePointer(1,6200);
 if(hideCount)return 18;
 left=0;drivePointer(1,6300);drivePointer(1,6310);
 if(hideCount!=0||showCount!=0||focusCount!=1||!visible||acquired)return 19;
 expectDelta=1;drivePointer(1,6390);message(L"M");
 if(!acquired||!receivedMotion||!enabled)return 20;
 drivePointer(1,8500);if(hideCount!=0)return 21;
 clearMouse();firstOpen=1;waitForFrame(9000);drivePointer(1,9301);message(L"M");drivePointer(1,11000);
 if(firstOpen||hideCount!=0||!receivedMotion)return 22;
 drivePointer(0,12000);if(acquired||dev)return 23;
 {int bad=handoverTest();if(bad)return bad;}
 return 0;
}
Q GetTickCount64(void){return 8000;}
