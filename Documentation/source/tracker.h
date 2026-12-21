/* Frame generation fallback. An owned, non-activating surface on the
   existing STA. No hooks, input, secondary webview or independent process. */
extern void atlasAssets(H);
extern void atlasFree(void);
extern I atlasFonts(void);
extern I atlasImage(H,U,I,I,I,I);
typedef struct {I x,y;} Pair;
typedef struct {U size;I width,height;W planes,bpp;U compression,bytes;I x,y;U used,important;} BitmapInfo;
typedef struct {uint8_t op,flags,alpha,format;} Blend;
_Static_assert(sizeof(BitmapInfo)==40&&sizeof(Blend)==4,"GDI layout");
extern H CreateWindowExW(U,const W*,const W*,U,I,I,I,I,H,H,H,H);
extern I ShowWindow(H,I);
extern I DestroyWindow(H);
extern I UpdateLayeredWindow(H,H,const Pair*,const Pair*,H,const Pair*,U,const Blend*,U);
extern H CreateCompatibleDC(H);
extern H CreateDIBSection(H,const BitmapInfo*,U,void**,H,U);
extern I DeleteDC(H);
extern H SelectObject(H,H);
extern I DeleteObject(H);
extern H CreateSolidBrush(U);
extern I FillRect(H,const Rect*,H);
extern U SetTextColor(H,U);
extern I SetBkMode(H,I);
extern H CreateFontW(I,I,I,I,I,U,U,U,U,U,U,U,U,const W*);
extern I DrawTextW(H,const W*,I,Rect*,U);
extern I GdiFlush(void);
typedef struct {I x,y,size,opacity,mini,n,total,photo;W label[8][128];} Tracker;
static Mail hudMail;
static H hudWindow;
static Q hudExpiry,hudNext;
static I hudDirty,hudUp;
static Tracker card;
static Rect hudBox;
static I nibble(char c){return c>='0'&&c<='9'?c-'0':c>='a'&&c<='f'?c-'a'+10:-1;}
static I decodeCard(Tracker *t,const char *s,U n){
 if(n<20||n>1400||s[0]!='"'||s[1]!='V'||s[n-1]!='"')return 0;
 U j=2;I v[7]={0};
 for(I i=0;i<7;i++){
  U start=j;
  while(j<n-1&&s[j]>='0'&&s[j]<='9'){
   if(j-start>=5)return 0;
   v[i]=v[i]*10+s[j++]-'0';
  }
  if(j==start||j>=n-1||s[j++]!=':')return 0;
 }
 if(v[0]>100||v[1]>100||v[2]<50||v[2]>150||v[3]<40||v[3]>100||v[4]>1||v[5]>v[6]||!v[6]||v[6]>20000)return 0;
 *t=(Tracker){.x=v[0],.y=v[1],.size=v[2],.opacity=v[3],.mini=v[4],.n=v[5],.total=v[6]};
 for(I i=0;i<8;i++){
  char bytes[160];I len=0;
  while(j<n-1&&s[j]!=':'){
   if(len>=160||j+1>=n-1)return 0;
   I a=nibble(s[j]),b=nibble(s[j+1]);if(a<0||b<0||!(a|b))return 0;
   bytes[len++]=(char)(a*16+b);j+=2;
  }
  if(!len||!MultiByteToWideChar(65001,8,bytes,len,t->label[i],127))return 0;
  if(i<7&&(j>=n-1||s[j++]!=':'))return 0;
 }
 if(j<n-1){
  if(s[j++]!=':'||j==n-1||n-1-j>5)return 0;
  for(;j<n-1;j++){
   if(s[j]<'0'||s[j]>'9')return 0;
   t->photo=10*t->photo+s[j]-'0';
  }
  if(t->photo<1||t->photo>20000)return 0;
 }
 return j==n-1;
}
static I px(I v,I scale){return (v*scale+500)/1000;}
static void bar(H dc,I scale,I x,I y,I w,I h,U c){
 H brush=CreateSolidBrush(c);if(!brush)return;
 Rect r={px(x,scale),px(y,scale),px(x+w,scale),px(y+h,scale)};
 FillRect(dc,&r,brush);DeleteObject(brush);
}
static void caption(H dc,I scale,I x,I y,I w,I h,I font,U color,I right,const W *str){
 I medium=color==0xebd9d4;
 const W *face=atlasFonts()?(medium?L"Outfit Medium":L"Outfit"):L"Segoe UI";
 H f=CreateFontW(-px(font,scale),0,0,0,medium?500:700,0,0,0,1,0,0,4,0,face);
 if(!f)return;
 H old=SelectObject(dc,f);
 Rect r={px(x,scale),px(y,scale),px(x+w,scale),px(y+h,scale)};
 SetTextColor(dc,color);
 DrawTextW(dc,str,-1,&r,0x8824u|(right==2?1u:right?2u:0u)); // ellipsis, literal &, single line
 SelectObject(dc,old);DeleteObject(f);
}
static I drawCard(Rect r,I scale){
 I w=r.r,h=r.b;
 if(w<1||h<1||w>900||h>330)return 0;
 H dc=CreateCompatibleDC(0);if(!dc)return 0;
 BitmapInfo fmt={sizeof(BitmapInfo),w,-h,1,32,0,0,0,0,0,0};void *bits=0;
 H bmp=CreateDIBSection(dc,&fmt,0,&bits,0,0);
 if(!bmp||!bits){if(bmp)DeleteObject(bmp);DeleteDC(dc);return 0;}
 H old=SelectObject(dc,bmp);
 SetBkMode(dc,1);
 const U mint=0xd4e37d,pink=0xc29eff,white=0xfffafa,line=0x5e4745,ink=0x2a1c1a,muted=0xebd9d4;
 I cw=card.mini?232:420,ch=card.mini?50:154;
 bar(dc,scale,0,0,cw,ch,line);bar(dc,scale,1,1,cw-2,ch-2,ink);
 if(card.mini){
  caption(dc,scale,13,0,103,ch,19,mint,0,card.label[2]);
  caption(dc,scale,116,0,103,ch,18,white,1,card.label[1]);
 }else{
  for(I i=0;i<3;i++)bar(dc,scale,17,12+i*6,15-i*4,3,pink);
  caption(dc,scale,41,3,200,32,16,pink,0,card.label[0]);
  caption(dc,scale,249,3,154,32,17,white,1,card.label[1]);
  bar(dc,scale,17,36,386,4,line);
  if(card.n)bar(dc,scale,17,36,1+385*card.n/card.total,4,pink);
  I l=17;
  if(card.photo&&atlasImage(dc,card.photo,px(17,scale),px(49,scale),px(88,scale),px(50,scale)))l=117;
  caption(dc,scale,l,46,403-l,28,21,white,0,card.label[3]);
  caption(dc,scale,l,74,99,24,17,mint,0,card.label[2]);
  caption(dc,scale,l+101,74,302-l,24,16,muted,0,card.label[4]);
  bar(dc,scale,17,106,386,1,line);
  for(I i=0;i<3;i++){
   I x=i==0?17:i==1?164:319,span=i==0?147:i==1?155:84;
   const W *value=card.label[5+i];
   W key[24]={0};I j=0;
   while(j<22&&value[j]&&!(value[j]==' '&&value[j+1]==' ')){key[j]=value[j];j++;}
   if(!j||!value[j]||value[j+1]!=' '){caption(dc,scale,x,115,span,26,15,white,0,value);continue;}
   I kw=j<=2?34:j>7?74:12+9*j;
   for(I k=0;k<26;k++){
    I edge=k<13?k:25-k,indent=edge==0?5:edge==1?3:edge==2?2:edge<5?1:0;
    bar(dc,scale,x+indent,115+k,kw-indent*2,1,0x4b3834);
   }
   caption(dc,scale,x,115,kw,26,14,white,2,key);
   caption(dc,scale,x+kw+7,115,span-kw-7,26,15,muted,0,value+j+2);
  }
 }
 GdiFlush();
 U *pixels=bits;I rad=px(16,scale);
 for(I y=0;y<h;y++)for(I x=0;x<w;x++){
  I dx=rad-(x<w/2?x:w-1-x),dy=rad-(y<h/2?y:h-1-y);
  if(dx<0)dx=0;
  if(dy<0)dy=0;
  U *p=pixels+y*w+x;*p=dx*dx+dy*dy>rad*rad?0:(*p|0xff000000u);
 }
 Pair xy={r.x,r.y},size={w,h},origin={0,0};
 Blend blend={0,0,(uint8_t)(255*card.opacity/100),1};
 I ok=UpdateLayeredWindow(hudWindow,0,&xy,&size,dc,&origin,0,&blend,2);
 SelectObject(dc,old);DeleteObject(bmp);DeleteDC(dc);return ok;
}
static void hideCard(void){
 if(hudWindow&&hudUp)ShowWindow(hudWindow,0);
 hudUp=0;hudNext=0;
}
static void updateCard(Q now,I active){
 U n=hudMail.n;
 if(n){
  Tracker next;
  if(decodeCard(&next,hudMail.data,n)){
   for(U i=0;i<sizeof(card);i++)if(((const uint8_t*)&card)[i]!=((const uint8_t*)&next)[i]){hudDirty=1;break;}
   card=next;hudExpiry=now+1200;
  }else hudExpiry=0;
  hudMail.n=0;
 }
 if(visible||!want){hudExpiry=0;hideCard();return;}
 if(shown){hideCard();return;}
 if(!active||now>=hudExpiry||IsIconic(game)){hideCard();return;}
 if(now<hudNext)return;
 hudNext=now+65;
 Rect client;Pair origin={0,0};
 if(!GetClientRect(game,&client)||!ClientToScreen(game,&origin)||client.r<240||client.b<160){hideCard();return;}
 I cw=card.mini?232:420,ch=card.mini?50:154;
 I scale=client.b*1000/1080;
 scale=(scale<850?850:scale>2000?2000:scale)*card.size/100;
 if(scale>client.r*1000/cw)scale=client.r*1000/cw;
 if(scale>client.b*1000/ch)scale=client.b*1000/ch;
 I w=px(cw,scale),h=px(ch,scale);
 Rect box={origin.x+(client.r-w)*card.x/100,origin.y+(client.b-h)*card.y/100,w,h};
 if(!hudWindow){
  // WS_EX_NOACTIVATE | LAYERED | TOOLWINDOW | TRANSPARENT, WS_POPUP | DISABLED.
  hudWindow=CreateWindowExW(0x080800a0,L"STATIC",L"",0x88000000u,box.x,box.y,w,h,game,0,GetModuleHandleW(0),0);
  if(!hudWindow){hudNext=now+1000;return;}
 }
 if(hudDirty||!hudUp||!equalRect(box,hudBox)){
  if(!drawCard(box,scale)){hideCard();hudNext=now+1000;return;}
  hudDirty=0;hudBox=box;
  if(!hudUp&&atlasFront()&&!visible){ShowWindow(hudWindow,4);hudUp=1;}
 }
}
static void stopCard(void){
 hideCard();if(hudWindow&&IsWindow(hudWindow))DestroyWindow(hudWindow);
 hudWindow=0;hudExpiry=hudNext=hudMail.n=0;
}
