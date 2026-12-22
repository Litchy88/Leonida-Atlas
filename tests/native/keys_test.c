#include "../../Documentation/source/web.c"
// The VISE bridge clears the request on each tick, then Atlas runs. The game must see no gap.
static U flags;
static void block(U what){flags|=what;}
static I frame(void){flags=0;tick(0,.016);return flags;}
int main(void){
 blockInput=block;
 keysUntil=GetTickCount64()+5000;
 for(I i=0;i<100;i++)if(frame()!=1)return 1; // Keyboard only: never the pad or mouse bits.
 keysUntil=0;if(frame())return 2;                    // Closed.
 keysUntil=GetTickCount64();if(frame())return 3;     // Web thread stalled.
 keysUntil=GetTickCount64()+5000;blockInput=0;if(frame())return 4; // No bridge.
 findKeyBlock();if(blockInput)return 5;
 return 0;
}
