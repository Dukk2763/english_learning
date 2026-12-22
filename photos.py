import requests,concurrent.futures
from pathlib import Path
links=["https://www.pexels.com/photo/person-riding-bicycle-on-city-street-4572198/","https://www.pexels.com/photo/a-book-and-a-cup-of-coffee-on-the-table-18274978/","https://www.pexels.com/photo/boats-in-a-harbor-15601941/","https://www.pexels.com/photo/waiter-serves-coffee-on-table-4920856/","https://www.pexels.com/photo/passengers-on-railway-station-in-asia-4330937/","https://www.pexels.com/photo/chef-cooking-in-the-kitchen-2544829/","https://www.pexels.com/photo/people-at-a-meeting-in-the-office-4623489/","https://www.pexels.com/photo/happy-woman-grocery-shopping-in-supermarket-4971909/","https://www.pexels.com/photo/airplane-at-airport-11089180/","https://www.pexels.com/photo/person-writing-on-a-notepad-with-a-pen-8837241/","https://www.pexels.com/photo/boxes-on-shelves-inside-a-warehouse-5156696/","https://www.pexels.com/photo/a-man-repairing-a-vehicle-8985614/"]
Path('photos').mkdir(exist_ok=True)
def fetch(pair):
 i,url=pair
 n=url.split('-')[-1].strip('/')
 out=Path(f'photos/{i}.jpg')
 if out.exists():return
 try:
  resp=requests.get(f'https://images.pexels.com/photos/{n}/pexels-photo-{n}.jpeg?auto=compress&cs=tinysrgb&w=720',timeout=15)
  if resp.content.startswith(b'\xff\xd8'):out.write_bytes(resp.content)
  print(i,resp.status_code,len(resp.content))
 except Exception as e:print(str(e)[:150])
with concurrent.futures.ThreadPoolExecutor(5) as pool:list(pool.map(fetch,enumerate(links)))
