const languages={
  en:["Choose a topic or ask about your lift. Please leave contact details out of chat.","Your question","Prices","Which package?","Space","Site survey","Packages start at ₹8,99,999 for Signature, ₹9,99,999 for Premium and ₹10,99,999 for Luxury, plus GST. Final prices depend on stops, finishes and your site.","For steel finishes and standard lighting, start with Signature. Consider Premium for upgraded lighting and a gearless option. For bespoke glass, wood or marble, explore Luxury.","The team needs the available width, depth and number of floors. An existing house may need a site visit to assess the shaft, pit and overhead space.","Use the survey button below to share your locality and a preferred time. LEONI will call to confirm availability.","Please ask about pricing, packages, space or a survey. For anything else, send your design to our team on WhatsApp.","Request a free site survey →"],
  te:["మీ లిఫ్ట్ గురించి అడగండి. చాట్‌లో వ్యక్తిగత వివరాలు ఇవ్వకండి.","మీ ప్రశ్న","ధరలు","ఏ ప్యాకేజీ?","స్థలం","సైట్ సర్వే","సిగ్నేచర్ ₹8,99,999, ప్రీమియం ₹9,99,999, లగ్జరీ ₹10,99,999 నుంచి ప్రారంభం. జీఎస్టీ అదనం. అంతస్తులు, ఫినిషింగ్, స్థలం బట్టి ధర మారుతుంది.","స్టీల్ ఫినిషింగ్ కోసం సిగ్నేచర్, మెరుగైన లైటింగ్ లేదా గేర్‌లెస్ ఎంపిక కోసం ప్రీమియం చూడండి. గ్లాస్, వుడ్ లేదా మార్బుల్ కోసం లగ్జరీ చూడండి.","వెడల్పు, లోతు, అంతస్తుల సంఖ్య తెలియాలి. షాఫ్ట్, పిట్, పైభాగంలో ఖాళీని మా బృందం పరిశీలిస్తుంది.","మీ ప్రాంతం, అనుకూల సమయం కింద ఉన్న ఫారమ్‌లో ఇవ్వండి. మా బృందం ఫోన్ చేసి సమయం నిర్ధారిస్తుంది.","ధరలు, ప్యాకేజీలు, స్థలం లేదా సర్వే గురించి అడగండి. ఇతర ప్రశ్నలకు వాట్సాప్‌లో సంప్రదించండి.","ఉచిత సైట్ సర్వే కోరండి →"],
  hi:["अपनी लिफ्ट के बारे में पूछें। चैट में निजी जानकारी न लिखें।","आपका सवाल","कीमत","कौन सा पैकेज?","जगह","साइट सर्वे","सिग्नेचर ₹8,99,999, प्रीमियम ₹9,99,999 और लग्ज़री ₹10,99,999 से शुरू होते हैं। जीएसटी अतिरिक्त है। मंज़िलों, फिनिश और साइट के अनुसार कीमत बदलेगी।","स्टील फिनिश के लिए सिग्नेचर, बेहतर लाइटिंग और गियरलेस विकल्प के लिए प्रीमियम देखें। मनचाहे ग्लास, वुड या मार्बल के लिए लग्ज़री देखें।","चौड़ाई, गहराई और मंज़िलों की संख्या चाहिए। टीम शाफ्ट, पिट और ऊपर उपलब्ध जगह की जाँच करेगी।","नीचे दिए फ़ॉर्म में इलाका और सुविधाजनक समय लिखें। हमारी टीम फ़ोन पर समय की पुष्टि करेगी।","कीमत, पैकेज, जगह या सर्वे के बारे में पूछें। दूसरे सवालों के लिए वॉट्सऐप पर संपर्क करें।","मुफ़्त साइट सर्वे का अनुरोध करें →"]
};
export function setupGuide($,survey,summary){
  let seq=0;
  const copy=()=>languages[$("lang").value];
  function refresh(){
    seq++;
    const words=copy();
    $("guide").lang=$("lang").value;
    $("intro").textContent=words[0];$("query").placeholder=words[1];$("meet").textContent=words[11];
    $("answer").textContent=words[7];$("topics").replaceChildren();
    words.slice(2,6).forEach((topic,i)=>{
      const b=document.createElement("button");b.textContent=topic;
      b.onclick=()=>{seq++;$("answer").textContent=words[i+6]};$("topics").append(b);
    });
  }
  $("ask").onclick=$("recommend").onclick=()=>{refresh();$("guide").showModal()};
  $("lang").onchange=refresh;$("meet").onclick=survey;
  $("question").onsubmit=async e=>{
    e.preventDefault();
    const id=++seq;
    const question=$("query").value.trim();
    const words=copy();
    const i=[/cost|price|budget|gst|lakh|rate|ధర|ఖర్చు|कीमत|दाम|बजट/i,/package|recommend|finish|glass|wood|premium|best|model|luxury|signature|ప్యాకేజీ|మంచి|ప్రీమియం|पैकेज|अच्छा|प्रीमियम/i,/pit|space|size|shaft|width|స్థలం|వెడల్పు|जगह|चौड़ाई/i,/survey|visit|book|contact|సర్వే|సంప్రదించు|सर्वे|संपर्क/i].findIndex(pattern=>pattern.test(question));
    const fallback=words[i<0?10:i+6];
    $("answer").textContent=fallback;
    if(!window.leoniService || /@|(?:\d[ -]?){8}/.test(question))return;
    try{
      const res=await fetch("/api/guide",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({question,lang:$("lang").value,design:summary()}),signal:AbortSignal.timeout(12000)});
      if(res.ok){
        const {answer}=await res.json();
        if(answer && id===seq)$("answer").textContent=answer;
      }
    }catch{}
  };
}
