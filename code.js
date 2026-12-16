figma.showUI(__html__, {width:400,height:720,themeColors:true});
figma.ui.onmessage = async m => {
 if(m.type !== 'create') return;
 const made=[];
 try {
  const u=72/25.4,w=m.w*u,h=m.h*u, gap=24;
  const center=figma.viewport.center;
  const cache=new Map();
  function make(card,parent,x,y,name){
   if(!cache.has(card))cache.set(card,figma.createImage(new Uint8Array(card.bytes)).hash);
   const f=figma.createFrame(); if(parent)parent.appendChild(f);else made.push(f);
   f.name=name; f.resize(w,h); f.x=x; f.y=y; f.fills=[{type:'IMAGE',imageHash:cache.get(card),scaleMode:'FIT'}]; return f;
  }
  {
   const startX=center.x-(Math.min(m.cards.length,5)*(w+gap)-gap)/2,startY=center.y-100,rows=Math.ceil(m.cards.length/5);
   m.cards.forEach((c,i)=>make(c,null,startX+i%5*(w+gap),startY+Math.floor(i/5)*(h+gap),c.name));
   if(m.back)m.cards.forEach((c,i)=>make(m.back,null,startX+i%5*(w+gap),startY+(rows+1+Math.floor(i/5))*(h+gap),'Рубашка — '+c.name));
  }
  const printX=Math.max(...made.map(n=>n.x+n.width))+80;
  if(m.a4){
   const W=210*u,H=297*u,g=m.gap*u;
   if(!Number.isFinite(g)||g<0||g>30*u||2*w+g>W-10*u||2*h+g>H-10*u)throw Error('Карточки и зазор не помещаются на А4 с полями 5 мм.');
   const ox=(W-2*w-g)/2,oy=(H-2*h-g)/2;
   function line(p,x,y,dx,dy){const n=figma.createRectangle();p.appendChild(n);n.resize(Math.max(Math.abs(dx),.35),Math.max(Math.abs(dy),.35));n.x=x+Math.min(dx,0);n.y=y+Math.min(dy,0);n.fills=[{type:'SOLID',color:{r:0,g:0,b:0}}];}
   function marks(p,x,y){const a=Math.min(2*u,g/2||2*u),b=Math.min(.5*u,a/3);for(const xx of [x,x+w])for(const yy of [y,y+h]){const sx=xx===x?-1:1,sy=yy===y?-1:1;if(g>0){line(p,xx+sx*b,yy,sx*(a-b),0);line(p,xx,yy+sy*b,0,sy*(a-b));}else{if(xx===ox||xx===ox+2*w)line(p,xx+sx*b,yy,sx*(a-b),0);if(yy===oy||yy===oy+2*h)line(p,xx,yy+sy*b,0,sy*(a-b));}}}
   const count=Math.ceil(m.cards.length/4);
   for(let i=0;i<count;i++)for(let side=0;side<(m.back?2:1);side++){
    const p=figma.createFrame();made.push(p);p.name=String(i+1).padStart(2,'0')+(side?' B — Рубашки':' A — Лицо');p.resize(W,H);p.x=printX+i*(W+40);p.y=center.y+side*(H+40);p.fills=[{type:'SOLID',color:{r:1,g:1,b:1}}];p.clipsContent=true;
    const batch=m.cards.slice(i*4,i*4+4);
    batch.forEach((c,j)=>{let col=j%2,row=Math.floor(j/2);if(side){if(m.flip==='short')row=1-row;else col=1-col;}const x=ox+col*(w+g),y=oy+row*(h+g);make(side?m.back:c,p,x,y,side?'Рубашка — '+c.name:c.name);if(m.marks)marks(p,x,y);});
   }
  }
  figma.currentPage.selection=m.a4?made.filter(n=>/^\d+ [AB] —/.test(n.name)):made;figma.viewport.scrollAndZoomIntoView(made);figma.ui.postMessage({type:'done',count:made.length});figma.notify('Готово');
 }catch(e){made.forEach(n=>n.remove());figma.ui.postMessage({type:'error',message:String(e)});}
};
