/* Only read already opened SDL3 gamepads. No opening, closing, reconfiguration,
   event pumping or acquisition of controller ownership. */
typedef struct {
 void (*lock)(void),(*unlock)(void),(*dispose)(void*);
 U *(*list)(I*);
 H (*lookup)(U);
 I (*type)(H);
 _Bool (*button)(H,I);
 int16_t (*axis)(H,I);
} Borrow;
static Borrow sdl;
static U borrowed;
static Q scanAfter;
static I borrowReady(void){
 if(sdl.lock)return 1;
 H m=GetModuleHandleW(L"SDL3.dll");
 if(!m)return 0;
 Borrow b;
#define RESOLVE(member,name) b.member=(void*)GetProcAddress(m,name);if(!b.member)return 0
 RESOLVE(lock,"SDL_LockJoysticks");
 RESOLVE(unlock,"SDL_UnlockJoysticks");
 RESOLVE(dispose,"SDL_free");
 RESOLVE(list,"SDL_GetGamepads");
 RESOLVE(lookup,"SDL_GetGamepadFromID");
 RESOLVE(type,"SDL_GetGamepadType");
 RESOLVE(button,"SDL_GetGamepadButton");
 RESOLVE(axis,"SDL_GetGamepadAxis");
#undef RESOLVE
 sdl=b;return 1;
}
static I sampleBorrowed(Q now,I *a){
 if(!borrowed&&now<scanAfter)return 0;
 if(!borrowReady()){scanAfter=now+1200;return 0;}
 sdl.lock();
 H h=borrowed?sdl.lookup(borrowed):0;
 if(!h){
  borrowed=0;scanAfter=now+450;
  I count=0;U *ids=sdl.list(&count);
  if(ids){
   for(I i=0;i<count;i++){
    H g=sdl.lookup(ids[i]);if(!g)continue;
    I t=sdl.type(g);
    if(t>=4&&t<=6){h=g;borrowed=ids[i];break;}
   }
   sdl.dispose(ids);
  }
 }
 if(!h){sdl.unlock();return 0;}
 const I map[15]={0,1,2,3,11,12,13,14,8,9,10,7,6,4,20};
 a[0]=2;a[1]=0;
 for(I i=0;i<15;i++)if(sdl.button(h,map[i]))a[1]|=1<<i;
 for(I i=0;i<6;i++)a[i+2]=sdl.axis(h,i)*((i==1||i==3)?-1000:1000)/32768;
 sdl.unlock();return 1;
}
static I sdlMoving(const I *a){
 if(a[1]||a[6]>90||a[7]>90)return 1;
 for(I i=2;i<6;i++)if(a[i]<-150||a[i]>150)return 1;
 return 0;
}
static inline I __attribute__((unused)) sdlHeld(Q now){
 I a[8];return borrowed&&sampleBorrowed(now,a)&&sdlMoving(a);
}
