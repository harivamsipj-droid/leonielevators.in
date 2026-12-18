// A single-page JPEG in a PDF preserves the brand artwork, rupee sign
// and local script customer names without loading third-party fonts.
export async function estimate({heading,rows,total,footer,file,photo,logo="images/logo.webp"}) {
  const canvas=document.createElement("canvas");
  canvas.width=1240;canvas.height=1754;
  const c=canvas.getContext("2d");
  c.fillStyle="#fff";
  c.fillRect(0,0,1240,1754);
  const red="#971c34";
  const label=(s,x,y,size=30,color="#271f1b",face="Arial",width=1030)=>{
    c.font=size+"px "+face;c.fillStyle=color;c.fillText(s,x,y,width);
  };
  const image=new Image();
  image.src=logo;
  await image.decode();
  c.drawImage(image,90,86,320,320*image.height/image.width);
  label(new Date().toLocaleDateString("en-IN",{dateStyle:"long"}),865,145,27);
  c.fillStyle=red;c.fillRect(90,226,1060,4);
  label(heading,90,345,72,red,"Georgia");
  if(photo) c.drawImage(photo,791,440,350,525);
  let y=480;
  for(const [field,value] of rows){
    label(field,90,y,26,"#716863","Arial",240);
    label(String(value),365,y,29,"#271f1b","Arial",photo?400:770);
    y+=82;
  }
  c.fillStyle="#f7f1eb";c.fillRect(90,1190,1060,130);
  label(total,125,1275,46,red,"Georgia",990);
  footer.forEach((s,i)=>label(s,92,1380+44*i,26,"#554c46"));
  c.fillStyle=red;c.fillRect(90,1550,1060,3);
  label("LEONI ELEVATORS     /     Hyderabad, Telangana",90,1620,26,red);
  label("+91 73968 94340     ·     help@leonielevators.in     ·     leonielevators.in",90,1670,25);
  const jpg=await new Promise(resolve=>canvas.toBlob(resolve,"image/jpeg",.94));
  const chunks=[],offsets=[];
  let bytes=0;
  function add(data){chunks.push(data);bytes+=typeof data==="string"?data.length:data.size}
  function obj(n,body){offsets.push(bytes);add(n+" 0 obj\n"+body)}
  add("%PDF-1.4\n");
  obj(1,"<< /Type /Catalog /Pages 2 0 R >>\nendobj\n");
  obj(2,"<< /Type /Pages /Count 1 /Kids [3 0 R] >>\nendobj\n");
  obj(3,"<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /XObject << /Art 4 0 R >> >> /Contents 5 0 R >>\nendobj\n");
  obj(4,"<< /Type /XObject /Subtype /Image /Width 1240 /Height 1754 /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length "+jpg.size+" >>\nstream\n");
  add(jpg);add("\nendstream\nendobj\n");
  const stream="q 595 0 0 842 0 0 cm /Art Do Q\n";
  obj(5,"<< /Length "+stream.length+" >>\nstream\n"+stream+"endstream\nendobj\n");
  const start=bytes;
  add("xref\n0 6\n0000000000 65535 f \n");
  offsets.forEach(n=>add(String(n).padStart(10,"0")+" 00000 n \n"));
  add("trailer\n<< /Root 1 0 R /Size 6 >>\nstartxref\n"+start+"\n%%EOF\n");
  const a=document.createElement("a");
  a.href=URL.createObjectURL(new Blob(chunks,{type:"application/pdf"}));a.download=file+".pdf";
  a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000);
}
