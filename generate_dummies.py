import cv2
import numpy as np
import os

output_dir = r"c:\Users\chabo\OneDrive\바탕 화면\kids-edu-app\public\cards"
os.makedirs(output_dir, exist_ok=True)

# Generate dummy cards 5 to 10
for i in range(5, 11):
    img = np.ones((400, 300, 3), dtype=np.uint8) * 200 # Light gray
    cv2.putText(img, str(i), (100, 250), cv2.FONT_HERSHEY_SIMPLEX, 5, (0, 0, 0), 10)
    out_path = os.path.join(output_dir, f"card_{i}.jpg")
    cv2.imwrite(out_path, img)
    print(f"Saved dummy {out_path}")

# Generate a card back image
back_img = np.ones((400, 300, 3), dtype=np.uint8) * 100 # Dark gray
cv2.putText(back_img, "?", (100, 250), cv2.FONT_HERSHEY_SIMPLEX, 5, (255, 255, 255), 10)
cv2.imwrite(os.path.join(output_dir, "card_back.jpg"), back_img)
print("Saved card_back.jpg")
