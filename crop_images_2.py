import cv2
import numpy as np
import os

input_mapping = {
    3: "C:/Users/chabo/.gemini/antigravity/brain/ccf62f4e-6a5a-4f18-9f8a-196246dc18e6/.user_uploaded/media_1790901461114.jpg", # 3
    6: "C:/Users/chabo/.gemini/antigravity/brain/ccf62f4e-6a5a-4f18-9f8a-196246dc18e6/.user_uploaded/media_1790901461123.jpg", # 6
    8: "C:/Users/chabo/.gemini/antigravity/brain/ccf62f4e-6a5a-4f18-9f8a-196246dc18e6/.user_uploaded/media_1790901461141.jpg", # 8
    7: "C:/Users/chabo/.gemini/antigravity/brain/ccf62f4e-6a5a-4f18-9f8a-196246dc18e6/.user_uploaded/media_1790901461188.jpg", # 7
    5: "C:/Users/chabo/.gemini/antigravity/brain/ccf62f4e-6a5a-4f18-9f8a-196246dc18e6/.user_uploaded/media_1790901461316.jpg", # 5
}

output_dir = r"c:\Users\chabo\OneDrive\바탕 화면\kids-edu-app\public\cards"
os.makedirs(output_dir, exist_ok=True)

for card_num, img_path in input_mapping.items():
    img = cv2.imread(img_path)
    if img is None:
        print(f"Failed to load {img_path}")
        continue
    
    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    _, thresh = cv2.threshold(gray, 240, 255, cv2.THRESH_BINARY_INV)
    contours, _ = cv2.findContours(thresh, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    
    if not contours:
        print(f"No contours found for {img_path}")
        continue
        
    largest_contour = max(contours, key=cv2.contourArea)
    x, y, w, h = cv2.boundingRect(largest_contour)
    
    cropped = img[y:y+h, x:x+w]
    
    target_h = 400
    target_w = int(w * (target_h / h))
    cropped = cv2.resize(cropped, (target_w, target_h))
    
    out_path = os.path.join(output_dir, f"card_{card_num}.jpg")
    cv2.imwrite(out_path, cropped)
    print(f"Saved {out_path}")
