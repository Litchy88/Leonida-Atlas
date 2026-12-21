/* Private, nonexclusive foreground reader. Never changes device mappings. */
typedef struct {U size;Guid instance,product;} SonyId;
typedef struct {I x,y,z,rx,ry,rz;U pov;uint8_t buttons[12];} SonyData;
_Static_assert(sizeof(SonyData)==40,"pad data");
static Obj *psDriver,*psDevice;
static Q psRetry;
static I psStatus;
static W psProduct;
static void psStop(void){
 if(psDevice){psDevice->device->unacquire(psDevice);psDevice->device->release(psDevice);psDevice=0;}
 if(psDriver){psDriver->driver->release(psDriver);psDriver=0;}
 psStatus=0;
}
static I psEnum(const SonyId *id,H ctx){
 if(id->size<sizeof(SonyId)||(id->product.a!=0x0ce6054cu&&id->product.a!=0x0df2054cu))return 1;
 psStatus=2;
 psProduct=(W)(id->product.a>>16);
 Obj *d=ctx;
 if(d->driver->create(d,&id->instance,&psDevice,0)<0){psDevice=0;return 1;}
 return 0;
}
static I psInit(void){
 if(DirectInput8Create(GetModuleHandleW(0),0x800,&iid,&psDriver,0)<0||!psDriver)return 0;
 typedef Result (*EnumFn)(Obj*,U,I(*)(const SonyId*,H),H,U);
 EnumFn list=(EnumFn)((void**)psDriver->driver)[4];
 psStatus=1;
 if(list(psDriver,4,psEnum,psDriver,1)<0||!psDevice)return 0;
 static const Guid fields[]={AXIS(0),AXIS(1),AXIS(2),AXIS(20),AXIS(21),AXIS(3),AXIS(18)};
 ObjectFmt f[19];
 for(U i=0;i<7;i++)f[i]=(ObjectFmt){fields+i,4*i,i==6?0xffff10u:0xffff03u,0};
 for(U i=0;i<12;i++)f[7+i]=(ObjectFmt){0,28+i,(i<<8)|12,0};
 Format fmt={sizeof(Format),sizeof(ObjectFmt),1,sizeof(SonyData),19,f};
 return psDevice->device->format(psDevice,&fmt)>=0&&psDevice->device->cooperate(psDevice,game,6)>=0&&psDevice->device->acquire(psDevice)>=0;
}
static I psNorm(I x){return x<0?0:x>65535?65535:x;}
static I psAxis(I x){return (psNorm(x)-32768)*1000/32768;}
static void psDecode(const SonyData *p,I *a){
 static const U map[]={4,1,2,8,512,1024,0,0,8192,4096,2048,256};
 static const I hat[]={16,144,128,160,32,96,64,80};
 a[0]=2;a[1]=p->pov<36000?hat[((p->pov+2250)/4500)%8]:0;
 for(U i=0;i<12;i++)if(p->buttons[i]&128)a[1]|=map[i];
 a[2]=psAxis(p->x);a[3]=-psAxis(p->y);a[4]=psAxis(p->z);a[5]=-psAxis(p->rz);
 a[6]=psNorm(p->rx)*1000/65535;a[7]=psNorm(p->ry)*1000/65535;
}
static I psRead(Q now,I *a){
 if(!psDevice&&now<psRetry)return 0;
 if(!psDevice&&!psInit())goto lost;
 typedef Result (*PollFn)(Obj*);
 PollFn poll=(PollFn)((void**)psDevice->device)[25];
 SonyData p;
 if(poll(psDevice)<0){if(psDevice->device->acquire(psDevice)<0||poll(psDevice)<0)goto lost;}
 if(psDevice->device->read(psDevice,sizeof(p),&p)<0)goto lost;
 psStatus=3;psDecode(&p,a);return 1;
lost:{
 I reason=psStatus==1?1:2;psStop();psStatus=reason;psRetry=now+2000;return 0;
}}
static I psHeld(Q now){I a[8];return psDevice&&psRead(now,a)&&sdlMoving(a);}
