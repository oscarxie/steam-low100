"""Refresh Steam China quotes, details and artwork without overwriting the curated archive."""
from pathlib import Path
import time, json, io, argparse
from datetime import datetime, timedelta, timezone
import requests
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
CACHE = ROOT / '.cache'
DATA = ROOT / 'src/games.json'
IMAGES = ROOT / 'public/img'
ZONE = timezone(timedelta(hours=8))
for folder in (CACHE, IMAGES):
    folder.mkdir(exist_ok=True, parents=True)

def get(url):
    for count in range(3):
        try:
            res = requests.get(url, timeout=18)
            res.raise_for_status()
            return res
        except requests.RequestException as error:
            if count == 2 or getattr(error.response, 'status_code', None) in (403,404):
                raise
            time.sleep(5*(count+1))

def store(app, force=False):
    file = CACHE / f'store{app}.json'
    if not file.exists() or force:
        url = f'https://store.steampowered.com/api/appdetails?appids={app}&cc=cn&l=schinese'
        data = get(url).json()[str(app)]['data']
        price = data['price_overview']
        assert price['currency']=='CNY' and data['type']=='game' and price['final']>0
        data['checked'] = datetime.now(ZONE).isoformat(timespec='minutes')
        file.write_text(json.dumps(data), encoding='utf8')
    return json.loads(file.read_text(encoding='utf8'))

def picture(url, filename, width, force=False):
    dest = IMAGES / (filename+'.webp')
    if force or not dest.exists():
        image = Image.open(io.BytesIO(get(url).content))
        image.thumbnail((width, width), Image.Resampling.LANCZOS)
        image.convert('RGB').save(dest, quality=88, method=5)

def apply_price(game, price, checked):
    original, current, discount = price['initial'], price['final'], price['discount_percent']
    if (price['currency'] != 'CNY' or not 0 < current <= original or not 0 <= discount < 100
            or abs(original * (100 - discount) - current * 100) >= 100):
        raise ValueError(f"Invalid Steam China price for {game['id']}: {price}")
    previous_day = game['checked'][:10]
    if checked < game['checked'] or game['history'][-1]['day'] >= previous_day:
        raise ValueError(f"Out-of-order prices for {game['id']}")
    if previous_day < checked[:10]:
        game['history'].append({'day': previous_day, 'price': game['price']})
    game.update(price=current, original=original, discount=discount, checked=checked)

def refresh_prices(games):
    for start in range(0, len(games), 20):
        batch = games[start:start+20]
        ids = ','.join(str(game['id']) for game in batch)
        url = f'https://store.steampowered.com/api/appdetails?appids={ids}&cc=cn&l=schinese&filters=price_overview'
        quotes = get(url).json()
        checked = datetime.now(ZONE).isoformat(timespec='minutes')
        for game in batch:
            quote = quotes[str(game['id'])]
            if not quote['success']:
                raise ValueError(f"Missing Steam China price for {game['id']}")
            apply_price(game, quote['data']['price_overview'], checked)
        print(f"{checked}  {start + len(batch)}/{len(games)} CNY prices verified", flush=True)

def refresh(game, media=False):
    app = game['id']
    d = store(app, True)
    apply_price(game, d['price_overview'], d['checked'])
    try:
        url = f'https://anyoneplaying.com/api/v1/games/{app}?locale=zh-Hans&storeCountry=CN'
        reviews = get(url).json()['data']['reviews']
        if (reviews['reviewLanguage'] == 'all' and reviews['purchaseType'] == 'steam'
                and reviews['total'] and reviews['positiveRatio'] is not None):
            game.update(total=reviews['total'], score=round(100*reviews['positiveRatio']))
    except (requests.RequestException, ValueError, KeyError, TypeError) as error:
        print('Keeping previous reviews for', app, error)
    if media:
        picture(d['header_image'],str(app),720,True)
    time.sleep(1.7)
    return game

def save(games):
    assert len(games)==len(set(g['id'] for g in games))==100
    tmp = DATA.with_suffix('.tmp')
    tmp.write_text(json.dumps(games,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
    tmp.replace(DATA)

if __name__=='__main__':
    parser=argparse.ArgumentParser()
    mode=parser.add_mutually_exclusive_group()
    mode.add_argument('--media',action='store_true',help='also refresh card art')
    mode.add_argument('--prices-only',action='store_true',help='batch update Steam China prices only')
    parser.add_argument('--id',type=int,help='refresh one AppID')
    args=parser.parse_args()
    games=json.loads(DATA.read_text(encoding='utf8'))
    selected=[g for g in games if args.id is None or g['id']==args.id]
    if not selected:
        parser.error('Unknown AppID')
    if args.prices_only:
        refresh_prices(selected)
    else:
        for g in selected:
            print(g['name'],flush=True)
            refresh(g,args.media)
    for g in selected:
        if g['price']<g['low']:
            print('New lower quote. Recheck the dated SteamDB reference for',g['id'])
    save(games)
