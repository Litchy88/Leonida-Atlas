#define main legacyCheck
#include "check.c"
#undef main
static I locked,plugged=1;
static U ids[]={123,456};static I num=1,other=0,opens=0,closes=0,refuse=0;
H GetModuleHandleW(const W* name){(void)name;return 0;}
H GetProcAddress(H m,const char *name){(void)m;(void)name;return 0;}
static void lockFake(void){locked++;}
static void unlockFake(void){locked--;}
static U *listFake(I *n){*n=num;return num<0?0:ids;}
static H lookupFake(U i){return i==123&&plugged&&locked?ids:0;}
static I typeFake(H h){return h==ids?6:0;}
static void freeFake(H p){(void)p;}
static I leakedButton=-1,leakedAxis=-1,sets=0;
static _Bool buttonFake(H h,I i){return h==ids&&i==leakedButton;}
static int16_t axisFake(H h,I i){return h==ids&&i==leakedAxis?1500:0;}
static char preset[]="030000004c050000e60c000000000000,DualSense,a:b1,b:b2,type:ps5,crc:abcd,platform:Windows,";
static I muted=0, denyRestore=0, denyZero=0;
static char *getMap(H p){return p==ids?preset:0;}
static I addMap(const char* config){
 if(!locked)return -1;
 if(config==preset){if(denyRestore)return -1;muted=0;return 0;}
 if(!startsWith(config,"030000004c050000e60c000000000000,DualSense,type:ps5,crc:abcd,platform:Windows,"))return -1;
 muted=1;return 0;
}
static H bindingsFake(H p,I*n){*n=muted&&!denyZero?0:15;return p;}
static W vid(H p){return p==ids?0x054c:0;}
static W pid(H p){return p==ids?0x0ce6:0;}
static W idv(U id){return (id==123||other)?0x054c:0x045e;}
static W idp(U id){return (id==123||other)?0x0ce6:1;}
static _Bool targeted(U i,const char *s){if(i!=123||refuse)return 0;sets++;return addMap(s)>=0;}
static _Bool online(H p){return p==ids&&plugged;}
int main(void){
 sdl=(Borrow){lockFake,unlockFake,freeFake,listFake,lookupFake,typeFake,buttonFake,axisFake};
 maps=(Mapping){getMap,addMap,bindingsFake,vid,pid,idv,idp,targeted,online};
 psDevice=(Obj*)ids;psProduct=0x0ce6;
 char b[512];if(blankMap("xinput,Controller,a:b1",b)||blankMap("00000000000000000000000000000000,All,a:b1",b))return 1;
 isolatePad(0,0);if(muted||mapStatus)return 2;
 isolatePad(1,100);if(!muted||mapStatus!=3||locked)return 3;
 plugged=0;isolatePad(1,1100);if(muted||savedMap||locked)return 4;
 plugged=1;isolatePad(1,2200);if(!muted)return 5;
 denyRestore=1;isolatePad(0,2220);if(mapStatus!=5||!savedMap)return 6;
 denyRestore=0;isolatePad(0,2700);if(savedMap||muted)return 7;
 denyZero=1;isolatePad(1,2800);if(muted||savedMap||mapStatus!=4)return 8;
 denyZero=0;
 for(I i=0;i<100;i++){isolatePad(1,5000+i*2000);if(!muted)return 9;isolatePad(0,5100+i*2000);if(muted||locked||savedMap)return 10;}
 if(opens||closes)return 11;
 num=2;isolatePad(1,209000);if(!muted||mapStatus!=3)return 12;
 other=1;isolatePad(1,210000);if(muted||savedMap||mapStatus!=8)return 13;
 other=0;plugged=0;isolatePad(1,211000);if(muted||savedMap||mapStatus!=10||padPermission(3,1)!=6)return 14;
 plugged=1;isolatePad(1,212000);if(!muted||mapStatus!=3||padPermission(3,1)!=3)return 15;
 I before=sets;muted=0;leakedAxis=1;isolatePad(1,212020);if(!muted||mapStatus!=12||sets!=before+1||padPermission(3,1)!=6)return 16;
 leakedAxis=-1;isolatePad(1,212050);if(mapStatus!=12||padPermission(4,1)!=4)return 17;
 isolatePad(0,212060);if(muted||savedMap||padPermission(3,0)!=3)return 18;
 num=0;isolatePad(1,213000);if(muted||mapStatus!=6)return 19;
 num=-1;isolatePad(1,214000);if(muted||mapStatus!=11)return 20;
 num=1;psProduct=0x0df2;isolatePad(1,215000);if(muted||mapStatus!=7)return 21;
 psProduct=0x0ce6;refuse=1;isolatePad(1,216000);if(!muted||mapStatus!=3)return 22;
 psDevice=0;isolatePad(1,216030);if(muted||savedMap||mapStatus!=2)return 23;
 psDevice=(Obj*)ids;refuse=0;isolatePad(1,217000);if(!muted)return 24;
 muted=0;isolatePad(1,217700);if(!muted||mapStatus!=3)return 25;
 isolatePad(0,218000);
 for(int i=0;i<27;i++){
  Q t=220000+i*1000;isolatePad(1,t);if(mapStatus!=3)return 26;
  if(i<21)leakedButton=i;else leakedAxis=i-21;
  isolatePad(1,t+20);if(mapStatus!=12||!savedMap||padPermission(3,1)!=6)return 27;
  leakedButton=leakedAxis=-1;isolatePad(0,t+60);if(muted||locked||savedMap)return 28;
 }
 Q end=0,neutral=0;
 if(!deferRelease(10,1,&end,&neutral)||!deferRelease(1000,1,&end,&neutral)||!deferRelease(1159,0,&end,&neutral)||deferRelease(1160,0,&end,&neutral))return 29;
 if(deferRelease(6010,1,&end,&neutral))return 30;

 psStatus=3;mapStatus=6;psDevice=(Obj*)ids;
 for(int k=0;k<9;k++)if(usbPermission(3,1,k)!=6)return 31;
 if(usbPermission(3,1,9)!=3||usbPermission(3,1,10)!=6)return 32;
 for(int k=0;k<7;k++)if(k!=3&&usbPermission(k,1,9)!=k)return 33;
 psStatus=2;if(usbPermission(3,1,9)!=6)return 34;
 psStatus=3;psDevice=0;if(usbPermission(3,1,9)!=6)return 35;
 psDevice=(Obj*)ids;savedMap=preset;if(usbPermission(3,1,9)!=6)return 36;
 savedMap=0;
 for(int m=0;m<13;m++){
  mapStatus=m;
  if(m!=6&&usbPermission(3,1,9)!=6)return 37;
  if(usbPermission(3,0,9)!=3)return 38;
 }
 return 0;
}
