/* Explicit opt-in only. Temporary mapping in the loaded SDL3 runtime.
   No settings files, OS device changes, raw input hooks or virtual devices. */
typedef struct {
 char *(*get)(H);
 I (*add)(const char*);
 H (*bindings)(H,I*);
 W (*vendor)(H),(*product)(H);
 W (*idVendor)(U),(*idProduct)(U);
 _Bool (*set)(U,const char*);
 _Bool (*connected)(H);
} Mapping;
static Q mapSample;
static I byInstance;
static Mapping maps;
static char *savedMap;
static Q mapNext;
static I mapStatus,originalCount;
static U mapId;
static I mapReady(void){
 if(maps.get)return 1;
 if(!borrowReady())return 0;
 H m=GetModuleHandleW(L"SDL3.dll");if(!m)return 0;
 Mapping t;
#define MAPFUN(f,name) t.f=(void*)GetProcAddress(m,name);if(!t.f)return 0
 MAPFUN(get,"SDL_GetGamepadMapping");
 MAPFUN(add,"SDL_AddGamepadMapping");
 MAPFUN(bindings,"SDL_GetGamepadBindings");
 MAPFUN(vendor,"SDL_GetGamepadVendor");
 MAPFUN(product,"SDL_GetGamepadProduct");
 MAPFUN(idVendor,"SDL_GetGamepadVendorForID");
 MAPFUN(idProduct,"SDL_GetGamepadProductForID");
 MAPFUN(connected,"SDL_GamepadConnected");
 t.set=(void*)GetProcAddress(m,"SDL_SetGamepadMapping");
#undef MAPFUN
 maps=t;return 1;
}
static I bindingCount(H pad){
 I n=-1;H a=maps.bindings(pad,&n);
 if(!a)return -1;
 sdl.dispose(a);return n;
}
static I startsWith(const char *s,const char *prefix){
 while(*prefix)if(*s++!=*prefix++)return 0;
 return 1;
}
/* Only a specific device GUID, never "xinput" or a wildcard. Preserve
   platform, type and CRC selectors, leave out every physical binding. */
static I blankMap(const char *p,char *out){
 U i=0,nonzero=0;
 for(;i<32;i++){
  char c=p[i];
  if(!((c>='a'&&c<='f')||(c>='A'&&c<='F')||(c>='0'&&c<='9')))return 0;
  if(c!='0')nonzero=1;
  out[i]=c;
 }
 if(!nonzero||p[i]!=',')return 0;
 out[i++]=',';
 while(p[i]&&p[i]!=','){if(i>180)return 0;out[i]=p[i];i++;}
 if(p[i]!=',')return 0;
 out[i++]=',';p+=i;
 while(*p){
  I keep=startsWith(p,"crc:")||startsWith(p,"type:")||startsWith(p,"platform:");
  while(*p&&*p!=','){if(keep){if(i>490)return 0;out[i++]=*p;}p++;}
  if(keep){if(i>490)return 0;out[i++]=',';}
  if(*p)p++;
 }
 out[i]=0;return 1;
}
/* Never create a local pad. A handle opened here would give a false
   positive on a runtime that isn't reading the controller through SDL. */
