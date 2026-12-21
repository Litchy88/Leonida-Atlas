#define main legacyCheck
#include "check.c"
#undef main
static I locked,plugged=1;
static U ids[]={123};
H GetModuleHandleW(const W* name){(void)name;return 0;}
H GetProcAddress(H m,const char *name){(void)m;(void)name;return 0;}
static void lockFake(void){locked++;}
static void unlockFake(void){locked--;}
static U *listFake(I *n){*n=1;return ids;}
static H lookupFake(U i){return i==123&&plugged&&locked?ids:0;}
static I typeFake(H h){return h==ids?6:0;}
static void freeFake(H p){(void)p;}
static _Bool buttonFake(H h,I i){return h==ids&&(i==0||i==8||i==11);}
static int16_t axisFake(H h,I i){(void)h;return i==1?-16384:i==5?32767:0;}
int main(void){
 sdl=(Borrow){lockFake,unlockFake,freeFake,listFake,lookupFake,typeFake,buttonFake,axisFake};
 I out[8];
 if(!sampleBorrowed(1000,out)||locked||out[0]!=2||out[1]!=273||out[3]!=500||out[7]!=999)return 1;
 if(!sdlHeld(1050))return 2;
 plugged=0;if(sampleBorrowed(1100,out)||locked||borrowed)return 3;
 plugged=1;if(sampleBorrowed(1200,out)||!sampleBorrowed(1600,out)||locked)return 4;
 return legacyCheck();
}
