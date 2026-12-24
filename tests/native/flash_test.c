// Manual, needs WebView2: flash_test.exe empty-data-folder [label] [GPU load: 128 MB copies per image] [seconds hidden before the first opening] [h: the drawing processes hang for 0.3 s from the first request, e: from the moment the page says it is ready, f: whole screen for 8 s]
// Same build and folder layout as memory_test.c (twice, once with -DCOUNTERS).
// The game stand-in is plain magenta, game sized, with only its top left corner on screen: off-screen, Windows never shows the flash. Any opaque grey or white frame before the map is a flash.
#ifdef COUNTERS
#define COBJMACROS
#include <windows.h>
#include <d3d11.h>
#include <dxgi1_2.h>
#include <tlhelp32.h>
#include <stdio.h>
static IDXGISwapChain1 *chain;static ID3D11DeviceContext *ctx;static ID3D11Device *dev;static ID3D11RenderTargetView *heavy;int load;static ID3D11Texture2D *copy[2];
static HWND win;static HDC dc;static DWORD *px;enum{X=1000,Y=600,W=2560,H=1440};static int left,top;
void frame(void){ // one game image, through a flip swap chain like the real game
 static const float magenta[4]={.6f,0,.6f,1};ID3D11Texture2D *t=0;ID3D11RenderTargetView *v=0;
 IDXGISwapChain1_GetBuffer(chain,0,&IID_ID3D11Texture2D,(void**)&t);ID3D11Device_CreateRenderTargetView(dev,(ID3D11Resource*)t,0,&v);
 ID3D11DeviceContext_ClearRenderTargetView(ctx,v,magenta);ID3D11RenderTargetView_Release(v);ID3D11Texture2D_Release(t);
 if(load&&!heavy){D3D11_TEXTURE2D_DESC d={4096,4096,1,1,DXGI_FORMAT_R16G16B16A16_FLOAT,{1,0},D3D11_USAGE_DEFAULT,D3D11_BIND_RENDER_TARGET};
  ID3D11Device_CreateTexture2D(dev,&d,0,&t);ID3D11Device_CreateRenderTargetView(dev,(ID3D11Resource*)t,0,&heavy);
  ID3D11Device_CreateTexture2D(dev,&d,0,&copy[0]);ID3D11Device_CreateTexture2D(dev,&d,0,&copy[1]);}
 for(int i=0;i<load;i++)ID3D11DeviceContext_CopyResource(ctx,(ID3D11Resource*)copy[i&1],(ID3D11Resource*)copy[!(i&1)]); // a busy card, as in game
 IDXGISwapChain1_Present(chain,1,0);
}
void *makeGame(void){
 WNDCLASSW c={.lpfnWndProc=DefWindowProcW,.hInstance=GetModuleHandleW(0),.lpszClassName=L"flash",.hbrBackground=CreateSolidBrush(RGB(0,200,0))};
 RegisterClassW(&c);
 RECT area;SystemParametersInfoW(SPI_GETWORKAREA,0,&area,0);left=area.right-X;top=area.bottom-Y;
 win=CreateWindowExW(WS_EX_NOACTIVATE|WS_EX_TOOLWINDOW|WS_EX_TOPMOST,L"flash",L"t",WS_POPUP,left,top,W,H,0,0,c.hInstance,0);
 ShowWindow(win,SW_SHOWNOACTIVATE);UpdateWindow(win);
 IDXGIDevice *g=0;IDXGIAdapter *ad=0;IDXGIFactory2 *fac=0;
 D3D11CreateDevice(0,D3D_DRIVER_TYPE_HARDWARE,0,0,0,0,D3D11_SDK_VERSION,&dev,0,&ctx);
 ID3D11Device_QueryInterface(dev,&IID_IDXGIDevice,(void**)&g);IDXGIDevice_GetAdapter(g,&ad);IDXGIAdapter_GetParent(ad,&IID_IDXGIFactory2,(void**)&fac);
 DXGI_SWAP_CHAIN_DESC1 d={.Width=W,.Height=H,.Format=DXGI_FORMAT_R8G8B8A8_UNORM,.SampleDesc={1,0},.BufferUsage=DXGI_USAGE_RENDER_TARGET_OUTPUT,.BufferCount=3,.SwapEffect=DXGI_SWAP_EFFECT_FLIP_DISCARD};
 if(IDXGIFactory2_CreateSwapChainForHwnd(fac,(IUnknown*)dev,win,&d,0,0,&chain)<0)return 0;
 frame();frame();
 BITMAPINFO b={.bmiHeader={sizeof b.bmiHeader,X,-Y,1,32}};dc=CreateCompatibleDC(0);
 SelectObject(dc,CreateDIBSection(dc,&b,DIB_RGB_COLORS,(void**)&px,0,0));
 return win;
}
// Covers the whole main screen, like the game: Windows then shows it without composing the desktop.
void fullScreen(void){left=top=0;SetWindowPos(win,HWND_TOPMOST,0,0,GetSystemMetrics(SM_CXSCREEN),GetSystemMetrics(SM_CYSCREEN),SWP_NOACTIVATE);}
// Freezes or resumes the drawing processes of our own view: grandchildren only, never the browser process or another program.
static HANDLE drawing[16];static int drawings;
int findDrawing(void){
 HANDLE list=CreateToolhelp32Snapshot(TH32CS_SNAPPROCESS,0);PROCESSENTRY32W e={.dwSize=sizeof e};DWORD mine[8];int n=0;
 for(BOOL k=Process32FirstW(list,&e);k;k=Process32NextW(list,&e))if(e.th32ParentProcessID==GetCurrentProcessId()&&!lstrcmpiW(e.szExeFile,L"msedgewebview2.exe")&&n<8)mine[n++]=e.th32ProcessID;
 for(BOOL k=Process32FirstW(list,&e);k;k=Process32NextW(list,&e))for(int i=0;i<n;i++)if(e.th32ParentProcessID==mine[i]&&!lstrcmpiW(e.szExeFile,L"msedgewebview2.exe")&&drawings<16){
  HANDLE h=OpenProcess(PROCESS_SUSPEND_RESUME,0,e.th32ProcessID);if(h)drawing[drawings++]=h;}
 CloseHandle(list);return drawings;
}
int freeze(int on){
 typedef LONG (NTAPI *Fn)(HANDLE);Fn f=(Fn)GetProcAddress(GetModuleHandleW(L"ntdll"),on?"NtSuspendProcess":"NtResumeProcess");
 int done=0;for(int i=0;i<drawings;i++)done+=f(drawing[i])>=0;return done;
}
// Another program in front makes the run worthless.
int hidden(void){POINT p={left+6,top+6};HWND h=WindowFromPoint(p);return h!=win&&!IsChild(win,h);}
// 0: the game shows through the margins. 1: something opaque covers everything. 2: nothing captured.
int covered(unsigned *corner,unsigned *middle){
 HDC screen=GetDC(0);int ok=BitBlt(dc,0,0,X,Y,screen,left,top,SRCCOPY);ReleaseDC(0,screen); // this window only
 if(!ok)return 2;
 GdiFlush();*corner=px[6*X+6]&0xffffff;*middle=px[(Y-80)*X+X-80]&0xffffff;
 unsigned other=px[6*X+X-6]&0xffffff;
 return *corner==other&&((*corner>>16)<0x80||(*corner&0xff)<0x80||((*corner>>8)&0xff)>0x40); // no longer magenta
}
#else
#include <stdio.h>
#ifndef WEB
#define WEB "../../Documentation/source/web.c"
#endif
#define GetForegroundWindow testFront
#define GetClipCursor testClip
#include WEB
#undef GetForegroundWindow
#undef GetClipCursor
extern I SetEnvironmentVariableA(const char*,const char*);
extern I SetProcessDpiAwarenessContext(H);
extern H makeGame(void);
extern void frame(void);
extern void fullScreen(void);extern int hidden(void),freeze(int),findDrawing(void);
extern int load;extern I atoi(const char*);
extern int covered(U*,U*);
H testFront(void){return game;}
I testClip(Rect *r){(void)r;return 0;}
static void pump(void){Msg m;beat=GetTickCount64();mouseMode=0;padEnabled=0;while(PeekMessageW(&m,0,0,0,1)){TranslateMessage(&m);DispatchMessageW(&m);}}
static int foreign;
static int frozen;
static int look(const char *label,const char *when,Q time){ // logs each change, returns the covered frames
 U last=1,lastMid=1;int bad=0,n=0;Q start=GetTickCount64();
 while(GetTickCount64()-start<time){
  if(frozen&&GetTickCount64()-start>300)freeze(frozen=0);
  pump();frame();U c=0,m=0;int r=covered(&c,&m);n++;bad+=r==1;foreign+=hidden();
  if(c!=last||m!=lastMid){printf("%-8s %-7s %4d ms  corner %06x middle %06x%s\n",label,when,(int)(GetTickCount64()-start),c,m,r==1?"  COVERED":r==2?"  no capture":"");last=c;lastMid=m;}
 }
 printf("%-8s %-7s %d captures, %d covered\n",label,when,n,bad);fflush(stdout);return bad;
}
int main(int n,char **a){
 if(n<2)return 1;
 const char *label=n>2?a[2]:"map";int bad=0;
 SetEnvironmentVariableA("LOCALAPPDATA",a[1]);SetProcessDpiAwarenessContext((H)-4);
 if(n>3)load=atoi(a[3]);
 game=makeGame();if(!game)return 2;begin(0);
 for(Q end=GetTickCount64()+20000;!htmlReady&&GetTickCount64()<end;){pump();frame();}
 if(!htmlReady)return 3;
 bad+=look(label,"loaded",n>4?atoi(a[4])*1000:1500);
 if(n>5&&a[5][0]=='f'){fullScreen();bad+=look(label,"full",1000);}
 for(I i=0;i<3;i++){
  I hang=n>5&&!i&&(a[5][0]=='h'||a[5][0]=='e');if(hang)findDrawing();
  if(hang&&a[5][0]=='h')frozen=freeze(1);
  requestedAt=GetTickCount64();begin(1);
  if(hang&&a[5][0]=='e'){for(Q end=GetTickCount64()+500;!frameReady&&GetTickCount64()<end;)pump();frozen=freeze(1);}
  if(hang)printf("%s froze %d processes\n",label,frozen);bad+=look(label,i?"again":"first",1200);
  if(hang)break;
  visible=0;state=0;wakeWeb();bad+=look(label,"closed",900);
 }
 want=0;wakeWeb();for(Q end=GetTickCount64()+4000;busy&&GetTickCount64()<end;)pump();
 if(foreign){printf("%s another window was in front %d times, run again\n",label,foreign);return 6;}
 return bad?5:0;
}
#endif
