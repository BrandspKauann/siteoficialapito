import {isIP} from 'node:net';
import {createHmac,randomBytes} from 'node:crypto';

const policy=[
  "default-src 'self'", "base-uri 'none'", "frame-ancestors 'none'", "object-src 'none'",
  "form-action 'self'", "script-src 'self'", "script-src-attr 'none'",
  "style-src 'self' 'unsafe-inline'", "connect-src 'self'",
  "img-src 'self' data: https://i.ytimg.com https://img.youtube.com https://apitodemestre.com.br https://www.apitodemestre.com.br",
  "frame-src https://www.youtube-nocookie.com https://www.youtube.com https://www.google.com https://maps.google.com",
].join('; ');

const providers='https://www.googletagmanager.com https://*.google-analytics.com https://analytics.google.com https://www.google.com https://www.google.com.br https://www.googleadservices.com https://*.g.doubleclick.net https://pagead2.googlesyndication.com https://www.facebook.com';
const measuredPolicy=policy
 .replace("script-src 'self'", "script-src 'self' https://www.googletagmanager.com https://tagmanager.google.com https://www.googleadservices.com https://www.google.com https://connect.facebook.net")
 .replace("connect-src 'self'", "connect-src 'self' "+providers)
 .replace("img-src 'self'", "img-src 'self' "+providers+" https://ssl.gstatic.com https://www.gstatic.com")
 .replace("frame-src ", "frame-src https://www.googletagmanager.com https://td.doubleclick.net ")
 .replace("style-src 'self'", "style-src 'self' https://tagmanager.google.com https://fonts.googleapis.com")
 + "; font-src 'self' https://fonts.gstatic.com";
export function siteHeaders(res,measured=false){
  res.setHeader('Content-Security-Policy',measured?measuredPolicy:policy);
  res.setHeader('X-Frame-Options','DENY');
  res.setHeader('Permissions-Policy','camera=(), microphone=(), geolocation=(), payment=(), usb=()');
  res.setHeader('X-Content-Type-Options','nosniff');
  res.setHeader('Referrer-Policy','strict-origin-when-cross-origin');
}

// In-memory burst protection only. The CRM also limits new requests per
// phone in PostgreSQL across all instances. Never log or persist IPs here.
const salt=randomBytes(32);
const buckets=new Map();
const capacity=15, refillMs=4000;
export function guardRequest(req,hosted,now=Date.now()){
  const headers=req.headers;
  const forwarded=hosted && headers['x-vercel-forwarded-for'];
  const ip=forwarded && isIP(forwarded)?forwarded:req.socket?.remoteAddress || 'local';
  const key=createHmac('sha256',salt).update(ip).digest('hex');
  const bucket=buckets.get(key) || {left:capacity,at:now};
  const left=Math.min(capacity,bucket.left+Math.max(0,now-bucket.at)/refillMs);
  if(left<1)return 429;
  buckets.delete(key);
  if(buckets.size>=10000)buckets.delete(buckets.keys().next().value);
  buckets.set(key,{left:left-1,at:now});
  if(Number(headers['content-length'])>24000)return 413;
  if(headers['sec-fetch-site'] && !['same-origin','none'].includes(headers['sec-fetch-site']))return 403;
  if(headers.origin){
    try{
      const url=new URL(headers.origin);
      if(!['http:','https:'].includes(url.protocol)||url.host!==headers.host ||
         (hosted && url.protocol!=='https:' && !url.hostname.match(/^(localhost|127[.]0[.]0[.]1)$/)))return 403;
    }catch{return 403;}
  }
  return 0;
}

const allowed=new Set(['nome','empresa','telefone','email','servico','pessoas','cidade','data','mensagem','ciente',
  'pedido','website','form','landing','referrer','utm_source','utm_medium','utm_campaign','utm_term',
  'utm_content','utm_id','campaign_id','ad_group_id','ad_id','ad_user_data','fbclid_at','fbclid','gclid','msclkid','gbraid','wbraid']);
export function safeFields(input){
  return input && typeof input==='object' && !Array.isArray(input) && !input.website &&
    Object.entries(input).every(([k,v])=>allowed.has(k)&&typeof v==='string'&&
      !/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f\u202a-\u202e\u2066-\u2069]/.test(v) &&
      (k==='mensagem'||!/[\r\n]/.test(v)));
}
