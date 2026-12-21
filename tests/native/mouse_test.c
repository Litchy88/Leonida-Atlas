#include "../../Documentation/source/web.c"
#undef drop
static int nstop=0,nrelease=0,enabled=0,valid=0,expectDelta=1,errors=0;
static uint32_t drop(Obj* o){nrelease++;return 0;}
static Result acquire(Obj*d){enabled=1;return 0;}
static Result unacquire(Obj*d){enabled=0;nstop++;return 0;}
static Result get(Obj*d,uint32_t n,void *b){
 if(!enabled)return -1;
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
int main(){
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
 sampleMouse(1,1750);if(samples!=before||restarts!=1)return 11;
 left=1;sampleMouse(1,2700);if(restarts!=1)return 12;
 left=0;sampleMouse(1,2710);expectDelta=1;sampleMouse(1,2720);
 message(L"M");if(!receivedMotion||!is(L"{\"motion\":[-150,80,120,0]}"))return 13;
 clearMouse();errors=100;sampleMouse(1,3000);sampleMouse(1,4900);
 if(mouseMode||!autoFallback||!is(L"{\"pointer\":-2}"))return 14;
 focusCount=0;clearMouse();mouseMode=1;autoFallback=errors=0;firstOpen=1;expectDelta=0;
 waitForFrame(5000);primeFirst();if(!primed||enabled||dev)return 15;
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
 return 0;
}
Q GetTickCount64(void){return 8000;}
