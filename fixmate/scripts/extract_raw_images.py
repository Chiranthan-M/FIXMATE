import fitz
import os

pdf_path = r"C:\Users\yashw\.gemini\antigravity\brain\88440845-68ff-43aa-9488-03a890f98996\.user_uploaded\media_1794145962774_3018614b.pdf"
raw_out_dir = r"D:\Downloads\fixmate\assets\reference\iphone-16-pro\raw-extracted"
os.makedirs(raw_out_dir, exist_ok=True)

doc = fitz.open(pdf_path)
print(f"Total pages: {len(doc)}")

count = 0
for i in range(len(doc)):
    page = doc[i]
    imgs = page.get_images()
    for j, img_info in enumerate(imgs):
        xref = img_info[0]
        base_img = doc.extract_image(xref)
        image_bytes = base_img["image"]
        image_ext = base_img["ext"]
        w = base_img["width"]
        h = base_img["height"]
        
        # Save raw image
        filename = f"page_{i+1:02d}_img_{j+1}_{w}x{h}.{image_ext}"
        filepath = os.path.join(raw_out_dir, filename)
        with open(filepath, "wb") as f:
            f.write(image_bytes)
        print(f"Extracted: {filename} ({w}x{h}, {len(image_bytes)} bytes)")
        count += 1

print(f"Total raw embedded images extracted: {count}")
