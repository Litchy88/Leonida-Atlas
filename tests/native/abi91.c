#include <stddef.h>
#include "../../Documentation/source/web.c"
static vise_status_t sub(void *c,vise_str_view_t n,vise_event_fn e,void *u,vise_handle_t*h){return VISE_OK;}
static vise_status_t unsub(void *c,vise_handle_t h){return VISE_OK;}
static vise_status_t emitTest(void *c,vise_str_view_t n,vise_str_view_t p,uint32_t f){return VISE_OK;}
int main(void){
 _Static_assert(sizeof(vise_host_api_v1)>=240 && offsetof(vise_host_api_v1,subscribe_event)==104 && offsetof(vise_host_api_v1,unsubscribe_event)==112 && offsetof(vise_host_api_v1,emit_event)==120,"Atlas event ABI");
 vise_host_api_v1 h={.size=sizeof(h),.abi_major=1,.subscribe_event=sub,.unsubscribe_event=unsub,.emit_event=emitTest};
 for(unsigned m=7;m<=11;m++){h.abi_minor=m;if(atlasHostOK(&h)!=(m>=8))return 1;}
 h.size+=64;if(!atlasHostOK(&h))return 5;
 h.size=sizeof(h)-1;if(atlasHostOK(&h)) return 2;
 h.size++;h.abi_major=2;if(atlasHostOK(&h))return 3;
 h.abi_major=1;h.emit_event=0;if(atlasHostOK(&h)) return 4;
 return 0;
}
