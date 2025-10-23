import os
from dotenv import load_dotenv
from flask import Flask, render_template, request, jsonify, redirect, url_for, session
from pymongo import MongoClient
from bson.objectid import ObjectId

app = Flask(__name__)
# Load .env if present
load_dotenv()
app.secret_key = os.environ.get('FLASK_SECRET', 'dev-secret')

DEFAULT_MONGODB_URI = (
    "mongodb+srv://yokoamba:jodi@cluster0.mitlw.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0"
)
MONGODB_URI = os.environ.get('MONGODB_URI', DEFAULT_MONGODB_URI)
if '/?' in MONGODB_URI:
    MONGODB_URI = MONGODB_URI.replace('/?', '/galaxy_hall?')

if not MONGODB_URI or '<db_password>' in MONGODB_URI:
    print('Warning: MONGODB_URI not set or contains placeholder password. Set MONGODB_URI environment variable with real credentials.')
else:
    client = MongoClient(MONGODB_URI)
    db = client.get_default_database()
    halls_col = db.get_collection('halls')
    orders_col = db.get_collection('orders')


def get_db_collections():
    if not MONGODB_URI:
        raise RuntimeError('MONGODB_URI not configured')
    return halls_col, orders_col


@app.route('/')
def index():
    return render_template('index.html')


@app.route('/order')
def order():
    return render_template('order.html')


@app.route('/admin')
def admin():
    return render_template('admin.html')


# REST API for halls
@app.route('/api/halls', methods=['GET'])
def api_get_halls():
    halls_col, _ = get_db_collections()
    halls = []
    for h in halls_col.find():
        h['_id'] = str(h['_id'])
        halls.append(h)
    return jsonify(halls)


# REST API for orders
@app.route('/api/orders', methods=['GET', 'POST'])
def api_orders():
    halls_col, orders_col = get_db_collections()
    if request.method == 'GET':
        orders = []
        for o in orders_col.find().sort('date', -1):
            o['_id'] = str(o['_id'])
            orders.append(o)
        return jsonify(orders)

    data = request.json or request.form.to_dict()
    # Basic sanitization and conversion
    order_doc = {
        'name': data.get('name'),
        'email': data.get('email'),
        'phone': data.get('phone'),
        'hall_id': data.get('hall_id'),
        'hall_name': data.get('hall_name'),
        'date': data.get('date'),
        'duration': data.get('duration'),
        'status': 'Pending'
    }
    res = orders_col.insert_one(order_doc)
    order_doc['_id'] = str(res.inserted_id)
    return jsonify({'success': True, 'order': order_doc}), 201


@app.route('/api/orders/<order_id>', methods=['PUT', 'DELETE'])
def api_order_modify(order_id):
    _, orders_col = get_db_collections()
    if request.method == 'DELETE':
        res = orders_col.delete_one({'_id': ObjectId(order_id)})
        return jsonify({'deleted_count': res.deleted_count})

    data = request.json or {}
    update = {}
    if 'status' in data:
        update['status'] = data['status']
    if 'name' in data:
        update['name'] = data['name']
    if update:
        res = orders_col.update_one({'_id': ObjectId(order_id)}, {'$set': update})
        return jsonify({'modified_count': res.modified_count})
    return jsonify({'error': 'no update fields'}), 400


if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)
