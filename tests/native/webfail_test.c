#include <stdio.h>
#include "../../Documentation/source/web.c"
// Manual, needs WebView2: webfail_test.exe WebView2Loader.dll empty-profile-folder
// Kills the browser process this test started. Atlas must end the run, not stay blank.
extern H CreateWindowExW(U,const W*,const W*,U,I,I,I,I,H,H,H,H);
extern H OpenProcess(U,I,U);
extern I TerminateProcess(H,U);
int main(int n,char **a){
 if(n<3)return 1;
 W dll[300],dir[300];MultiByteToWideChar(65001,0,a[1],-1,dll,300);MultiByteToWideChar(65001,0,a[2],-1,dir,300);
 CoInitializeEx(0,2);
 game=CreateWindowExW(0,L"STATIC",L"t",0,0,0,300,200,0,0,0,0);
 H loader=LoadLibraryExW(dll,0,0);if(!game||!loader)return 2;
 CreateEnvironment create=(CreateEnvironment)GetProcAddress(loader,"CreateCoreWebView2EnvironmentWithOptions");
 table[0]=(Method)query;table[1]=(Method)ref;table[2]=(Method)ref;table[3]=(Method)invoke;
 for(U i=0;i<7;i++){cb[i].v=table;cb[i].type=i;}
 want=1;state=1;
 W *u=url;for(const W *s=L"about:blank";(*u++=*s++););
 if(create(0,dir,0,&cb[0])<0)return 3;
 Q end=GetTickCount64()+25000;I killed=0;Msg m;
 while(want&&GetTickCount64()<end){
  while(PeekMessageW(&m,0,0,0,1)){TranslateMessage(&m);DispatchMessageW(&m);}
  if(phase==3&&!killed){
   U pid=0;call(view,37,&pid);H p=pid?OpenProcess(1,0,pid):0;
   if(!p)return 4;
   killed=TerminateProcess(p,9);CloseHandle(p);
  }
  MsgWaitForMultipleObjectsEx(0,0,20,0x04ff,4);
 }
 printf("phase %d killed %d state %d\n",(int)phase,killed,(int)state);
 return killed&&state==-11&&!want&&retryWarm(state,0)?0:5;
}
