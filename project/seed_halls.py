import os
from pymongo import MongoClient

DEFAULT_MONGODB_URI = (
    "mongodb+srv://yokoamba:<db_password>@cluster0.mitlw.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0"
)
MONGODB_URI = os.environ.get('MONGODB_URI', DEFAULT_MONGODB_URI)
if '/?' in MONGODB_URI:
    MONGODB_URI = MONGODB_URI.replace('/?', '/galaxy_hall?')
if not MONGODB_URI or '<db_password>' in MONGODB_URI:
    print('Set MONGODB_URI environment variable with your real credentials before running this script.')
    exit(1)

client = MongoClient(MONGODB_URI)
db = client.get_default_database()
halls = db.get_collection('halls')

sample = [
    {'name':'Galaxy Grand', 'capacity':500, 'price':'15.000.000', 'status':'Available'},
    {'name':'Nebula Ballroom', 'capacity':300, 'price':'9.000.000', 'status':'Available'},
    {'name':'Stellar Lounge', 'capacity':120, 'price':'4.500.000', 'status':'Available'},
]

res = halls.insert_many(sample)
print('Inserted halls:', res.inserted_ids)