static I quietSDL(H pad){
 if(!pad||!maps.connected(pad))return 0;
 for(I i=0;i<21;i++)if(sdl.button(pad,i))return 0;
 for(I i=0;i<6;i++)if(sdl.axis(pad,i))return 0;
 return 1;
}
static I applyBlank(H pad,U id,const char *original){
 char buf[512];
 if(!blankMap(original,buf))return 0;
 byInstance=maps.set&&maps.set(id,buf);
 if(!byInstance&&maps.add(buf)<0)return 0;
 savedMap=(char*)original;mapId=id;
 return bindingCount(pad)==0&&quietSDL(pad);
}
static void restoreMap(void){
 if(!savedMap)return;
 sdl.lock();
 H pad=sdl.lookup(mapId);
 I live=pad&&maps.connected(pad);
 I ok=live&&byInstance&&maps.set(mapId,savedMap);
 if(!ok)ok=maps.add(savedMap)>=0;
 if(ok&&live&&bindingCount(pad)!=originalCount)ok=0;
 if(ok){sdl.dispose(savedMap);savedMap=0;mapId=0;mapStatus=0;mapSample=0;byInstance=0;}
 else mapStatus=5;
 sdl.unlock();
}
static U uniqueSony(I *reason){
 I count=0;U *ids=sdl.list(&count);
 U found=0;
 *reason=!ids?11:count==0?6:7;
 if(!ids)return 0;
 for(I k=0;k<count;k++){
  U id=ids[k];
  W v=maps.idVendor(id),p=maps.idProduct(id);
  if(!v||!p){
   H h=sdl.lookup(id);
   if(h){v=maps.vendor(h);p=maps.product(h);}
  }
  if(v!=0x054c||p!=psProduct)continue;
  if(found){*reason=8;found=0;break;}
  found=id;
 }
 sdl.dispose(ids);return found;
}
static void isolatePad(I requested,Q now){
 if(!requested||!psDevice){
  if(savedMap&&(mapStatus!=5||now>=mapNext)){restoreMap();mapNext=now+350;}
  if(!savedMap){mapStatus=requested?2:0;mapNext=0;}
  return;
 }
 if(savedMap&&mapStatus==5){
  if(now>=mapNext){restoreMap();mapNext=now+350;}
  return;
 }
 if(savedMap&&mapStatus==3&&now>=mapSample){
  mapSample=now+16;
  sdl.lock();
  H h=sdl.lookup(mapId);
  if(!h||!maps.connected(h)){sdl.unlock();restoreMap();if(!savedMap)mapStatus=6;return;}
  if(!quietSDL(h)){
   // A profile may have been reloaded by the runner. Retry once, preserving
   // the original backup. Never accept this frame if the check fails.
   if(!applyBlank(h,mapId,savedMap))mapStatus=12;
  }
  sdl.unlock();
 }
 if(now<mapNext)return;
 mapNext=now+650;
 if(!mapReady()){mapStatus=1;return;}
 sdl.lock();
 I reason=0;
 U id=uniqueSony(&reason);
 H pad=id?sdl.lookup(id):0;
 if(savedMap){
  if(!pad||id!=mapId||!maps.connected(pad)){
   sdl.unlock();restoreMap();if(!savedMap)mapStatus=id?4:reason;return;
  }
  if(mapStatus==3&&bindingCount(pad)!=0&&!applyBlank(pad,id,savedMap))mapStatus=12;
  sdl.unlock();return;
 }
 if(!id){mapStatus=reason;sdl.unlock();return;}
 if(!pad||!maps.connected(pad)){mapStatus=10;sdl.unlock();return;}
 mapStatus=7;
 if(maps.vendor(pad)==0x054c&&maps.product(pad)==psProduct){
  char *original=maps.get(pad);
  mapStatus=4;
  originalCount=bindingCount(pad);
  if(original&&originalCount>0&&applyBlank(pad,id,original)){
   mapStatus=3;mapSample=now+16;
  }else if(original&&!savedMap)sdl.dispose(original);
 }
 sdl.unlock();
 if(savedMap&&mapStatus!=3){restoreMap();if(!savedMap)mapStatus=4;}
}
/* A toggle is also a release. Retain the filter until DirectInput reports
   neutral for 160ms. Stop on disconnect or the same 6s watchdog as close. */
static I deferRelease(Q now,I held,Q *deadline,Q *neutralAt){
 if(!*deadline){*deadline=now+6000;*neutralAt=now+160;}
 if(held)*neutralAt=now+160;
 return now<*deadline&&now<*neutralAt;
}
static I padPermission(I gate,I strict){
 return gate==3&&(strict?(mapStatus!=3||!savedMap||!psDevice):!!savedMap)?6:gate;
}

/* Only the empty SDL list (status 6) can fall back to the native PAD trial.
   Never fall through on a failed mapping, ambiguous device or stale reply.
   USB score 0 = absent, 1..9 = 0..8 accepted next-frame neutral requests. */
static I usbPermission(I gate,I strict,I score){
 if(gate==3&&strict&&mapStatus==6&&psDevice&&psStatus==3&&!savedMap&&score==9)return 3;
 return padPermission(gate,strict);
}
