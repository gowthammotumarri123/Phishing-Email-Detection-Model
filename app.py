from flask import Flask, request, jsonify, render_template
from backend.model import detector

app = Flask(__name__)

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/api/predict', methods=['POST'])
def predict():
    data = request.get_json()
    if not data or 'email_text' not in data:
        return jsonify({"error": "No email text provided"}), 400
        
    email_text = data['email_text']
    result = detector.predict(email_text)
    return jsonify(result)

@app.route('/api/metrics', methods=['GET'])
def get_metrics():
    metrics = detector.get_metrics()
    return jsonify(metrics)

if __name__ == '__main__':
    app.run(debug=True, port=5001)
