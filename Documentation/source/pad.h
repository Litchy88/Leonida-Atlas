/* VISE 0.8.0 and 0.9.1. No global hooks, OS input synthesis or DLL loading. */
typedef struct {U seq;uint16_t buttons;uint8_t lt,rt;int16_t lx,ly,rx,ry;} RawPad;
_Static_assert(sizeof(RawPad)==16,"XInput layout");
static U (*rawRead)(U,RawPad*);
static _Atomic Q sdlTime,tailBeat;
static Mail padMsg;
#include "sdl.h"
#include "sony.h"
static I rawSent,sourceKind;
static Q sdlBeat;
static I prior[8];
static Q rawDue,rawHeartbeat;
static U slot;
static RawPad previousPad;
static void resetPad(void){
 psRetry=0;sourceKind=0;borrowed=0;scanAfter=sdlBeat=0;rawSent=0;rawDue=rawHeartbeat=0;slot=0;padMsg.n=0;sdlTime=padHold=tailBeat=0;
}
static uint8_t heldKey[255];
static void snapshotKeys(void){
 for(I i=1;i<=254;i++)heldKey[i]=(i<195||i>218)&&GetAsyncKeyState(i)<0;
}
static I keysHeld(void){
 I held=0;
 for(I i=1;i<=254;i++)if(heldKey[i]){
  heldKey[i]=GetAsyncKeyState(i)<0;held|=heldKey[i];
 }
 return held;
}
static I readPhysical(RawPad *p,Q now){
 if(!rawRead||now<rawDue)return 0;
 for(U i=0;i<4;i++){
  U k=(slot+i)%4;
  if(!rawRead(k,p)){slot=k;return 1;}
 }
 rawDue=now+200;return 0;
}
// A drain can only lose bits. A different button, a reversed stick or
// a trigger pressed again after neutral belongs to the game.
static U heldBits(const I *a){
 U m=(U)a[1]&65535;
 for(I i=2;i<6;i++)if(a[i]>150||a[i]< -150)m|=1u<<(16+(i-2)*2+(a[i]<0));
 return m|((U)(a[6]>90)<<24)|((U)(a[7]>90)<<25);
}
static U rawBits(const RawPad *p){
 I a[]={1,p->buttons,p->lx*1000/32768,p->ly*1000/32768,p->rx*1000/32768,p->ry*1000/32768,p->lt*1000/255,p->rt*1000/255};
 return heldBits(a);
}
typedef struct {U usb,xi,sid,sdl,port;Q start;} Drain;
static void capturePad(Drain *d,Q now){
 I a[8];RawPad p;
 *d=(Drain){.start=now};
 if(psDevice&&psRead(now,a)){d->usb=heldBits(a);return;}
 if(borrowed&&sampleBorrowed(now,a)){d->sid=borrowed;d->sdl=heldBits(a);return;}
 if(readPhysical(&p,now)){d->port=slot;d->xi=rawBits(&p);}
}
static U remaining(U old,U live,Q elapsed){
 // Drift must never keep the vehicle locked.
 return old&live&(elapsed<350?~0u:0xff00ffffu);
}
static I drainPad(Drain *d,Q now){
 I a[8];RawPad p;
 if(d->usb)d->usb=remaining(d->usb,psDevice&&psRead(now,a)?heldBits(a):0,now-d->start);
 if(d->sdl)d->sdl=remaining(d->sdl,borrowed==d->sid&&sampleBorrowed(now,a)&&borrowed==d->sid?heldBits(a):0,now-d->start);
 if(d->xi)d->xi=remaining(d->xi,rawRead&&!rawRead(d->port,&p)?rawBits(&p):0,now-d->start);
 return !!(d->usb|d->sdl|d->xi);
}
static U padBits(U b){
 return ((b>>12)&15)|((b&15)<<4)|((b&128)<<1)|((b&768)<<1)|((b&64)<<5)|((b&48)<<8);
}
static void postAxes(I *a){
 W buf[96],*w=buf;*w++='"';*w++='G';
 for(I i=0;i<8;i++){if(i)*w++=',';w=decimal(w,a[i]);}
 *w++='"';*w=0;call(view,32,buf);
}
static void pumpPad(Q now,I strict){
 if(!padEnabled){padMsg.n=0;rawSent=sourceKind=0;return;}
 I direct[8];
 if(psRead(now,direct)){
  padMsg.n=0;
  I changed=sourceKind!=4;
  for(I i=0;i<8;i++){if(direct[i]!=prior[i])changed=1;prior[i]=direct[i];}
  if(changed||now>=sdlBeat){postAxes(direct);sdlBeat=now+65;}
  sourceKind=4;rawSent=1;return;
 }
 if(sourceKind==4){call(view,32,L"\"G0\"");sourceKind=rawSent=0;}
 if(strict){padMsg.n=0;return;}
 if(padMsg.n){flush(&padMsg);sourceKind=1;rawSent=0;return;}
 Q last=sdlTime;
 if(last&&now<=last+240)return;
 I s[8];
 if(sampleBorrowed(now,s)){
  I changed=sourceKind!=2;
  for(I i=0;i<8;i++){if(s[i]!=prior[i])changed=1;prior[i]=s[i];}
  if(changed||now>=sdlBeat){postAxes(s);sdlBeat=now+70;}
  sourceKind=2;rawSent=1;return;
 }
 RawPad p;
 if(!readPhysical(&p,now)){
  if(rawSent||sourceKind){call(view,32,L"\"G0\"");rawSent=sourceKind=0;}
  return;
 }
 if(sourceKind==3&&rawSent&&p.seq==previousPad.seq&&now<rawHeartbeat)return;
 sourceKind=3;previousPad=p;rawSent=1;rawHeartbeat=now+65;
 I a[]={1,(I)padBits(p.buttons),p.lx*1000/32768,p.ly*1000/32768,p.rx*1000/32768,p.ry*1000/32768,p.lt*1000/255,p.rt*1000/255};
 postAxes(a);
}
