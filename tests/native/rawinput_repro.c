// Conflit Raw Input / DirectInput dans un meme processus. Fenetre cachee, lecture en arriere-plan.
#define DIRECTINPUT_VERSION 0x0800
#include <windows.h>
#include <dinput.h>
#include <stdio.h>
static const char* owner(void){static char c[64];RAWINPUTDEVICE d[16];UINT n=16,g=GetRegisteredRawInputDevices(d,&n,sizeof*d);
 if(g==(UINT)-1)return "?";for(UINT i=0;i<g;i++)if(d[i].usUsagePage==1&&d[i].usUsage==2){if(!GetClassNameA(d[i].hwndTarget,c,64))return "sans fenetre";return c;}return "personne";}
static void pump(int ms){DWORD e=GetTickCount()+ms;MSG m;while(GetTickCount()<e){while(PeekMessageA(&m,0,0,0,1))DispatchMessageA(&m);Sleep(5);}}
static IDirectInputDevice8A*dev;
static long move(void){DIMOUSESTATE s;long t=0;if(dev)IDirectInputDevice8_GetDeviceState(dev,sizeof s,&s);
 for(int i=0;i<6;i++){INPUT in={0};in.type=INPUT_MOUSE;in.mi.dwFlags=MOUSEEVENTF_MOVE;in.mi.dx=i&1?-6:6;SendInput(1,&in,sizeof in);pump(25);
  if(dev&&SUCCEEDED(IDirectInputDevice8_GetDeviceState(dev,sizeof s,&s)))t+=labs(s.lX);else if(dev)return -1;}return t;}
static int raw;
static LRESULT CALLBACK proc(HWND h,UINT m,WPARAM w,LPARAM l){if(m==WM_INPUT)raw++;return DefWindowProcA(h,m,w,l);}
static DWORD WINAPI giveBack(void*r){return RegisterRawInputDevices(r,1,sizeof(RAWINPUTDEVICE));}
int main(void){HINSTANCE h=GetModuleHandleA(0);WNDCLASSA w={0};w.lpfnWndProc=proc;w.hInstance=h;w.lpszClassName="FauxJeu";RegisterClassA(&w);
 HWND game=CreateWindowA("FauxJeu","",WS_POPUP,0,0,10,10,0,0,h,0),runner=CreateWindowA("FauxJeu","",0,0,0,0,0,HWND_MESSAGE,0,h,0);
 RAWINPUTDEVICE r={1,2,RIDEV_INPUTSINK,runner};RegisterRawInputDevices(&r,1,sizeof r);printf("1 depart VODKA     : %s\n",owner());
 IDirectInput8A*di;DirectInput8Create(h,0x800,&IID_IDirectInput8A,(void**)&di,0);IDirectInput8_CreateDevice(di,&GUID_SysMouse,&dev,0);
 IDirectInputDevice8_SetDataFormat(dev,&c_dfDIMouse);IDirectInputDevice8_SetCooperativeLevel(dev,game,DISCL_NONEXCLUSIVE|DISCL_BACKGROUND);
 IDirectInputDevice8_Acquire(dev);pump(50);printf("2 Atlas acquiert   : %s, mouvement lu %ld\n",owner(),move());
 r.dwFlags=RIDEV_INPUTSINK;r.hwndTarget=game;RegisterRawInputDevices(&r,1,sizeof r);printf("3 VODKA reprend    : %s, mouvement lu %ld\n",owner(),move());
 HRESULT a=IDirectInputDevice8_Acquire(dev);pump(50);printf("4 Acquire simple   : %s (hr %lx), mouvement lu %ld\n",owner(),a,move());
 IDirectInputDevice8_Unacquire(dev);pump(20);IDirectInputDevice8_Acquire(dev);pump(50);printf("5 Unacquire+Acquire: %s, mouvement lu %ld\n",owner(),move());
 IDirectInputDevice8_Unacquire(dev);IDirectInputDevice8_Release(dev);dev=0;IDirectInput8_Release(di);printf("6 Atlas ferme      : %s\n",owner());
 // Restitution depuis un autre fil que celui de la fenetre, comme Atlas. Doit rester apres 400 ms.
 r.hwndTarget=runner;WaitForSingleObject(CreateThread(0,0,giveBack,&r,0,0),1000);printf("7 Restitution      : %s, ",owner());raw=0;move();pump(400);
 printf("%s apres 400 ms, %d messages recus\n",owner(),raw);return owner()[0]!='F'||!raw;}
