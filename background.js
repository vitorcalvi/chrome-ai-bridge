const hosts=new Set(["chatgpt.com","gemini.google.com","claude.ai","www.meta.ai","meta.ai","chat.deepseek.com"]);
const host=t=>{try{return new URL(t.url).hostname}catch{return ""}};
const send=(id,msg)=>chrome.tabs.sendMessage(id,msg);
let busy=false;
chrome.runtime.onMessage.addListener((m,s,reply)=>{
  (async()=>{
    if(m.type==="LIST"&&!s.tab)return (await chrome.tabs.query({})).filter(t=>hosts.has(host(t))).map(t=>({id:t.id,title:t.title,host:host(t)}));
    if(m.type==="CONFIG"&&!s.tab){const tabs=await chrome.tabs.query({});if(!tabs.some(t=>t.id===m.master&&host(t)==="chatgpt.com"))throw Error("Select a ChatGPT master");const workers=[...new Set(m.workers)].filter(id=>id!==m.master&&tabs.some(t=>t.id===id&&hosts.has(host(t))));if(!workers.length)throw Error("Select workers");await chrome.storage.session.set({master:m.master,workers});return {ok:true};}
    const {master,workers=[]}=await chrome.storage.session.get(["master","workers"]);
    if(m.type==="RUN"&&s.tab?.id===master&&host(s.tab)==="chatgpt.com"){
      if(busy)throw Error("Round already running");
      if(!Array.isArray(m.tasks)||m.tasks.length<1||m.tasks.length>10||m.tasks.some(t=>typeof t.prompt!=="string"||!t.prompt.trim()||t.prompt.length>30000)||new Set(m.tasks.map(t=>t.tab)).size!==m.tasks.length||m.tasks.some(t=>!workers.includes(t.tab)))throw Error("Invalid task list");
      busy=true;
      try{const results=await Promise.all(m.tasks.map(async t=>{try{const r=await send(t.tab,{type:"ASK",prompt:t.prompt});return {tab:t.tab,...r}}catch(e){return {tab:t.tab,error:String(e)}}}));return {results};}finally{busy=false}
    }
    throw Error("Unauthorized or unsupported message");
  })().then(reply,e=>reply({error:String(e)}));return true;
});