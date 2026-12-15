import asyncio, json, os, edge_tts
items = json.load(open("uji-suara/daftar.json", encoding="utf-8"))
os.makedirs("uji-suara/out", exist_ok=True)
versi = {"a": ("id-ID-GadisNeural", "+0%"), "b": ("id-ID-GadisNeural", "-15%"), "c": ("id-ID-ArdiNeural", "+0%")}
async def one(i, t, k, voice, rate):
    p = f"uji-suara/out/{i:02d}{k}.mp3"
    if os.path.exists(p): return
    for _ in range(3):
        try:
            await edge_tts.Communicate(t, voice, rate=rate).save(p); return
        except Exception as e:
            print("ulang", i, k, e); await asyncio.sleep(2)
async def main():
    for i, t in enumerate(items):
        for k, (v, r) in versi.items():
            await one(i, t, k, v, r)
    print("selesai", len(os.listdir("uji-suara/out")))
asyncio.run(main())
