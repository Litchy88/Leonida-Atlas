#include <stddef.h>
#include "../../Documentation/source/web.c"
static vise_status_t sub(void *c,vise_str_view_t n,vise_event_fn e,void *u,vise_handle_t*h){return VISE_OK;}
static vise_status_t unsub(void *c,vise_handle_t h){return VISE_OK;}
static vise_status_t emitTest(void *c,vise_str_view_t n,vise_str_view_t p,uint32_t f){return VISE_OK;}
int main(void){
 vise_host_api_v1 h={.size=sizeof(h),.abi_major=1,.subscribe_event=sub,.unsubscribe_event=unsub,.emit_event=emitTest};
 for(unsigned m=7;m<=10;m++){h.abi_minor=m;if(atlasHostOK(&h)!=(m>=8))return 1;}
 h.size--;if(atlasHostOK(&h)) return 2;
 h.size++;h.abi_major=2;if(atlasHostOK(&h))return 3;
 h.abi_major=1;h.emit_event=0;if(atlasHostOK(&h)) return 4;
 return 0;
}
