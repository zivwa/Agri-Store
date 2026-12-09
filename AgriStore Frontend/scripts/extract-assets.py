from PIL import Image
from pathlib import Path
source = Path('C:/Users/vamsh/Downloads')
out = Path(__file__).resolve().parents[1] / 'public' / 'assets'
out.mkdir(parents=True, exist_ok=True)
def ref(n):
    return Image.open(source / ('WhatsApp Image 2026-12-02 at 12.20.26' + (f' ({n})' if n else '') + '.jpeg'))
def crop(n, name, box):
    ref(n).crop(box).save(out / (name + '.webp'), 'WEBP', quality=94)
crop(4,'home-hero',(15,151,1183,346))
crop(2,'fertilizer-hero',(22,147,1426,278))
crop(3,'catalog-hero',(0,148,1536,344))
crop(1,'cart-hero',(0,152,1536,298))
crop(4,'logo-leaf',(20,37,80,85))
crop(4,'footer-leaf',(38,1140,89,1184))
crop(4,'expert-banner',(15,1009,723,1118))
crop(4,'app-banner',(730,1009,1188,1118))
crop(3,'advice-banner',(305,898,1515,1016))
crop(1,'trust-banner',(30,855,939,1005))
crop(0,'product-hero',(142,198,534,585))
crop(0,'farmer',(920,185,1078,405))
crop(0,'why-buy',(1095,348,1500,510))
crop(0,'expert-card',(1095,523,1500,650))
crop(0,'farm-illustration',(1064,672,1500,814))
for name,box in {'front':(44,204,123,282),'back':(44,294,123,369),'granules':(43,380,124,443),'application':(44,454,124,515),'video':(44,527,124,589)}.items(): crop(0,'npk-'+name,box)
for name,box in {'npk':(316,508,418,646),'maize':(558,509,647,646),'mancozeb':(794,507,882,646),'imidacloprid':(1031,508,1095,646),'bio':(1268,507,1374,646),'paddy':(319,727,415,857)}.items(): crop(3,'tall-'+name,box)
for name,box in {'seeds':(62,101,101,138),'fertilizers':(213,100,249,138),'pesticides':(385,101,418,138),'fungicides':(545,100,583,137),'herbicides':(710,100,751,139),'crop-nutrition':(881,100,919,139),'farm-tools':(1052,101,1098,138),'irrigation':(1220,99,1253,139),'organic-inputs':(1358,102,1400,139)}.items(): crop(3,'nav-'+name,box)
crop(4,'nav-crop-kits',(1027,103,1056,133))
crop(5,'pest-banner',(20,12,1420,322))
crop(6,'crop-kit-banner',(18,14,1417,167))
crop(6,'growth-stages',(30,18,780,159))
for name,box in {'npk':(313,380,507,503),'maize':(545,380,730,503),'mancozeb':(761,375,948,502),'imidacloprid':(980,376,1170,503),'bio':(1201,380,1400,502),'paddy':(313,646,507,752),'dap':(545,647,730,753),'zinc':(761,644,948,753),'vermicompost':(980,646,1170,752),'nutrition-kit':(1201,646,1403,753)}.items(): crop(2,name,box)
for name,box in {'sprayer':(551,722,658,856),'shears':(784,724,894,850),'drip':(1024,735,1140,850),'tiller':(1260,720,1396,849)}.items(): crop(3,name,box)
for name,box in {'paddy-crop':(19,232,202,361),'maize-crop':(222,232,405,361),'cotton-crop':(423,232,607,361),'chilli-crop':(626,232,810,361),'tomato-crop':(828,232,1013,361),'groundnut-crop':(1031,232,1214,361),'sugarcane-crop':(1233,232,1415,361)}.items(): crop(6,name,box)
for i,name in enumerate(['seeds','fertilizers','pesticides','fungicides','herbicides','crop-nutrition','farm-tools','irrigation','organic-inputs','crop-kits']):
    x = [14,132,250,367,484,601,719,837,954,1072][i]
    crop(4,'category-'+name,(x+8,516,x+103,577))
for i,name in enumerate(['bayer','upl','syngenta','fmc','pi','iffco','coromandel','rallis','sumitomo','tata']):
    x = [15,134,251,369,486,605,723,840,958,1076][i]
    crop(4,'brand-'+name,(x+7,660,x+105,720))
for i,name in enumerate(['deals','seasonal','kits','brands']):
    x = [14,308,603,895][i]
    crop(4,'promo-'+name,(x,356,x+288,461))
# Trim source badge and wishlist fragments from the edge of catalog photos.
for name in ['npk','maize','mancozeb','imidacloprid','bio','paddy','dap','zinc','vermicompost','nutrition-kit']:
    image = Image.open(out / (name+'.webp'))
    image.crop((0,9,image.width,image.height)).save(out / (name+'.webp'),'WEBP',quality=94)
for name in ['dap','zinc','vermicompost','nutrition-kit','sprayer','shears','drip','tiller','category-herbicides']:
    Image.open(out / (name+'.webp')).save(out / ('tall-'+name+'.webp'),'WEBP',quality=94)
print('Extracted',len(list(out.glob('*.webp'))),'reference assets')
