"""Turns the raw downloads in tools/raw/v3 into the small files the site loads from public/atlas.
Sources are listed in the README. Run from tools/raw/v3: python ../../atlas/shape.py [step...]"""
import csv,glob,html,json,math,os,pickle,re,sys,collections
sys.path.insert(0,os.getcwd())
from shapely.geometry import shape,Point,LineString,MultiLineString,box,mapping
from shapely.strtree import STRtree
from shapely.ops import linemerge,unary_union
from geo3 import proj,path,pj
import tab
OUT='../../../public/atlas/'
def save(n,o):
    p=OUT+n; os.makedirs(os.path.dirname(p),exist_ok=True)
    json.dump(o,open(p,'w',encoding='utf8'),ensure_ascii=False,separators=(',',':')); print(n,os.path.getsize(p)//1024,'KB')
NAMES=json.load(open('../../../src/data/content.json',encoding='utf8'))
CODE={v['name'].lower():k for k,v in NAMES.items()}
CODE.update({'andaman & nicobar islands':'AN','andaman and nicobar':'AN','andaman & nicobar':'AN','ladakh':'LA','jammu & kashmir':'JK','orissa':'OR','odisha':'OR','uttaranchal':'UT','pondicherry':'PY','puducherry':'PY','nct of delhi':'DL','nct delhi':'DL','new delhi':'DL','dadra and nagar haveli and daman and diu':'DN','dadra & nagar haveli and daman & diu':'DN','dadra nagar haveli and daman and diu':'DN','dadra and nagar haveli':'DN','daman and diu':'DD','kerala':'KL','keralam':'KL','tamil nadu':'TN','telengana':'TG','telangana':'TG','chhattisgarh':'CT','chattisgarh':'CT','jammu and kashmir':'JK','national capital territory of delhi':'DL','madras':'TN','west bengal':'WB'})
ALL=sorted(CODE,key=len,reverse=True)
def code(s): return CODE.get(re.sub(r'\[.*?\]|\(.*?\)|†|‡|\*','',s).strip().lower())
def codes(s):
    s=s.lower(); out=[]
    for n in ALL:
        if n in s: 
            s=s.replace(n,' ')
            if CODE[n] not in out: out.append(CODE[n])
    return out
num=lambda s:(lambda m:float(m.group().replace(',','')) if m else None)(re.search(r'-?\d[\d,]*\.?\d*',s or ''))
cl=lambda s:re.sub(r'\s*\[[^\]]{1,40}\]','',s or '').replace(' ; ',', ').strip(' ;,')
S={}
def step(f): S[f.__name__]=f; return f

@step
def places():
    D,U=pickle.load(open('geo.pkl','rb')); cs=list(U); tree=STRtree([U[c] for c in cs])
    def where(x,y):
        p=Point(x,y)
        for i in tree.query(p,'within') if False else tree.query(p):
            if U[cs[i]].covers(p): return cs[i]
        i=tree.nearest(p); return cs[i] if U[cs[i]].distance(p)<1.2 else None
    K=[('tiger','Tiger reserve',['tiger']),('park','National park',['park']),('sanctuary','Wildlife sanctuary',['protected2','sanctuary']),('fort','Fort',['fort']),('palace','Palace',['palace']),('tomb','Tomb',['tomb']),('stepwell','Stepwell',['stepwell']),('stupa','Stupa or Buddhist monastery',['stupa','monastery','buddhist']),('jain','Jain temple',['jain']),('gurdwara','Gurdwara',['gurdwara']),('mosque','Mosque',['mosque']),('church','Church',['church']),('cave','Cave',['cave']),('temple','Temple',['temple']),('battle','Battlefield',['battle']),('site','Archaeological site',['archaeo']),('monument','Protected monument',['asi','minar','column']),('museum','Museum',['museum','library']),('garden','Garden or zoo',['garden','botanic','zoo']),('waterfall','Waterfall',['waterfall']),('beach','Beach',['beach']),('lake','Lake',['lake','reservoir']),('river','River',['river']),('dam','Dam',['dam']),('glacier','Glacier',['glacier']),('pass','Mountain pass',['pass']),('peak','Mountain or hill',['mountain','hill','range','valley']),('forest','Forest',['forest']),('island','Island',['island']),('hill','Hill station',['hillstation']),('airport','Airport',['airport']),('port','Port',['port']),('lighthouse','Lighthouse',['lighthouse']),('station','Railway station',['station']),('bridge','Bridge',['bridge']),('power','Power station',['power']),('mine','Mine',['mine']),('stadium','Stadium',['stadium']),('university','University or college',['university']),('hospital','Hospital',['hospital']),('market','Market',['market']),('city','City',['city']),('town','Town',['town'])]
    seen=set(); by=collections.defaultdict(list); top=collections.defaultdict(list); n=collections.Counter(); taken=set()
    for k,(kid,label,files) in enumerate(K):
        for f in files:
            rows={}
            for r in json.load(open(f'wd/{f}.json',encoding='utf8')):
                q=int(r['i'].split('/Q')[1])
                o=rows.setdefault(q,r)
                if 'a' in r and 'a' not in o: o['a']=r['a']
            for q,r in rows.items():
                if q in seen: continue
                m=re.match(r'Point\((\S+) (\S+)\)',r['c'])
                if not m: continue
                lon,lat=float(m[1]),float(m[2]); x,y=pj(lon,lat); c=where(x,y)
                if not c: continue
                if kid in('university',) and int(r['n'])<1: continue
                seen.add(q); d=re.sub(r'(,|\s+in)\s+India$','',r.get('d','')).strip(); d=d[:1].upper()+d[1:]
                if len(d)>110: d=d[:107].rsplit(' ',1)[0]+'…'
                e=0
                if kid in('peak','pass','glacier','hill') and 'a' in r:
                    try: e=round(float(r['a'])); e=e if 0<e<8600 else 0
                    except: pass
                elif 'y' in r and re.match(r'-?\d{4}',r['y']): e=int(re.match(r'-?\d+',r['y']).group())
                row=[k,r['l'],d,round(x,1),round(y,1),int(r['n']),q]+([e] if e else [])
                by[c].append(row); n[kid]+=1; top[kid].append((int(r['n']),c,row))
    for c in sorted(U): by[c].sort(key=lambda r:-r[5]); save(f'places/{c}.json',by[c])
    vil=collections.defaultdict(dict)
    for r in json.load(open('wd/village.json',encoding='utf8')):
        q=int(r['i'].split('/Q')[1])
        if q in seen: continue
        m=re.match(r'Point\((\S+) (\S+)\)',r['c'])
        if not m: continue
        x,y=pj(float(m[1]),float(m[2])); c=where(x,y)
        if c: vil[c][q]=[r['l'],round(x,1),round(y,1)]
    tv=0
    for c in sorted(U): v=sorted(vil[c].values()); tv+=len(v); save(f'villages/{c}.json',v)
    n['village']=tv
    T={k:[[c]+r for s,c,r in sorted(v,key=lambda t:-t[0])[:260 if k in('park','tiger','sanctuary','peak','river','dam','fort','temple') else 150]] for k,v in top.items()}
    save('top.json',{'kinds':[[a,b,n[a]] for a,b,_ in K],'villages':tv,'top':T}); print(sum(n.values()),n)

@step
def rivers():
    B=box(66,6,98,37.4); out=collections.defaultdict(list)
    for f in json.load(open('rivers.json'))['features']:
        if not f['geometry']: continue
        g=shape(f['geometry'])
        if not g.intersects(B): continue
        g=g.intersection(B); n=f['properties'].get('name_en') or f['properties'].get('name')
        if not n: continue
        out[n].append((g,f['properties'].get('scalerank',9)))
    R=[]
    for n,l in out.items():
        parts=[]
        for g,_ in l: parts+=[p for p in getattr(g,'geoms',[g]) if p.geom_type=='LineString']
        m=linemerge(MultiLineString(parts)) if len(parts)>1 else parts[0]
        n={'Godävari':'Godavari','Mahäna Nadï':'Mahanadi','Cauvery':'Kaveri','Ghäghara':'Ghaghara','Sapt':'Kosi','Dihang':'Siang','Tista':'Teesta','Luhit':'Lohit','Mamas':'Manas','Balak':'Barak','Dibang':'Dibang','Damqogkanbab':'Yarlung Tsangpo','Shiquan':'Indus','Kolidam':'Kollidam','Ganges':'Ganga'}.get(n,n)
        ls=[[[round(a,1) for a in pj(*c[:2])] for c in p.simplify(.02).coords] for p in getattr(m,'geoms',[m]) if p.length>.15]
        if ls: R.append([n,min(s for _,s in l),ls])
    R.sort(key=lambda r:r[1]); print([r[0] for r in R]); save('rivers.json',R)

@step
def rail():
    D,U=pickle.load(open('geo.pkl','rb')); land=unary_union([g.buffer(.1) for g in U.values()]).buffer(.6); L=[]
    for f in json.load(open('rail.json'))['features']:
        if not f['geometry']: continue
        g=shape(f['geometry'])
        x0,y0,x1,y1=g.bounds
        if x1<68 or x0>98 or y1<6 or y0>37: continue
        g=proj(g).intersection(land); L+=[p for p in getattr(g,'geoms',[g]) if p.geom_type=='LineString' and not p.is_empty]
    m=linemerge(MultiLineString(L)); P=[[round(v,1) for c in p.simplify(.25).coords for v in c] for p in m.geoms if p.length>.8]; print(len(L),len(P)); save('rail.json',P)

@step
def rain():
    P={}
    for f in glob.glob('rain/*.json'):
        for q in json.load(open(f))['features']:
            x,y=q['geometry']['coordinates'][:2]; v=q['properties']['parameter']['PRECTOTCORR']; P[(y,x)]=v
    la=sorted({a for a,b in P}); lo=sorted({b for a,b in P}); print(len(la),len(lo),la[:3],lo[:4],la[-1],lo[-1])
    M=['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC']; dm=[31,28,31,30,31,30,31,31,30,31,30,31]
    save('rain.json',{'lat':la,'lon':lo,'mm':[[round(P[(a,b)][m]*dm[i]) if (a,b) in P and P[(a,b)][m]>-900 else 0 for a in la for b in lo] for i,m in enumerate(M)]})
    Y=collections.defaultdict(dict)
    for r in csv.DictReader(open('rainfall.csv',encoding='utf8')):
        n=r['SUBDIVISION'].strip().title().replace('&','and').replace('Matathwada','Marathwada').replace('Orissa','Odisha').replace('Naga Mani Mizo Tripura','Nagaland, Manipur, Mizoram and Tripura')
        try: Y[n][int(r['YEAR'])]=[round(float(r['Jun-Sep'])),round(float(r['ANNUAL']))]
        except: pass
    save('rainyears.json',{n:[[v.get(y,[None,None])[0] for y in range(1901,2016)],[v.get(y,[None,None])[1] for y in range(1901,2016)]] for n,v in Y.items()})

@step
def shakes():
    q=json.load(open('quakes.json'))['features']; import datetime
    D,U=pickle.load(open('geo.pkl','rb')); land=unary_union([g.buffer(.1) for g in U.values()]).buffer(50)
    out=[]
    for f in q:
        p=f['properties']; x,y,z=f['geometry']['coordinates']; X,Y=pj(x,y)
        if p['mag']<6 or not land.covers(Point(X,Y)): continue
        d=datetime.datetime(1970,1,1)+datetime.timedelta(milliseconds=p['time'])
        out.append([d.strftime('%Y-%m-%d'),round(X,1),round(Y,1),round(p['mag'],1),round(z or 0),p['place']])
    W=[]
    for r in tab.tables('List_of_earthquakes_in_India')[0][2][1:]:
        if len(r[0])>30: continue
        W.append([cl(r[0]),cl(r[1]),num(r[2]),cl(r[4]),cl(r[6])[:160]])
    save('quakes.json',{'usgs':sorted(out),'felt':W})
    # storms
    T=collections.OrderedDict()
    with open('ibtracs.csv',encoding='utf8') as fh:
        rd=csv.DictReader(fh); next(rd)
        for r in rd:
            if r['TRACK_TYPE'] not in('main','MAIN'): continue
            t=T.setdefault(r['SID'],{'y':int(r['SEASON']),'d':r['ISO_TIME'][5:10],'n':r['NAME'],'p':[],'w':0})
            t['p'].append((float(r['LON']),float(r['LAT'])))
            for k in('WMO_WIND','USA_WIND','NEWDELHI_WIND'):
                v=r.get(k,'').strip()
                if v: t['w']=max(t['w'],int(float(v)))
    ind=unary_union([g.buffer(.1) for c,g in U.items()]); S=[]
    for t in T.values():
        if len(t['p'])<2: continue
        l=proj(LineString(t['p']))
        if not l.intersects(ind): continue
        l=l.simplify(2.5); S.append([t['y'],t['d'],'' if t['n'] in('UNNAMED','NOT_NAMED','') else t['n'].title(),t['w'],[round(v) for c in l.coords for v in c]])
    print(len(T),len(S),S[0][:4],S[-1][:4]); save('storms.json',S)

@step
def plates():
    out={}
    for t in range(0,201,10):
        F=[]
        for f in json.load(open(f'coast{t}.json'))['features']:
            g=shape(f['geometry']).buffer(0)
            if g.is_empty or g.area<3: continue
            g=g.intersection(box(-30,-80,150,70)).simplify(.7)
            for q in getattr(g,'geoms',[g]):
                if q.geom_type=='Polygon' and q.area>3: F.append([round(v,1) for c in q.exterior.coords for v in c])
        out[t]=F
    save('plates.json',{'land':out,'india':json.load(open('india_plate.json'))})

@step
def politics():
    # SP meant the Socialist Party until the 1970s, and the Samajwadi Party since 1992.
    sp=lambda r:{**r,'party':'SOC'} if r['party']=='SP' and int(r['year'])<1990 else r
    num2=lambda v:int(float(v or 0))
    st=list(map(sp,csv.DictReader(open('elec/data/state_party_trends.csv',encoding='utf8')))); su={(r['year'],r['state']):r for r in csv.DictReader(open('elec/data/state_summary.csv',encoding='utf8'))}
    na=collections.defaultdict(list)
    for r in map(sp,csv.DictReader(open('elec/data/national_party_trends.csv',encoding='utf8'))): na[r['year']].append(r)
    names={}
    for f in ('parties.csv',):
        for r in csv.DictReader(open('elec/data/'+f,encoding='utf8')):
            if r['party'] not in names and r['name']: names[r['party']]=re.sub(r'\s+',' ',r['name']).strip()
    fam={}
    E={}
    used=set()
    for r in csv.DictReader(open('elec/data/election_summary.csv')):
        y=r['year']; P=sorted(na[y],key=lambda x:-num2(x['won'])); o={'seats':num2(r['seats']),'turnout':float(r['turnout']),'electors':num2(r['electors']),'candidates':num2(r['candidates']),'parties':[[x['party'],num2(x['won']),float(x['vote_share'] or 0)] for x in P if num2(x['won'])],'states':{}}
        used|={p[0] for p in o['parties']}
        E[y]=o
    G=collections.defaultdict(list)
    for r in st: G[(r['year'],r['state'])].append(r); fam[r['party']]=r['family']
    for (y,s),l in G.items():
        m=su.get((y,s))
        E[y]['states'][s]=[num2(l[0]['state_seats']),float(m['turnout'] or 0) if m else 0,[[x['party'],num2(x['won']),float(x['vote_share'] or 0)] for x in sorted(l,key=lambda x:(-num2(x['won']),-num2(x['votes']))) if num2(x['won'])]]
    A=[];tr=collections.defaultdict(list)
    for r in map(sp,csv.DictReader(open('elec/data/ae_party_trends.csv',encoding='utf8'))):
        fam.setdefault(r['party'],r['family'])
        if num2(r['won']): tr[(r['state'],r['year'])].append([r['party'],num2(r['won']),float(r['vote_share'] or 0)])
    for r in csv.DictReader(open('elec/data/ae_summary.csv',encoding='utf8')):
        P=sorted(tr[(r['state'],r['year'])],key=lambda x:-x[1])[:8]; used|={p[0] for p in P}
        A.append([r['state'],r['year'],num2(r['seats']),float(r['turnout'] or 0),P])
    for r in map(sp,csv.DictReader(open('elec/data/ae_party_trends.csv',encoding='utf8'))): pass
    save('elections.json',{'years':E,'assembly':A,'names':{p:{'AITC':'All India Trinamool Congress','AIFB':'All India Forward Bloc','BLD':'Janata Party (on the Bharatiya Lok Dal symbol)','IND':'Independents','BJP':'Bharatiya Janata Party','CPM':'Communist Party of India (Marxist)','CPI':'Communist Party of India','JNP':'Janata Party','DMK':'Dravida Munnetra Kazhagam','TDP':'Telugu Desam Party','SP':'Samajwadi Party','BSP':'Bahujan Samaj Party','BJS':'Bharatiya Jana Sangh','SHS':'Shiv Sena','INC(I)':'Indian National Congress (Indira)','IUML':'Indian Union Muslim League','SWA':'Swatantra Party','JD(S)':'Janata Dal (Secular)','AGP':'Asom Gana Parishad','GP':'Ganatantra Parishad','NPF':"Naga People's Front",'JNP(SC)':'Janata Party (Secular)','TVK':'Tamilaga Vettri Kazhagam','JP':'Janata Party','SOC':'Socialist Party','SOP':'Socialist Party','NC':'National Conference','PDF':"People's Democratic Front",'JNP(JP)':'Janata Party (JP)','AHL':'All Party Hill Leaders Conference','MAG':'Maharashtrawadi Gomantak Party','JNP(S)':'Janata Party (Secular)','MRP':"Manipur People's Party",'MPP':"Manipur People's Party",'BOPF':"Bodoland People's Front",'BHRS':'Bharat Rashtra Samithi','PPA':"People's Party of Arunachal",'NPC':'Naga People\'s Council','PPC':"People's Conference",'CON':'Congress','AIMIM':'All India Majlis-e-Ittehadul Muslimeen','JKPDP':"Jammu and Kashmir People's Democratic Party",'JKN':'Jammu and Kashmir National Conference','NDPP':'Nationalist Democratic Progressive Party','JS':'Jana Sangh','AINRC':'All India N.R. Congress','INC(U)':'Indian National Congress (Urs)'}.get(p) or names.get(p,p) for p in sorted(used)},'family':{p:fam.get(p,p) for p in sorted(used)}})
    ln=list(csv.DictReader(open('elec/data/lineage_events.csv',encoding='utf8'))); save('parties.json',[[r['year'],r['type'],r['text']] for r in ln])
    am=[[cl(r[0]),cl(r[1]),cl(r[3]),cl(r[4]),cl(r[5])] for r in tab.tables('List_of_amendments_of_the_Constitution_of_India')[0][2][1:]]; print(am[0],am[-1]); save('amendments.json',am)

@step
def leaders():
    def pick(f,i,n,a,b,party=None,ex=None):
        out=[]
        for r in tab.tables(f)[i][2][1:]:
            if len(r)<=max(n,a,b): continue
            nm=[x.strip() for x in r[n].split(' ; ') if x.strip(' ;')]; name=nm[0].strip(' ;') if nm else ''
            life=next((x for x in nm if re.search(r'\d{4}',x)),''); row=[re.sub(r'\[.*?\]|[†‡§]','',name).strip(),re.sub(r'[()]','',cl(life)),cl(r[a]).replace(',',''),cl(r[b]).replace(',',''),cl(r[party]) if party else '']+([cl(r[ex])[:260]] if ex else [])
            if len(row[2])>24 or 'Vacant' in row[0]: continue
            if not row[0] or not re.search(r'\d{4}',row[2]): continue
            if not out or out[-1][0]!=row[0] or out[-1][2]!=row[2]: out.append(row)
        return out
    L={'President':pick('List_of_presidents_of_India',0,1,2,3,7),'Prime minister':pick('List_of_prime_ministers_of_India',0,1,3,4,9),'Vice president':pick('List_of_vice_presidents_of_India',0,2,3,4,8),'Chief justice':pick('List_of_chief_justices_of_India',2,2,3,4),'Speaker of the Lok Sabha':pick('Speaker_of_the_Lok_Sabha',1,3,5,6,8),
     'Governor-General':[r for i in (0,1,2) for r in pick('List_of_governors_general_of_India',i,1,2,3,None,4)]}
    for k,v in L.items(): print(k,len(v),v[0],v[-1])
    save('leaders.json',L)

@step
def culture():
    g=[]
    for r in tab.tables('Geographical_indications_in_India')[0][2][1:]:
        c=codes(r[4]); 
        if not c: continue
        g.append([cl(r[2]),next((v for k,v in {'agri':'Farm','food':'Food','manu':'Made goods','natu':'Natural'}.items() if k in r[3].lower()),'Craft'),c,cl(r[5])[:4]])
    print(len(g),collections.Counter(x[1] for x in g)); save('gi.json',g)
    H=[]
    for i,t in ((0,'w'),(1,'t')):
        for r in tab.tables('List_of_World_Heritage_Sites_in_India')[i][2][1:]: H.append([t,cl(r[0]),codes(r[2]),cl(r[3])[:4],cl(r[5]),r[1][4:].split('?')[0] if r[1].startswith('IMG:') else ''])
    for r in tab.tables('List_of_Intangible_Cultural_Heritage_elements_in_India')[0][2][1:]: H.append(['i',cl(r[0]),codes(r[4]),cl(r[2])[:4],cl(r[5]),r[1][4:].split('?')[0] if r[1].startswith('IMG:') else ''])
    print(len(H),H[0]); save('heritage.json',H)
    t=tab.tables('List_of_Indian_folk_dances')[1][2]; save('dances.json',[[code(r[0]),[x.strip(' .') for x in re.split(r',|;',cl(r[1])) if x.strip(' .')],cl(r[2])] for r in t[1:] if code(r[0])])
    W={'tiger':[[cl(r[0]),r[1][:4],codes(r[3]),num(r[5]),num(r[8]),[round(v,1) for v in pj(*[float(v) for v in re.search(r'([\d.]+)°N ([\d.]+)°E',r[4]).groups()][::-1])] if re.search(r'([\d.]+)°N ([\d.]+)°E',r[4]) else None] for r in tab.tables('Tiger_reserves_of_India')[0][2][1:] if len(r)>8 and codes(r[3])],
       'ramsar':[[cl(r[1]),codes(r[2]),cl(r[3]),num(r[4]),cl(r[5])[:300]] for r in tab.tables('List_of_Ramsar_sites_in_India')[0][2][1:] if len(r)>5],
       'biosphere':[[cl(r[2]),codes(r[4]),r[1][:4],cl(r[6]),num(r[7])] for r in tab.tables('Biosphere_reserves_of_India')[1][2][1:] if len(r)>7],
       'sanctuaries':[[cl(q[0]),code(re.sub(r'.*Sanctuaries in ','',re.sub(r'\[.*','',cap))) or code(h),q[1][:4],num(q[2]),cl(q[3])] for h,cap,G in tab.tables('Wildlife_sanctuaries_of_India')[1:] for q in G[1:] if len(q)>3 and num(q[2]) is not None]}
    print({k:(len(v),v[0]) for k,v in W.items()}, sum(1 for s in W['sanctuaries'] if not s[1])); save('wild.json',W)
    T=tab.tables('List_of_languages_by_number_of_native_speakers_in_India'); L={}
    for r in T[1][2][1:]:
        if num(r[6]): L[cl(r[1])]=[num(r[2]),num(r[4]),num(r[6])]
    sch={cl(r[0]):[cl(r[3]),cl(r[4]),cl(r[2])] for r in tab.tables('Languages_with_official_recognition_in_India')[0][2][1:]}
    mt=[[cl(r[1]),num(r[2]),cl(r[4])] for r in T[3][2][1:]]
    small=[[cl(r[1]),num(r[2])] for r in T[2][2][1:]]
    off=[[code(r[0]),cl(r[1]),cl(r[2])] for i in(1,2) for r in tab.tables('Languages_with_official_recognition_in_India')[i][2][1:] if code(r[0])]
    art={}
    for f in glob.glob('u_*.xml'):
        x=open(f,encoding='utf8').read(); m=re.search(r'<article number="1">(.*?)</article>',x,re.S)
        if m: art[f[2:-4]]=[re.sub(r'\s+',' ',p) for p in re.findall(r'<para>(.*?)</para>',m[1],re.S)][0]
    print(len(L),len(sch),len(mt),sch.keys(),art.keys()); save('languages.json',{'speakers':L,'scheduled':sch,'tongues':mt,'small':small,'official':off,'article':art})

@step
def districts():
    D,U=pickle.load(open('geo.pkl','rb')); info={}
    norm=lambda s:re.sub(r'[^a-z]','',re.sub(r'\b(district|city|the|and)\b','',re.sub(r'[üũ]','u',s.lower())))
    for h,c,G in tab.tables('List_of_districts_in_India')[2:]:
        k=re.search(r'\((\w\w)\)',h); k=k[1] if k else ''; k={'CG':'CT','OD':'OR','UK':'UT'}.get(k,k)
        for r in G[1:]:
            if len(r)<7: continue
            kk=k
            if k=='DD': kk='DN' if 'Nagar' in r[2] else 'DD'
            info[(kk,norm(r[2]))]=[cl(r[2]),cl(r[3]),num(r[4]),num(r[5])]
    import difflib; out={}; miss=0; used=set()
    AL={'ahilyanagar':'ahmednagar','baleshwar':'balasore','chhatrapatisambhajinagar':'aurangabad','dharashiv':'osmanabad','mysuru':'mysore','narmadapuram':'hoshangabad','santravidasnagar':'bhadohi','vijayapura':'bijapur','coorg':'kodagu','shimoga':'shivamogga','tumakuru':'tumkur','ysrkadapa':'kadapa','zunheboto':'zunheboto','saiha':'siaha','meluri':'meluri'}
    for p,g in sorted(D,key=lambda t:t[0]['n']):
        if p['n'].startswith('rest-'): continue
        n=norm(p['n']); keys=[b for a,b in info if a==p['c']]
        q=n if n in keys else next((b for b in keys if AL.get(n)==b),None) or next((b for b in keys if len(n)>4 and (n in b or b in n) and (p['c'],b) not in used),None) or (difflib.get_close_matches(n,[b for b in keys if (p['c'],b) not in used],1,.72) or [None])[0]
        i=info.get((p['c'],q)) if q else None
        if i: used.add((p['c'],q))
        else: miss+=1; print('no info',p)
        c=g.representative_point(); small=g.area<30
        out.setdefault(p['c'],[]).append([i[0] if i else p['n'],i[1] if i else '',i[2] if i else None,i[3] if i else None,path(g,.05 if not small else 0,2 if small else 1),round(c.x,1),round(c.y,1)])
    print('missing',miss,'unused',[k for k in info if k not in used]); 
    for c,v in out.items(): save(f'districts/{c}.json',v)

@step
def facts():
    F={c:{} for c in [*NAMES,'LA']}
    def put(c,k,v):
        if c and v: F[c][k]=v
        if c=='DN' and v and k not in('animal',): F['DD'].setdefault(k,v)
    for i in(0,1):
        for r in tab.tables('States_and_union_territories_of_India')[i][2][1:]:
            c=code(r[0]); put(c,'zone',cl(r[3])); put(c,'formed',cl(r[6])); put(c,'area',num(r[8])); put(c,'largest',cl(r[5])); put(c,'official',cl(r[9])); put(c,'also',cl(r[10])); put(c,'kind','State' if i==0 else 'Union territory'); put(c,'plate',cl(r[2])); put(c,'pop11',num(r[7]))
    for k,f in (('animal','animals'),('bird','birds'),('flower','flowers'),('tree','trees')):
        for i in(0,1):
            for r in tab.tables(f'List_of_Indian_state_{f}')[i][2][1:]:
                if len(r)>2: put(code(r[0]),k,[cl(r[1]),cl(r[2])])
    for i in(0,1):
        for r in tab.tables('List_of_Indian_state_days')[i][2][1:]: put(code(r[0]),'day',[cl(r[1]),cl(r[2])])
    G=tab.tables('List_of_Indian_states_and_union_territories_by_GDP_per_capita')
    for r in G[0][2][1:]: put(code(r[1]),'percap',[num(r[2]),num(r[4])])
    ys=[int(y[:4]) for y in G[1][2][0][2:]]
    for r in G[1][2][1:]: put(code(r[1]),'income',{y:num(v) for y,v in zip(ys,r[2:]) if num(v)})
    for r in tab.tables('State_Legislative_Assemblies_of_India')[0][2][1:]: put(code(r[0]),'assembly',num(r[2]))
    for r in tab.tables('Forest_cover_by_state_in_India')[1][2][1:]: put(code(r[0]),'forest',[num(r[6]),num(r[7])])
    for r in tab.tables('List_of_current_Indian_chief_ministers')[1][2][1:]: put(code(r[0]),'cm',[cl(r[3]),cl(r[4]).split(',')[0].split(' (')[0],cl(r[5])])
    e=json.load(open(OUT+'elections.json',encoding='utf8'))['years']['2024']['states']
    for s,v in e.items(): put(code(s),'mps',v[0])
    for c in F:
        d=OUT+f'districts/{c}.json'
        if os.path.exists(d): F[c]['districts']=len(json.load(open(d,encoding='utf8')))
    F['DN']['mps']=F['DD']['mps']=1
    for c in F: print(c,F[c].get('cm'),F[c].get('percap'),F[c].get('assembly'),F[c].get('mps'),F[c].get('formed'),F[c].get('animal'),F[c].get('districts'))
    json.dump(F,open('../../../src/data/facts.json','w',encoding='utf8'),ensure_ascii=False,separators=(',',':'))
for s in (sys.argv[1:] or S): print('==',s); S[s]()
