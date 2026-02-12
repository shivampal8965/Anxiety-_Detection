#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Test script for image upload and face detection"""

import requests
import base64
import cv2
import numpy as np
import json
import os
from pathlib import Path

# Fix encoding for Windows
os.environ['PYTHONIOENCODING'] = 'utf-8'

# Configuration
BACKEND_URL = "http://127.0.0.1:5000"
API_ENDPOINT = f"{BACKEND_URL}/api/predict/face"

def create_test_face_image():
    """Create a simple test image with a face"""
    # Create a blank image
    img = cv2.imread(cv2.data.haarcascades + '../../../face_lbpcascade_animeface.xml')
    
    # If that doesn't work, create a synthetic face using NumPy
    height, width = 300, 300
    img = cv2.imread(cv2.data.haarcascades + 'haarcascade_frontalface_default.xml')
    
    if img is None:
        # Create a simple image with face-like features
        img = 255 * (cv2.getGaussianKernel(101, 30) * cv2.getGaussianKernel(101, 30).T).astype('uint8')
        img = cv2.resize(img, (height, width))
        
        # Add some circles to simulate facial features
        center = (height // 2, width // 2)
        cv2.circle(img, (center[0] - 50, center[1] - 40), 30, (100, 100, 100), -1)  # Left eye
        cv2.circle(img, (center[0] + 50, center[1] - 40), 30, (100, 100, 100), -1)  # Right eye
        cv2.circle(img, (center[0], center[1] + 50), 40, (150, 150, 150), -1)  # Mouth
    
    return img

def image_to_base64(image_array):
    """Convert OpenCV image to base64 data URL"""
    _, buffer = cv2.imencode('.png', image_array)
    img_base64 = base64.b64encode(buffer).decode('utf-8')
    return f"data:image/png;base64,{img_base64}"

def test_face_detection():
    """Test the face detection API with various scenarios"""
    
    print("[TEST] Face Detection API\n")
    print("Backend URL: " + BACKEND_URL)
    print("API Endpoint: " + API_ENDPOINT + "\n")
    
    # Test 1: Blank image
    print("Test 1: Blank Image Detection")
    blank_img = 255 * np.ones((300, 300, 3), dtype=np.uint8) * 0.5
    blank_img = blank_img.astype('uint8')
    img_base64 = image_to_base64(blank_img)
    
    try:
        response = requests.post(API_ENDPOINT, 
                                json={'image': img_base64},
                                timeout=10)
        result = response.json()
        print("Status: " + str(response.status_code))
        print("Faces Detected: " + str(result.get('faces_detected', 0)))
        print("Anxiety Level: {:.1f}%".format(result.get('anxiety_level', 0)))
        print("Emotions: " + json.dumps(result.get('emotions', {}), indent=2) + "\n")
    except Exception as e:
        print("ERROR: " + str(e) + "\n")
    
    # Test 2: Synthetic face-like image
    print("\nTest 2: Synthetic Face-like Image")
    synthetic_img = create_test_face_image()
    if synthetic_img is not None:
        img_base64 = image_to_base64(synthetic_img)
        
        try:
            response = requests.post(API_ENDPOINT,
                                    json={'image': img_base64},
                                    timeout=10)
            result = response.json()
            print("Status: " + str(response.status_code))
            print("Faces Detected: " + str(result.get('faces_detected', 0)))
            print("Anxiety Level: {:.1f}%".format(result.get('anxiety_level', 0)))
            print("Confidence: {:.2f}".format(result.get('confidence', 0)))
            print("Dominant Emotion: " + str(result.get('dominant_emotion', 'N/A')))
            print("Emotions: " + json.dumps(result.get('emotions', {}), indent=2) + "\n")
        except Exception as e:
            print("ERROR: " + str(e) + "\n")
    
    # Test 3: No image data
    print("Test 3: No Image Data (Error Handling)")
    try:
        response = requests.post(API_ENDPOINT,
                                json={'image': ''},
                                timeout=10)
        print("Status: " + str(response.status_code))
        print("Response: " + json.dumps(response.json()) + "\n")
    except Exception as e:
        print("ERROR: " + str(e) + "\n")
    
    print("[SUCCESS] Tests Complete!")
    print("\nInstructions for Manual Testing:")
    print("1. Open browser: http://127.0.0.1:5000/face")
    print("2. Click 'Upload Image' tab")
    print("3. Drag & drop a photo with a visible face")
    print("4. Click 'Analyze Image'")
    print("5. Check browser console (F12) for logs")
    print("6. Verify anxiety level displays as LOW/MEDIUM/HIGH")

if __name__ == '__main__':
    test_face_detection()
