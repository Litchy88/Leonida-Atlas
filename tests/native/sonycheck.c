#define main legacyCheck
#include "check.c"
#undef main
int main(void){
 SonyData p={32768,32768,32768,0,0,32768,0xffffffff,{0}};
 I a[8];psDecode(&p,a);
 if(sdlMoving(a)||a[0]!=2)return 1;
 U expected[]={4,1,2,8,512,1024,0,0,8192,4096,2048,256};
 for(U i=0;i<12;i++){p.buttons[i]=128;psDecode(&p,a);if((U)a[1]!=expected[i])return 2;p.buttons[i]=0;}
 U directions[]={16,144,128,160,32,96,64,80};
 for(U i=0;i<8;i++){p.pov=i*4500;psDecode(&p,a);if((U)a[1]!=directions[i])return 3;}
 p.rx=65535;p.ry=65535;p.x=0;p.y=65535;p.z=65535;p.rz=0;psDecode(&p,a);
 if(a[6]!=1000||a[7]!=1000||a[2]!=-1000||a[3]!=-999||a[4]!=999||a[5]!=1000)return 4;
 return 0;
}
