from fer.fer import FER
import cv2
import numpy as np

class EmotionDetector:
    def __init__(self):
        # Initialize FER with default opencv face detector for speed
        self.detector = FER(mtcnn=False)

    def detect_emotion(self, frame):
        """
        Detects the dominant emotion in the given frame.
        Expects a numpy array (OpenCV image).
        """
        try:
            # FER expects RGB usually, but works with BGR. Let's ensure it's robust.
            # Analyze the image
            result = self.detector.top_emotion(frame)
            
            # result is a tuple (emotion, score) or None
            if result:
                emotion, score = result
                return {"emotion": emotion, "score": float(score)}
            return {"emotion": "neutral", "score": 0.0}
        except Exception as e:
            print(f"Error in emotion detection: {e}")
            return {"emotion": "neutral", "score": 0.0}
