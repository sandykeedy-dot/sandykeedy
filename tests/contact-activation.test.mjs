import test from 'node:test';
import assert from 'node:assert/strict';
import {createFormHandler} from '../lib/forms.js';
import {publicFormConfig} from '../lib/form-config.js';

const env={ENABLE_CONTACT_FORM:'true',ENABLE_NEWSLETTER_FORM:'false',RESEND_API_KEY:'private-resend-fixture',CONTACT_TO:'sandykeedy@gmail.com',CONTACT_FROM:'Sandra website <website@example.com>',TURNSTILE_SITE_KEY:'public-site-key',TURNSTILE_SECRET_KEY:'private-turnstile-fixture'};
const body={kind:'contact',name:'Test Reader',email:'reader@example.com',subject:'Reader enquiry',message:'Contact activation regression check.',token:'verification-token'};
const request=(origin,data)=>new Request(origin+'/api/forms',{method:'POST',headers:{origin,'content-type':'application/json'},body:JSON.stringify(data)});

test('apex and www contact enquiries reach the fixed Gmail recipient without newsletter credentials',async()=>{
 for(const origin of ['https://sandrakeedy.com','https://www.sandrakeedy.com']){
  const calls=[];
  const handler=createFormHandler({env,fetchImpl:async(url,options)=>{
   calls.push({url,options});
   return Response.json(calls.length===1?{success:true,hostname:new URL(origin).hostname,action:'contact'}:{id:'accepted-test-id'});
  }});
  const response=await handler(request(origin,{...body,to:'attacker@example.com'}));
  assert.equal(response.status,202);
  assert.equal(calls.length,2);
  const email=JSON.parse(calls[1].options.body);
  assert.deepEqual(email.to,['sandykeedy@gmail.com']);
  assert.equal(email.reply_to,'reader@example.com');
 }
});

test('newsletter remains disabled even while contact is active',async()=>{
 const handler=createFormHandler({env,fetchImpl:async()=>assert.fail('Disabled newsletter must not call providers')});
 assert.equal((await handler(request('https://sandrakeedy.com',{kind:'subscribe',email:'reader@example.com',consent:true}))).status,503);
});

test('explicit disabled contact overrides the legacy global switch',async()=>{
 const handler=createFormHandler({env:{...env,ENABLE_LIVE_FORMS:'true',ENABLE_CONTACT_FORM:'false'},fetchImpl:async()=>assert.fail('Disabled contact must not send')});
 assert.equal((await handler(request('https://sandrakeedy.com',body))).status,503);
});

test('contact activation works while search indexing remains in preview mode, without exposing secrets',()=>{
 const publicConfig=publicFormConfig({previewMode:true},env);
 assert.equal(publicConfig.previewMode,true);
 assert.equal(publicConfig.contactEnabled,true);
 assert.equal(publicConfig.newsletterEnabled,false);
 assert.equal(publicConfig.turnstileSiteKey,'public-site-key');
 assert(!JSON.stringify(publicConfig).includes('private-'));
});

test('build refuses incomplete contact activation or the former domain-only allowlist',()=>{
 for(const name of ['RESEND_API_KEY','CONTACT_TO','CONTACT_FROM','TURNSTILE_SITE_KEY','TURNSTILE_SECRET_KEY']){
  assert.throws(()=>publicFormConfig({}, {...env,[name]:''}),new RegExp(name));
 }
 assert.throws(()=>publicFormConfig({}, {...env,ALLOWED_ORIGINS:'https://thevillageswechoose.com'}),/sandrakeedy\.com/);
});
