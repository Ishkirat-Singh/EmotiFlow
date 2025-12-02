from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
import uvicorn
import base64
import numpy as np
import cv2
from emotion_service import EmotionDetector
import json

app = FastAPI()

# Allow CORS for frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

detector = EmotionDetector()

@app.get("/")
async def root():
    return {"message": "EmotiFlow Backend is running"}

@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await websocket.accept()
    print("Client connected")
    try:
        while True:
            # Receive base64 encoded image
            data = await websocket.receive_text()
            
            # Decode base64 to image
            # Data format: "data:image/jpeg;base64,/9j/4AAQSkZJRg..."
            if "," in data:
                encoded_data = data.split(",")[1]
            else:
                encoded_data = data
                
            image_bytes = base64.b64decode(encoded_data)
            nparr = np.frombuffer(image_bytes, np.uint8)
            frame = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
            
            if frame is None:
                continue

            # Detect emotion
            result = detector.detect_emotion(frame)
            
            # Send back result
            await websocket.send_json(result)
            
    except WebSocketDisconnect:
        print("Client disconnected")
    except Exception as e:
        print(f"Error: {e}")
        try:
            await websocket.close()
        except:
            pass

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)
