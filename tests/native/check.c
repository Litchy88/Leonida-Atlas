#include "../../Documentation/source/web.c"
static Method fv[14],av[8],ov[28];
static Com fact={fv},adapter={av},screen={ov};
static U space;
static I release(Com *p){(void)p;return 0;}
static I getAd(Com*p,U i,Com**v){if(p!=&fact||i)return -1;*v=&adapter;return 0;}
static I getOut(Com*p,U i,Com**v){if(p!=&adapter||i)return -1;*v=&screen;return 0;}
static I six(Com*p,const Guid*id,Com**v){if(p!=&screen||id->a!=0x068346e8)return -1;*v=&screen;return 0;}
static I desc(Com*p,Desc*d){d->monitor=p;d->space=space;return 0;}
I CreateDXGIFactory1(const Guid*g,Com**v){*v=&fact;return g->a==0x770aae78?0:-1;}
static U controls;
static U readMask(void){return controls;}
static void setMask(uint16_t m){controls=m;}
static Rect testClip;
static H foreground;
Q GetTickCount64(void){return 500;}
I IsChild(H parent,H candidate){(void)parent;(void)candidate;return 0;}
H GetForegroundWindow(void){return foreground;}
I GetWindowRect(H window,Rect*r){(void)window;*r=(Rect){-1920,0,0,1080};return 1;}
I GetClientRect(H window,Rect*r){(void)window;*r=(Rect){0,0,1920,1080};return 1;}
I ClientToScreen(H window,void*p){(void)window;((I*)p)[0]-=1920;return 1;}
I GetClipCursor(Rect*r){*r=testClip;return 1;}
I ClipCursor(const Rect*r){testClip=r?*r:(Rect){-1920,0,1920,1080};return 1;}
int main(void){
 for(int i=0;i<5;i++){if(retryWarm(-1,i)!=(i<3)||retryWarm(-4,i)!=(i<3)||retryWarm(-9,i)!=(i<3)||retryWarm(-3,i)||retryWarm(0,i)||retryWarm(2,i))return 98;}
 if(padBits(0x1000)!=1||padBits(0x2000)!=2||padBits(0x4000)!=4||padBits(0x8000)!=8||padBits(0x80)!=256||padBits(0xf)!=240||padBits(768)!=1536)return 81;
 message(L"G0");if(padEnabled)return 82;message(L"G1");if(!padEnabled)return 83;
 message(L"K117118000122123018");if(modeKey!=122||exitKey!=123||bindings.n!=21||bindings.data[20]!=34)return 70;
 game=foreground=&space;ClipCursor(0);fence(1);if(testClip.r!=0||testClip.x!=-1920)return 32;
 fence(0);if(testClip.r!=1920)return 33;
 fence(1);foreground=0;fence(0);if(testClip.r!=1920)return 34;
 foreground=game;fence(1);testClip.r=-200;fence(0);if(testClip.r!=-200)return 35;

 maskSet=setMask;maskRead=readMask;
 guard(1);if(controls!=65535)return 20;
 guard(0);if(controls!=0)return 21;
 controls=0x700f;guard(1);if(controls!=65535)return 28;guard(0);if(controls!=0x700f)return 22;
 fv[12]=(Method)getAd;av[7]=(Method)getOut;ov[0]=(Method)six;ov[27]=(Method)desc;
 fv[2]=av[2]=ov[2]=(Method)release;
 space=12;if(display_mode(&screen)!=1)return 1;
 space=0;if(display_mode(&screen)!=0)return 2;
 space=1;if(display_mode(&screen)!=-1)return 3;
 space=12;if(display_mode(&fact)!=-1)return 4;
 want=1;message(L"y");if(phase!=4)return 5;
 message(L"r10011oops");if(prefs.n)return 6;
 message(L"r100110000");if(prefs.n!=12||prefs.data[11]!='"')return 7;
 shown=visible=1;message(L"W1:-4040:8000:0");if(route.n!=17)return 10;route.n=0;message(L"W7:2:9:bad");if(route.n)return 11;
 message(L"W1:1:20:3");message(L"W2:2:30:3");message(L"W3:3:40:3");
 if(route.data[2]!='1')return 23;
 route.n=0;retryLast(&route,&finalRoute);
 if(!route.n||route.data[2]!='3')return 24;
 route.n=0;message(L"T3:123:44:1:4:2:6:7:0:80:8:12:90:Cible");
 if(!hunt.n)return 25;
 visible=1;message(L"q");if(visible||!want)return 8;
 message(L"W4:2:20:3");if(route.n)return 26;
 allowStep=1;message(L"W5:2:20:3");if(!route.n||allowStep)return 27;
 send(&coord,SV("[0,1,2,3]"));if(coord.n!=9)return 9;
 return 0;
}
