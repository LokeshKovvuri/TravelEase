"""Build the locally searched India index from CC BY 4.0 GeoNames dump files.
Usage: python scripts/build-geonames-index.py IN.zip admin1CodesASCII.txt admin2Codes.txt
Source: https://download.geonames.org/export/dump/ ; no online geocoder.
"""
import json, sys, zipfile, re, unicodedata
from pathlib import Path
from collections import Counter
def admin(path):
    return {r[0]:r[1] for line in Path(path).read_text(encoding="utf-8").splitlines() if len(r:=line.split("\t"))>=2 and r[0].startswith("IN.")}
states=admin(sys.argv[2]); districts=admin(sys.argv[3])
types={"RSTN":"Railway station","AIRP":"Airport","AIRF":"Airfield","TMPL":"Temple","SHRN":"Shrine","FT":"Fort","MN":"Monument","MUS":"Museum","PRK":"Park","LK":"Lake","FLLS":"Waterfall","BCH":"Beach","RUIN":"Historic ruins","HSP":"Hospital","MALL":"Shopping centre"}
def normalize(value):
    return " ".join("".join(c for c in unicodedata.normalize("NFKD",value) if not unicodedata.category(c).startswith("M")).lower().split())
rows=[]
with zipfile.ZipFile(sys.argv[1]) as z, z.open("IN.txt") as file:
    for line in file:
        r=line.decode("utf-8").rstrip("\n").split("\t")
        if len(r)!=19 or r[8]!="IN": continue
        ident,name,ascii_name,aliases,lat,lon,cls,code=r[:8]
        pop=int(r[14] or 0)
        if cls=="P" and (pop>=1000 or code.startswith("PPLA") or code=="PPLC"): kind="City" if pop>=100000 or code=="PPLC" else "Town / village"
        elif code in types:kind=types[code]
        else:continue
        region=states.get("IN."+r[10],"India")
        district=districts.get("IN."+r[10]+"."+r[11],"")
        variants=[a for a in dict.fromkeys([ascii_name,*aliases.split(",")]) if a and a.casefold()!=name.casefold() and len(a)<=70 and re.fullmatch(r"[\w .’'()\-]+",a)][:16]
        names=list(dict.fromkeys(normalize(v) for v in [name,*variants] if v))
        rows.append([int(ident),name,round(float(lat),5),round(float(lon),5),kind,region,district,pop,names,normalize(kind+" "+region+" "+district)])
rows.sort(key=lambda x:(-x[7],x[0]))
out=Path(__file__).resolve().parents[1]/"src/data/geonamesIndia.json"
out.write_text(json.dumps(rows,ensure_ascii=False,separators=(",",":")),encoding="utf-8")
print(len(rows),"records",out.stat().st_size,"bytes",Counter(row[4] for row in rows))

cities=[[r[0],r[1],r[2],r[3],r[5],r[7]] for r in rows if r[4]=="City"]
out.with_name("geonamesCities.json").write_text(json.dumps(cities,ensure_ascii=False,separators=(",",":")),encoding="utf-8")
