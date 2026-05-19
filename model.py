import pandas as pd
import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score, confusion_matrix
import random

class PhishingDetector:
    def __init__(self):
        self.vectorizer = TfidfVectorizer(max_features=5000, stop_words='english')
        self.model = RandomForestClassifier(n_estimators=100, random_state=42)
        self.accuracy = 0
        self.conf_matrix = []
        self._train_model()

    def _generate_synthetic_data(self):
        # Generate some synthetic data to train the model
        safe_keywords = ["meeting", "project", "lunch", "hello", "update", "report", "attachment", "agenda", "discussion", "team"]
        phishing_keywords = ["urgent", "password", "verify", "account", "suspended", "click here", "login", "bank", "free", "winner", "prize"]
        
        data = []
        labels = []
        
        # Generate 500 safe emails
        for _ in range(500):
            num_words = random.randint(10, 50)
            email_body = " ".join(random.choices(safe_keywords + ["the", "is", "at", "which", "on"], k=num_words))
            data.append(email_body)
            labels.append(0) # 0 for Safe
            
        # Generate 500 phishing emails
        for _ in range(500):
            num_words = random.randint(10, 50)
            # Add some phishing specific phrases
            base_email = " ".join(random.choices(phishing_keywords + ["the", "is", "at", "account", "login"], k=num_words))
            # Inject URLs
            if random.random() > 0.5:
                base_email += f" http://{random.choice(['suspicious-link.com', 'login-update.net', 'verify-now.org'])}"
            data.append(base_email)
            labels.append(1) # 1 for Phishing
            
        return pd.DataFrame({"text": data, "label": labels})

    def _train_model(self):
        df = self._generate_synthetic_data()
        
        # Split data
        X_train, X_test, y_train, y_test = train_test_split(df['text'], df['label'], test_size=0.2, random_state=42)
        
        # Vectorize
        X_train_vec = self.vectorizer.fit_transform(X_train)
        X_test_vec = self.vectorizer.transform(X_test)
        
        # Train
        self.model.fit(X_train_vec, y_train)
        
        # Evaluate
        predictions = self.model.predict(X_test_vec)
        self.accuracy = accuracy_score(y_test, predictions)
        self.conf_matrix = confusion_matrix(y_test, predictions).tolist()

    def predict(self, email_text):
        if not email_text or email_text.strip() == "":
            return {"prediction": "Safe", "confidence": 1.0}
            
        vec = self.vectorizer.transform([email_text])
        prediction = self.model.predict(vec)[0]
        probabilities = self.model.predict_proba(vec)[0]
        
        confidence = float(max(probabilities))
        result = "Phishing" if prediction == 1 else "Safe"
        
        return {
            "prediction": result,
            "confidence": confidence
        }

    def get_metrics(self):
        return {
            "accuracy": float(self.accuracy),
            "confusion_matrix": self.conf_matrix
        }

# Global instance
detector = PhishingDetector()
