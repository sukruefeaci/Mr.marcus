import json,base64,urllib.request,sys
lines=[("usta","mF7tIc9VLrznhGooGjaT","[cold, menacing] Kılıcını yere bırak... çocuk."),
       ("kahraman_ic","dv1FlExW4kIBpj3BBTOM","[whispers, shaken] Bu sesi tanıyorum... Beni öldüren ses."),
       ("kahraman","dv1FlExW4kIBpj3BBTOM","[determined, low] Bu sefer... bırakmıyorum.")]
model=sys.argv[1]
for name,v,t in lines:
    body={"text":t,"model_id":model,"language_code":"tr","voice_settings":{"stability":0.5,"similarity_boost":0.8,"style":0.4}}
    req=urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{v}/with-timestamps?output_format=mp3_44100_192",data=json.dumps(body).encode(),headers={"Content-Type":"application/json","xi-api-key":"x"})
    try: r=json.load(urllib.request.urlopen(req,timeout=300))
    except urllib.error.HTTPError as e: print(name,e.code,e.read()[:300]); continue
    open(f"ses/{name}.mp3","wb").write(base64.b64decode(r["audio_base64"]))
    json.dump(r["alignment"],open(f"ses/{name}.json","w"),ensure_ascii=False)
    print(name,"ok")
