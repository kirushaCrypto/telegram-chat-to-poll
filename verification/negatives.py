from smoke import *
t=openpage('poll',420,810,True)
t.set_default_timeout(4000)
print('codecs',t.evaluate("['avc1.42E01E','vp09.00.10.08'].map(v=>document.createElement('video').canPlayType('video/mp4; codecs='+v))"))
t.get_by_text('Juniper Café',exact=True).click(button='right')
t.get_by_text("Select",exact=True).first.click()
t.wait_for_timeout(250)
t.locator('#message-4').click()
t.wait_for_timeout(300)
t.evaluate('()=>{window.base=structuredClone(getGlobal())}')
for key,edit in [('allowed',''),('private',"chat.type='chatTypePrivate'"),('secret',"chat.type='chatTypeSecret'"),('direct',"chat.isMonoforum=true"),('protected','chat.isProtected=true'),('no polls',"chat.defaultBannedRights={sendPolls:true}"),('protected msg','m.isProtected=true'),('no forwarding','m.isForwardingAllowed=false'),('duplicate',"m.content.text.text='harbor kitchen'"),('limit','m.content.text.text="x".repeat(101)'),('TTL','m.content.ttlSeconds=6'),('media','m.content.photo={}'),('broadcast',"chat.type='chatTypeChannel'"),('restore','')]:
 ok=t.evaluate('()=>{let g=structuredClone(window.base),chat=g.chats.byId["-3456"],m=g.messages.byChatId["-3456"].byId[2];'+edit+'; return !!selectPollSelection({...getGlobal(),chats:g.chats,messages:g.messages})}')
 assert ok==(key in ('allowed','restore')),key
 print('PASS',key,ok)
assert t.evaluate('outputs.length')==0
b.close()
