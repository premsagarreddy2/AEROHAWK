from flask import Flask, request, jsonify, send_from_directory, session, redirect, url_for, render_template
from flask_cors import CORS
from flask_sqlalchemy import SQLAlchemy
from werkzeug.security import generate_password_hash, check_password_hash
import tensorflow as tf
import numpy as np
from PIL import Image
from io import BytesIO
import os

app = Flask(__name__)
CORS(app)
app.secret_key = 'your_secret_key'  # Needed for session

# === DATABASE CONFIG ===
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///C:/Users/prem/Desktop/rfp/users1.db'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
db = SQLAlchemy(app)

# === USER MODEL ===
class User(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    email = db.Column(db.String(120), unique=True, nullable=False)
    password = db.Column(db.String(200), nullable=False)

# === MODEL LOAD ===
ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'webp'}
CLASSES = ["Bird", "Drone","Others"]

def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

try:
    model = tf.keras.models.load_model("model2.h5")
    print("\n=== Model Loaded Successfully ===")
except Exception as e:
    print(f"⚠️ Model load failed: {e}")

# === ROUTES ===

# Main page with user session details
@app.route('/')
def home():
    return render_template('main.html', 
                           user_name=session.get('user_name'),
                           user_email=session.get('user_email'))

# Static HTML pages
@app.route('/signup_page')
def signup_page():
    return send_from_directory('templates', 'sign_up.html')

@app.route('/signin_page')
def signin_page():
    return send_from_directory('templates', 'sign_in.html')

@app.route('/aboutus_page')
def aboutus_page():
    return send_from_directory('templates', 'ABOUT_US.html')

@app.route('/career_page')
def career_page():
    return send_from_directory('templates', 'career.html')

@app.route('/support_page')
def support_page():
    return send_from_directory('templates', 'call_support.html')

@app.route('/faq_page')
def faq_page():
    return send_from_directory('templates', 'faq.html')

@app.route('/help_page')
def help_page():
    return send_from_directory('templates', 'help_center.html')

@app.route('/safety_page')
def safety_page():
    return send_from_directory('templates', 'safety.html')

@app.route('/profile_page')
def profile_page():
    return render_template('myprofile.html', user_name=session.get('user_name'))
@app.route('/logout')
def logout():
    session.clear()  # Clears all session data
    return redirect(url_for('home'))  # Redirect to the homepage


# Static files (images, CSS, JS)
@app.route('/static/<path:filename>')
def static_files(filename):
    return send_from_directory('static', filename)

# === AUTH ===
@app.route('/signup', methods=['POST'])
def signup():
    if request.content_type == 'application/json':
        data = request.get_json()
    else:
        data = request.form

    if not data or 'email' not in data or 'password' not in data:
        return jsonify({"message": "Missing email or password"}), 400

    email = data['email']
    password = data['password']

    if User.query.filter_by(email=email).first():
        return jsonify({"message": "Email already registered"}), 409

    hashed_password = generate_password_hash(password)
    new_user = User(email=email, password=hashed_password)
    db.session.add(new_user)
    db.session.commit()
    return jsonify({"message": "User registered successfully"}), 201

@app.route('/login', methods=['POST'])
def login():
    data = request.get_json()

    email = data['email']
    password = data['password']

    user = User.query.filter_by(email=email).first()

    if user and check_password_hash(user.password, password):
        session['user_id'] = user.id
        session['user_email'] = user.email
        session['user_name'] = user.email.split('@')[0]  # Use name if available in DB

        return jsonify({
            "status": "success",
            "message": "Login successful!",
            "user_name": session['user_name'],
            "redirect": url_for('home')
        })
    else:
        return jsonify({
            "status": "error",
            "message": "Invalid credentials"
        }), 401

# === PREDICT ===

@app.route('/predict', methods=['POST'])
def predict():
    if 'file' not in request.files:
        return jsonify({"error": "No file uploaded"}), 400

    file = request.files['file']
    if file.filename == '':
        return jsonify({"error": "No file selected"}), 400

    try:
        # Preprocess
        img = Image.open(file).convert("RGB").resize((224, 224))
        img_array = np.expand_dims(np.array(img) / 255.0, axis=0)

        # Predict
        prediction = model.predict(img_array)
        print(prediction)
        predicted_class = np.argmax(prediction[0])
        print(predicted_class)
        label = CLASSES[predicted_class]
        print(label)

        return jsonify({
            "prediction": label,
            })

    except Exception as e:
        return jsonify({"error": str(e)}), 500

# === INIT DB ===
with app.app_context():
    db.create_all()

# === START ===
if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True)
