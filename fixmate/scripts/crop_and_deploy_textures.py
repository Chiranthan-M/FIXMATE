import os
import fitz # PyMuPDF
from PIL import Image

raw_dir = r"D:\Downloads\fixmate\assets\reference\iphone-16-pro\raw-extracted"
cropped_dir = r"D:\Downloads\fixmate\assets\reference\iphone-16-pro\textures-cropped"
public_dir = r"D:\Downloads\fixmate\frontend\public\devices\apple-iphone-16-pro"
os.makedirs(cropped_dir, exist_ok=True)
os.makedirs(public_dir, exist_ok=True)

# Central photo bounds in the 1052x2338 screenshots:
# From OCR and visual inspection, the central photograph is centered horizontally (x from ~60 to ~992, width ~930)
# and vertically (y from ~740 to ~1580, height ~840)

components = [
    ("page_01_img_1_1052x2338.jpeg", "detached_rear_glass_magsafe.png", "Rear Glass with MagSafe Coil"),
    ("page_03_img_1_1052x2338.jpeg", "modular_usbc_port_board.png", "Independent Modular USB-C Port Board"),
    ("page_04_img_1_1052x2338.jpeg", "steel_cased_battery_texture.png", "Stainless Steel Jacketed Battery Pouch"),
    ("page_05_img_1_1052x2338.jpeg", "triple_camera_module_macro.png", "Triple Camera & LiDAR Sensor Block"),
    ("page_06_img_1_1052x2338.jpeg", "front_display_active_ios.png", "Super Retina XDR OLED Display Screen"),
    ("page_07_img_1_1052x2338.jpeg", "camera_lidar_array_bracket.png", "Camera Array Retaining Bracket"),
    ("page_08_img_1_1052x2338.jpeg", "steel_battery_in_chassis.png", "Steel Battery Fastened in Chassis"),
    ("page_09_img_1_1052x2338.jpeg", "a18_pro_logic_board_real.png", "A18 Pro Multi-Layer Logic Board De-Shielded"),
    ("page_10_img_1_1052x2338.jpeg", "ifixit_exploded_internal_layout.png", "Full iFixit Internal Teardown Layout"),
    ("page_11_img_1_1052x2338.jpeg", "desert_titanium_hero.png", "Desert Titanium Exterior"),
    ("page_12_img_1_1052x2338.jpeg", "tetraprism_optical_path_cutaway.png", "5x Tetraprism Periscope Ray Path Cutaway"),
    ("page_13_img_1_1052x2338.jpeg", "stainless_steel_battery_mounted.png", "Stainless Steel Battery Cell Mounted"),
    ("page_14_img_1_1052x2338.jpeg", "internal_chassis_midframe.png", "Internal Chassis Midframe"),
    ("page_15_img_1_1052x2338.jpeg", "white_titanium_front_rear.png", "White Titanium Front & Rear"),
    ("page_18_img_1_1052x2338.jpeg", "a18_pro_chip_badge.png", "A18 Pro Chip Architecture"),
    ("page_19_img_1_1052x2338.jpeg", "camera_control_sapphire_switch.png", "Camera Control Sapphire Switch Close-up"),
    ("page_21_img_1_1052x2338.jpeg", "all_four_titanium_finishes.png", "All Four Titanium Color Finishes"),
    ("page_22_img_1_1052x2338.jpeg", "camera_control_rail_profile.png", "Camera Control Rail Profile"),
    ("page_23_img_1_1052x2338.jpeg", "titanium_chamfer_thin_bezel.png", "Titanium Chamfer & Thin Bezel"),
    ("page_24_img_1_1052x2338.jpeg", "action_button_camera_plateau.png", "Action Button & Camera Plateau Profile")
]

for raw_name, out_name, label in components:
    raw_path = os.path.join(raw_dir, raw_name)
    if os.path.exists(raw_path):
        img = Image.open(raw_path)
        # Crop the central photograph box (x: 60 to 992, y: 740 to 1580)
        crop_box = (60, 740, 992, 1580)
        cropped = img.crop(crop_box)
        
        # Save to cropped textures dir
        out_path = os.path.join(cropped_dir, out_name)
        cropped.save(out_path, format="PNG")
        
        # Also copy to frontend/public/devices/apple-iphone-16-pro/
        # so Three.js can load them directly via TextureLoader!
        pub_path = os.path.join(public_dir, out_name)
        cropped.save(pub_path, format="PNG")
        
        print(f"Cropped and deployed '{label}': {out_name} ({cropped.size[0]}x{cropped.size[1]})")

# Also replace the old stock duplicates in frontend/public/devices/apple-iphone-16-pro/
# with these authentic cropped real photos!
replacements = {
    "battery.jpg": "steel_cased_battery_texture.png",
    "motherboard.jpg": "a18_pro_logic_board_real.png",
    "camera.jpg": "triple_camera_module_macro.png",
    "display.jpg": "front_display_active_ios.png",
    "teardown.jpg": "ifixit_exploded_internal_layout.png"
}

for old_stock, new_real in replacements.items():
    real_img_path = os.path.join(cropped_dir, new_real)
    if os.path.exists(real_img_path):
        target = os.path.join(public_dir, old_stock)
        im = Image.open(real_img_path).convert("RGB")
        im.save(target, format="JPEG", quality=95)
        print(f"SUCCESS: Replaced stock duplicate '{old_stock}' with real iFixit image '{new_real}'!")
