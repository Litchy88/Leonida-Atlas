#define main legacyCheck
#include "check.c"
#undef main
static SonyData pad={32768,32768,32768,0,0,32768,0xffffffff,{0}};
static I unplugged;
H GetModuleHandleW(const W* name){return 0;}
H GetProcAddress(H m,const char *name){return 0;}
Result DirectInput8Create(void*a,U b,const Guid*c,Obj**d,void*e){return -1;}
static I poll113(Obj*d){return unplugged?-1:0;}
static U release113(Obj*d){return 0;}
static I read113(Obj*d,U n,void*p){*(SonyData*)p=pad;return 0;}
static struct {Device head;H holes[11];I(*poll)(Obj*);} vtbl={.head={.release=release113,.read=read113,.acquire=poll113,.unacquire=poll113},.poll=poll113};
_Static_assert(offsetof(__typeof__(vtbl),poll)==25*sizeof(void*),"poll");
static Obj sony={.device=&vtbl.head};
static U upload[900*330],paints,displays,errors,draws;
static H window=(H)1234;
I MultiByteToWideChar(U c,U flags,const char*b,I n,W*w,I cap){
 if(n>cap)return 0;for(I i=0;i<n;i++)w[i]=(uint8_t)b[i];return n;
}
H CreateWindowExW(U ex,const W*name,const W*title,U flags,I x,I y,I w,I h,H owner,H menu,H app,H p){
 if(owner!=game||ex!=0x080800a0||flags!=0x88000000u)errors++;
 return window;
}
I IsIconic(H h){return 0;}
I IsWindow(H h){return h==window;}
I ShowWindow(H h,I how){if(h!=window||(how!=0&&how!=4))errors++;displays=how;return 1;}
I DestroyWindow(H h){return 1;}
I UpdateLayeredWindow(H h,H a,const Pair*b,const Pair*c,H d,const Pair*e,U k,const Blend*alpha,U flag){
 paints++;
 if(h!=window||alpha->alpha!=242||flag!=2||b->x>=0||c->x!=336||c->y!=123||upload[0]||!upload[5000])errors++;
 return 1;
}
H CreateCompatibleDC(H in){return window;}
H CreateDIBSection(H a,const BitmapInfo*b,U c,void**out,H d,U k){*out=upload;return window;}
I DeleteDC(H a){return 1;}
H SelectObject(H a,H b){return window;}
I DeleteObject(H a){return 1;}
H CreateSolidBrush(U c){return window;}
I FillRect(H a,const Rect*b,H c){return 1;}
U SetTextColor(H a,U c){return c;}
I SetBkMode(H a,I b){return 1;}
H CreateFontW(I a,I b,I c,I d,I e,U f,U g,U h,U i,U j,U k,U l,U m,const W*n){return window;}
I DrawTextW(H a,const W*s,I n,Rect*b,U c){draws++;if(!s[0])errors++;return 1;}
I GdiFlush(void){return 1;}
#include "packet113.h"
int main(void){
 Drain d;psDevice=&sony;capturePad(&d,10);
 pad.ry=65535;
 if(drainPad(&d,30))return 1;
 capturePad(&d,40);
 if(!drainPad(&d,80))return 2;
 pad.ry=0;pad.buttons[2]=128;
 if(drainPad(&d,99))return 3;
 pad.ry=65535;
 if(drainPad(&d,130))return 4;
 pad.ry=0;capturePad(&d,140);pad.ry=65535;pad.buttons[2]=0;
 if(drainPad(&d,170))return 5;
 capturePad(&d,180);unplugged=1;
 if(drainPad(&d,210)||psDevice)return 6;
 unplugged=0;psDevice=&sony;pad.ry=0;pad.x=41000;
 capturePad(&d,240);if(!drainPad(&d,260)||drainPad(&d,600))return 7;
 game=foreground=&space;want=1;
 Tracker t;
 if(!decodeCard(&t,packet,sizeof(packet)-1)||t.x!=56||t.y!=39||t.total!=125||t.size!=80)return 8;
 for(U i=0;i<sizeof(packet)-1;i++)if(decodeCard(&t,packet,i))return 9;
 send(&hudMail,SV(packet));updateCard(100,1);
 if(!hudUp||displays!=4||draws!=11||paints!=1||errors)return 10;
 send(&hudMail,SV(packet));updateCard(300,1);if(paints!=1)return 11;
 updateCard(350,0);if(hudUp||displays)return 12;
 updateCard(500,1);if(!hudUp){if(hudExpiry==0)return 41;if(hudExpiry<500)return 42;if(hudNext>566)return 43;if(!atlasFront())return 44;if(!want)return 45;return 50+paints;}if(paints!=2)return paints+30;
 updateCard(1600,1);if(hudUp||displays)return 14;
 send(&hudMail,SV(packet));updateCard(2000,1);visible=1;updateCard(2100,1);
 if(hudUp||displays||hudExpiry)return 15;
 visible=0;send(&hudMail,SV(packet));updateCard(2200,1);
 send(&hudMail,SV("\"V\""));updateCard(2250,1);
 if(hudUp||displays||hudExpiry)return 16;
 stopCard();if(hudWindow||errors)return 17;
 // Pending packet must survive a close that overlaps the WebView drain.
 shown=1;send(&hudMail,SV(packet));updateCard(4000,1);if(hudUp||!hudExpiry)return 18;
 shown=0;updateCard(4001,1);if(!hudUp)return 19;
 char photo[1500];U j=0;while(j<sizeof(packet)-2){photo[j]=packet[j];j++;}
 photo[j++]=':';photo[j++]='3';photo[j++]='"';
 if(!decodeCard(&t,photo,j)||t.photo!=3)return 20;
 photo[j-2]='x';if(decodeCard(&t,photo,j))return 21;
 stopCard();
 if(offsetMs(1000,970)!=31||offsetMs(1,2)||offsetMs(1,0))return 22;
 visible=shown=1;requestedAt=400;message(L"N");message(L"A");if(!padInUse||firstActionAt!=101||padReadyAt!=101)return 23;
 
 return 0;
}
I atlasFonts(void){return 1;}
I atlasImage(H dc,U id,I x,I y,I w,I h){return id==3;}
