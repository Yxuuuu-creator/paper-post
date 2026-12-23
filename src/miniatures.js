// An illustrated cutout is scored down the middle and backed with a second sheet.
// Keep true fold depth and preserve the alpha contour for built-ins and uploads.
function makeFigure(id,source,accelerated){
 const ratio=source.naturalWidth/source.naturalHeight;
 const fir=id==='tree'||id==='firs',panel=['house','parcel','gifts','cake'].includes(id);
 const width=100*ratio,depth=Math.min(1,ratio)*(fir?21:panel?12:8.5);
 const tex=document.createElement('canvas');
 const nx=accelerated?24:Math.max(32,Math.min(192,Math.round(148*ratio))),ny=accelerated?12:148;
 tex.width=nx+1;tex.height=ny+1;
 const g=tex.getContext('2d');g.drawImage(source,0,0,nx+1,ny+1);
 const rgba=g.getImageData(0,0,nx+1,ny+1).data;
 const verts=[],elements=[];
 const shape=(u,v)=>{
  const d=Math.abs(2*u-1);
  const ridge=fir?1-d:panel?1-Math.max(0,d-.52)*1.56:1-d*d;
  return depth*(ridge-.56)*(.88+.12*v)
 };
 function sheet(layer){
  const start=verts.length/10;
  for(let y=0;y<=ny;y++)for(let x=0;x<=nx;x++){
   const u=x/nx,v=1-y/ny,off=(y*(nx+1)+x)*4;
   const z=shape(u,v),slope=(shape(u+.003,v)-shape(u-.003,v))/(.006*width);
   const lit=layer===1?1:layer===-1?.82:.97;
   const rgb=layer===0?[.95,.87,.74]:[rgba[off]/255,rgba[off+1]/255,rgba[off+2]/255];
   const delta=layer===1?0:layer===0?-1.05:-(fir?10:4.3)*Math.sin(Math.PI*v);
   verts.push((u-.5)*width,100*v,z+delta,-slope,0,1,...rgb.map(k=>k*lit),layer);
   if(!x||!y)continue;
   if(!accelerated&&Math.min(rgba[off+3],rgba[off-1],rgba[off-1-4*nx])<75)continue;
   const a=start+y*(nx+1)+x;
   elements.push(a-nx-2,a-nx-1,a,a-nx-2,a,a-1)
  }
 }
 if(fir||panel)sheet(-1);
 sheet(0);sheet(1);
 return {v:new Float32Array(verts),i:new Uint32Array(elements)}
}
