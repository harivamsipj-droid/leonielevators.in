// A managed deployment can set this meta tag server-side. Pages keeps the
// existing email route. Never send a lead to an unconfigured server.
const managed = document.querySelector('meta[name="leoni-service"]')?.content === 'enabled';
const campaign=new URLSearchParams(location.search).get('utm_campaign');
try {
  if(campaign && /^[a-z0-9_-]{1,64}$/i.test(campaign)) sessionStorage.leoniCampaign=campaign;
} catch {}
window.leoniService=managed;
window.sendLeoniRequest=async function(payload){
  try {payload.campaign=sessionStorage.leoniCampaign||"Direct"}catch{}
  const response=await fetch(managed?"/api/enquiries":"https://formsubmit.co/ajax/help@leonielevators.in",{
    method:"POST",headers:{"Content-Type":"application/json",Accept:"application/json"},
    body:JSON.stringify(payload),signal:AbortSignal.timeout?.(15000)
  });
  const result=await response.json();
  if(!response.ok || ![true,"true"].includes(result.success)) throw Error("Request unsuccessful");
  try {
    if(window.trackLeadFormSubmit) window.trackLeadFormSubmit();
    else window.gtag?.("event","generate_lead",{event_category:"lead",event_label:payload.source});
  } catch {}
  return result;
};
