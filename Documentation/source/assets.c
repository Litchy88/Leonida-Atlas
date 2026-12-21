/* Private resources for the non-activating tracker. STA only. */
#define COBJMACROS
#define WIN32_LEAN_AND_MEAN
#include <windows.h>
#include <wincodec.h>
#include <wchar.h>
static WCHAR root[2048],faces[2][2048];
static int installed[2],init;
static UINT previousId,valid;
static DWORD thumb[176*100];
static IWICImagingFactory *factory;
void atlasAssets(HMODULE self){
 DWORD n=GetModuleFileNameW(self,root,2048);
 if(!n||n>1950){root[0]=0;return;}
 while(n&&root[n-1]!=L'\\')n--;
 if(n)n--;
 while(n&&root[n-1]!=L'\\')n--;
 root[n]=0;
 if(n)wcscat(root,L"scripts\\atlas\\");
}
int atlasFonts(void){
 if(!init&&*root){
  init=1;
  for(int i=0;i<2;i++){
   wcscpy(faces[i],root);
   wcscat(faces[i],i?L"overlay\\700.ttf":L"overlay\\500.ttf");
   installed[i]=AddFontResourceExW(faces[i],FR_PRIVATE,NULL)>0;
  }
 }
 return installed[0]&&installed[1];
}
static void readPhoto(UINT id){
 previousId=id;valid=0;
 if(!id||id>20000||!*root)return;
 WCHAR path[2048],num[12];wcscpy(path,root);wcscat(path,L"photos\\");
 _ultow(id,num,10);wcscat(path,num);wcscat(path,L".jpg");
 if(!factory&&FAILED(CoCreateInstance(&CLSID_WICImagingFactory,NULL,CLSCTX_INPROC_SERVER,&IID_IWICImagingFactory,(void**)&factory)))return;
 IWICBitmapDecoder *dec=NULL;IWICBitmapFrameDecode *frame=NULL;
 IWICBitmapScaler *scale=NULL;IWICFormatConverter *convert=NULL;
 UINT w=0,h=0;
 if(SUCCEEDED(IWICImagingFactory_CreateDecoderFromFilename(factory,path,NULL,GENERIC_READ,WICDecodeMetadataCacheOnDemand,&dec))&&
    SUCCEEDED(IWICBitmapDecoder_GetFrame(dec,0,&frame))&&
    SUCCEEDED(IWICBitmapFrameDecode_GetSize(frame,&w,&h))&&w&&h&&w<=4096&&h<=4096&&
    SUCCEEDED(IWICImagingFactory_CreateBitmapScaler(factory,&scale))&&
    SUCCEEDED(IWICBitmapScaler_Initialize(scale,(IWICBitmapSource*)frame,176,100,WICBitmapInterpolationModeLinear))&&
    SUCCEEDED(IWICImagingFactory_CreateFormatConverter(factory,&convert))&&
    SUCCEEDED(IWICFormatConverter_Initialize(convert,(IWICBitmapSource*)scale,&GUID_WICPixelFormat32bppBGR,WICBitmapDitherTypeNone,NULL,0,WICBitmapPaletteTypeCustom))&&
    SUCCEEDED(IWICFormatConverter_CopyPixels(convert,NULL,176*4,sizeof(thumb),(BYTE*)thumb)))valid=1;
 if(convert)IWICFormatConverter_Release(convert);
 if(scale)IWICBitmapScaler_Release(scale);
 if(frame)IWICBitmapFrameDecode_Release(frame);
 if(dec)IWICBitmapDecoder_Release(dec);
}
int atlasImage(HDC dc,UINT id,int x,int y,int w,int h){
 if(!id)return 0;
 if(id!=previousId)readPhoto(id);
 if(!valid)return 0;
 BITMAPINFO b={0};b.bmiHeader=(BITMAPINFOHEADER){.biSize=sizeof(BITMAPINFOHEADER),.biWidth=176,.biHeight=-100,.biPlanes=1,.biBitCount=32};
 int saved=SaveDC(dc);if(!saved)return 0;
 HRGN clip=CreateRoundRectRgn(x,y,x+w+1,y+h+1,h/4,h/4);
 if(clip){SelectClipRgn(dc,clip);DeleteObject(clip);}
 SetStretchBltMode(dc,HALFTONE);SetBrushOrgEx(dc,0,0,NULL);
 int rows=StretchDIBits(dc,x,y,w,h,0,0,176,100,thumb,&b,DIB_RGB_COLORS,SRCCOPY);
 RestoreDC(dc,saved);return rows>0;
}
void atlasFree(void){
 if(factory){IWICImagingFactory_Release(factory);factory=NULL;}
 for(int i=0;i<2;i++)if(installed[i]){RemoveFontResourceExW(faces[i],FR_PRIVATE,NULL);installed[i]=0;}
 root[0]=0;previousId=valid=init=0;
}
