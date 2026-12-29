// Manual, needs WebView2: memory_test.exe empty-data-folder [label]
// The exe folder holds Leonida/Atlas.html and Leonida/WebView2Loader.dll.
// Compile it twice, once with -DCOUNTERS, and link both: windows.h clashes with web.c.
// Flags: -std=gnu17 -D_WIN32_WINNT=0x0A00, then assets.c and the libraries of windows.sh plus -lwindowscodecs -lpdh -lpsapi.
// -DWEB="\"other/web.c\"" measures another version.
// Runs the real host on an off-screen window. Never takes the mouse or a controller.
#ifdef COUNTERS
#include <windows.h>
#include <tlhelp32.h>
#include <psapi.h>
#include <pdh.h>
#include <pdhmsg.h>
#include <stdio.h>
#include <stdlib.h>
double vram,ram,priv;
void measure(const char *label,const char *when){
 DWORD ids[64]={GetCurrentProcessId()};int n=1;priv=ram=vram=0;
 HANDLE s=CreateToolhelp32Snapshot(TH32CS_SNAPPROCESS,0);PROCESSENTRY32W e={.dwSize=sizeof e};
 for(int pass=0;pass<3;pass++)for(BOOL ok=Process32FirstW(s,&e);ok;ok=Process32NextW(s,&e))for(int i=0,k=n;i<k&&n<64;i++)
  if(e.th32ParentProcessID==ids[i]){int seen=0;for(int j=0;j<n;j++)seen|=ids[j]==e.th32ProcessID;if(!seen)ids[n++]=e.th32ProcessID;}
 CloseHandle(s);
 for(int i=1;i<n;i++){HANDLE p=OpenProcess(PROCESS_QUERY_LIMITED_INFORMATION,0,ids[i]);PROCESS_MEMORY_COUNTERS_EX c={.cb=sizeof c};
  if(p&&GetProcessMemoryInfo(p,(void*)&c,sizeof c)){priv+=c.PrivateUsage/1048576.;ram+=c.WorkingSetSize/1048576.;}if(p)CloseHandle(p);}
 HANDLE q,c;DWORD size=0,count=0;PdhOpenQueryW(0,0,&q);PdhAddEnglishCounterW(q,L"\\GPU Process Memory(*)\\Dedicated Usage",0,&c);PdhCollectQueryData(q);
 PdhGetFormattedCounterArrayW(c,PDH_FMT_LARGE,&size,&count,0);PDH_FMT_COUNTERVALUE_ITEM_W *a=malloc(size+1);
 if(!PdhGetFormattedCounterArrayW(c,PDH_FMT_LARGE,&size,&count,a))for(DWORD i=0;i<count;i++){DWORD id=0;
  if(swscanf(a[i].szName,L"pid_%lu_",&id)==1)for(int j=1;j<n;j++)if(ids[j]==id)vram+=a[i].FmtValue.largeValue/1048576.;}
 free(a);PdhCloseQuery(q);
 printf("%-9s %-11s committed %4.0f  RAM %4.0f  VRAM %4.0f MB\n",label,when,priv,ram,vram);fflush(stdout);
}
#else
#include <stdio.h>
#include <stdlib.h>
#ifndef WEB
#define WEB "../../Documentation/source/web.c"
#endif
#define GetForegroundWindow testFront
#define GetClipCursor testClip
#include WEB
#undef GetForegroundWindow
#undef GetClipCursor
extern void Sleep(U);
extern H FindWindowExW(H,H,const W*,const W*);
extern I IsWindowVisible(H);
extern I SetEnvironmentVariableA(const char*,const char*);
extern I SetProcessDpiAwarenessContext(H);
extern double vram,ram,priv;
extern void measure(const char*,const char*);
H testFront(void){return game;}
I testClip(Rect *r){(void)r;return 0;}
static double ms(void){return (double)GetTickCount64();}
static void wait(double t,I value){ // pumps until the state is reached, or for the whole time when value is 99
 double end=ms()+t;Msg m;
 while(ms()<end&&state!=value){
  beat=GetTickCount64();mouseMode=0;padEnabled=0;
  while(PeekMessageW(&m,0,0,0,1)){TranslateMessage(&m);DispatchMessageW(&m);}
  Sleep(2);
 }
}
static int cycle(void){ // one opening as Atlas asks for it, in ms until it is on screen
 exposedAt=0;requestedAt=GetTickCount64();begin(1);double end=ms()+4000;while(!exposedAt&&ms()<end)wait(4,99);
 return exposedAt?(int)exposedAt-1:-1;
}
// The view belongs to another thread: look at its window instead of calling it.
static I onScreen(void){H child=FindWindowExW(game,0,0,0);return child&&IsWindowVisible(child);}
static void hide(void){visible=0;state=0;wakeWeb();}
int main(int n,char **a){
 if(n<2)return 1;
 const char *label=n>2?a[2]:"map";
 SetEnvironmentVariableA("LOCALAPPDATA",a[1]);SetProcessDpiAwarenessContext((H)-4);
 game=CreateWindowExW(0x08000080,L"STATIC",L"t",0x80000000u,-9000,-9000,2560,1440,0,0,0,0);
 if(!game)return 2;
 ShowWindow(game,4);begin(0);
 for(double end=ms()+20000;!htmlReady&&ms()<end;)wait(20,99);
 if(!htmlReady){printf("page never ready, state %d\n",(int)state);return 3;}
 wait(5000,99);measure(label,"preloaded");double idle=vram,held=priv;
 int first=cycle();wait(3000,99);measure(label,"open");double openVram=vram,openRam=ram;
 hide();wait(8000,99);measure(label,"closed");int saved=vram<openVram*.6&&ram<openRam*.85&&idle<openVram*.4&&held<500;
 int again=cycle();wait(3000,99);measure(label,"open again");
 int worst=0;for(int i=0;i<12;i++){hide();wait(40+i*20,99);int t=cycle();if(t<0||t>worst)worst=t<0?9999:t;wait(60,99);} // around the 120 ms delay
 I alive=onScreen();
 hide();wait(400,99);I hidden=onScreen();
 printf("%-9s first %d ms, again %d ms, worst of 12 quick ones %d ms, shown %d, hidden %d, state %d\n",label,first,again,worst,alive,!hidden,(int)state);
 want=0;wakeWeb();for(double end=ms()+4000;busy&&ms()<end;)wait(20,99);
 return first>=0&&again>=0&&worst<400&&alive&&!hidden&&!busy&&saved?0:5;
}
#endif
