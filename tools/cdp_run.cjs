// 用法：node tools/cdp_run.cjs <url> [截图.png] ['[{"click":"选择器"},{"eval":"表达式"},{"shot":"a.png"},{"nav":"url"},{"until":1}]'] [宽] [高]
// 需先启动：google-chrome --headless=new --remote-debugging-port=9223 --user-data-dir=/tmp/cdp about:blank
const [url, out, clicksJson, w, h] = process.argv.slice(2);
const fs = require("fs");
const W=+(w||390), H=+(h||844);
(async()=>{
  const list=await (await fetch("http://127.0.0.1:9223/json")).json();
  const page=list.find(p=>p.type==="page");
  const ws=new WebSocket(page.webSocketDebuggerUrl);
  let id=0; const pend={}; const errs=[];
  const send=(method,params={})=>new Promise(res=>{const i=++id;pend[i]=res;ws.send(JSON.stringify({id:i,method,params}))});
  ws.onmessage=ev=>{const m=JSON.parse(ev.data); if(m.id&&pend[m.id])pend[m.id](m);
    if(m.method==="Page.javascriptDialogOpening"){ console.log("dialog>", m.params.message.slice(0,200)); ws.send(JSON.stringify({id:++id,method:"Page.handleJavaScriptDialog",params:{accept:true}})); }
    if(m.method==="Runtime.exceptionThrown") errs.push((m.params.exceptionDetails.exception||{}).description||m.params.exceptionDetails.text);
    if(m.method==="Runtime.consoleAPICalled"&&m.params.type==="error") errs.push(JSON.stringify(m.params.args.map(a=>a.value)));};
  await new Promise(r=>ws.onopen=r);
  await send("Page.enable"); await send("Runtime.enable"); await send("Network.enable"); await send("Network.setCacheDisabled",{cacheDisabled:true});   // 改了文件但版本号没变时也能拿到最新的
  await send("Emulation.setDeviceMetricsOverride",{width:W,height:H,deviceScaleFactor:1,mobile:true});
  await send("Page.navigate",{url});
  // wait for autoplay done or load
  for(let i=0;i<80;i++){
    const t=await send("Runtime.evaluate",{expression:"document.title",returnByValue:true});
    const title=t.result&&t.result.result&&t.result.result.value;
    if(title==="AUTOPLAY_DONE"||title==="AUTOPLAY_STOP"||title==="ERROR"||!url.includes("autoplay")&&i>4) break;
    await new Promise(r=>setTimeout(r,400));
  }
  const ev=async (e)=>{const r=await send("Runtime.evaluate",{expression:e,returnByValue:true,awaitPromise:true}); if(r.result.exceptionDetails){errs.push((r.result.exceptionDetails.exception||{}).description); return null;} return r.result.result&&r.result.result.value; };
  const clicks=clicksJson?JSON.parse(clicksJson):[];
  for(const c of clicks){
    if(c.eval) console.log("eval>", String(await ev(c.eval)).slice(0,1500));
    if(c.click){ await ev("document.querySelector("+JSON.stringify(c.click)+").click()"); await new Promise(r=>setTimeout(r,c.wait||300)); }
    if(c.wait&&!c.click) await new Promise(r=>setTimeout(r,c.wait));
    if(c.nav){ await send("Page.navigate",{url:c.nav}); await new Promise(r=>setTimeout(r,c.navWait||1500)); }
    if(c.until){ for(let i=0;i<150;i++){ const t=await ev("document.title"); if(t==="AUTOPLAY_DONE"||t==="AUTOPLAY_STOP") break; await new Promise(r=>setTimeout(r,400)); } }
    if(c.shot){ const s=await send("Page.captureScreenshot",{format:"png",captureBeyondViewport:false}); fs.writeFileSync(c.shot, Buffer.from(s.result.data,"base64")); console.log("saved",c.shot); }
  }
  if(out){ const s=await send("Page.captureScreenshot",{format:"png",captureBeyondViewport:false}); fs.writeFileSync(out, Buffer.from(s.result.data,"base64")); console.log("saved",out); }
  console.log("errors:",errs.length, errs.slice(0,4).join(" | "));
  ws.close();
})();
