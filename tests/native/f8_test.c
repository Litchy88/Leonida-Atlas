#include "../../Documentation/source/web.c"
// Real hook on a real queue: the runner's window must no longer see F8, only F8.
typedef struct {U size,style;Q(*proc)(H,U,Q,Q);I extra,wextra;H inst,icon,cursor,brush;const W *menu,*name;H small;} Class;
extern uint16_t RegisterClassExW(const Class*);
extern H CreateWindowExW(U,const W*,const W*,U,I,I,I,I,H,H,H,H);
extern Q DefWindowProcW(H,U,Q,Q);
extern I PostMessageW(H,U,Q,Q);
static I f5,f8,up;
static Q proc(H w,U m,Q wp,Q lp){
 if(m==256){f5+=wp==116;f8+=wp==119;}
 if(m==257)up+=wp==119;
 return DefWindowProcW(w,m,wp,lp);
}
static void press(H w){
 f5=f8=up=0;Msg m;
 PostMessageW(w,256,116,0);PostMessageW(w,256,119,0);PostMessageW(w,257,119,0);
 while(PeekMessageW(&m,0,0,0,1)){TranslateMessage(&m);DispatchMessageW(&m);}
}
int main(){
 Class c={.size=sizeof(Class),.proc=proc,.inst=GetModuleHandleW(0),.name=L"AtlasF8"};
 if(!RegisterClassExW(&c))return 1;
 H w=CreateWindowExW(0,c.name,c.name,0,0,0,9,9,0,0,c.inst,0);if(!w)return 2;
 press(w);if(f5!=1||f8!=1||up!=1)return 3; // Without Atlas.
 H hook=hideF8(w);if(!hook)return 4;
 press(w);if(f5!=1||f8||up!=1)return 5;
 UnhookWindowsHookEx(hook);
 press(w);if(f5!=1||f8!=1||up!=1)return 6; // Handed back on exit.
 return 0;
}
