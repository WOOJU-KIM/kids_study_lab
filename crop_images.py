import cv2
import numpy as np
import os
import glob

# Paths
input_images = [
    "C:/Users/chabo/.gemini/antigravity/brain/ccf62f4e-6a5a-4f18-9f8a-196246dc18e6/.user_uploaded/media_1790901194530.jpg",
    "C:/Users/chabo/.gemini/antigravity/brain/ccf62f4e-6a5a-4f18-9f8a-196246dc18e6/.user_uploaded/media_1790901194581.jpg",
    "C:/Users/chabo/.gemini/antigravity/brain/ccf62f4e-6a5a-4f18-9f8a-196246dc18e6/.user_uploaded/media_1790901194646.jpg",
    "C:/Users/chabo/.gemini/antigravity/brain/ccf62f4e-6a5a-4f18-9f8a-196246dc18e6/.user_uploaded/media_1790901194765.jpg", # 3
    "C:/Users/chabo/.gemini/antigravity/brain/ccf62f4e-6a5a-4f18-9f8a-196246dc18e6/.user_uploaded/media_1790901194736.jpg", # 4
]

output_dir = r"c:\Users\chabo\OneDrive\바탕 화면\kids-edu-app\public\cards"
os.makedirs(output_dir, exist_ok=True)

# we map indices to the numbers based on the user's upload order/thumbnails
mapping = {0: 0, 1: 1, 2: 2, 3: 3, 4: 4}

for i, img_path in enumerate(input_images):
    img = cv2.imread(img_path)
    if img is None:
        print(f"Failed to load {img_path}")
        continue
    
    # Convert to grayscale
    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    
    # Thresholding (invert so the card is white, background is black, assuming white background)
    _, thresh = cv2.threshold(gray, 240, 255, cv2.THRESH_BINARY_INV)
    
    # Find contours
    contours, _ = cv2.findContours(thresh, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    
    if not contours:
        print(f"No contours found for {img_path}")
        continue
        
    # Get largest contour
    largest_contour = max(contours, key=cv2.contourArea)
    x, y, w, h = cv2.boundingRect(largest_contour)
    
    # Crop
    cropped = img[y:y+h, x:x+w]
    
    # Resize to standard size (e.g. 300x400)
    # Let's just keep original aspect ratio for now but maybe resize height to 400
    target_h = 400
    target_w = int(w * (target_h / h))
    cropped = cv2.resize(cropped, (target_w, target_h))
    
    out_path = os.path.join(output_dir, f"card_{mapping[i]}.jpg")
    cv2.imwrite(out_path, cropped)
    print(f"Saved {out_path}")
