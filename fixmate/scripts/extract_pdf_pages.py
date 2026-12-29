import os
import fitz # PyMuPDF

pdf_path = r"C:\Users\yashw\.gemini\antigravity\brain\88440845-68ff-43aa-9488-03a890f98996\.user_uploaded\media_1794145962774_3018614b.pdf"
ref_base = r"D:\Downloads\fixmate\assets\reference\iphone-16-pro"
public_base = r"D:\Downloads\fixmate\frontend\public\devices\apple-iphone-16-pro"

page_mappings = [
    (0, "internal/rear-housing/detached_rear_glass_magsafe_plate.png", "Detached Rear Glass & Internal MagSafe Plate"),
    (1, "exterior/rear/iphone16pro_exterior_rear_hand.png", "iPhone 16 Pro Exterior Rear View in Hand"),
    (2, "internal/connectors/independent_usbc_port_assembly.png", "iPhone 16 Pro Independent USB-C Port Assembly"),
    (3, "internal/battery/steel_cased_battery_comparison.png", "iPhone 16 Pro Steel-Cased Battery (3,582 mAh) vs 15 Pro"),
    (4, "internal/camera/triple_rear_camera_module_macro.png", "iPhone 16 Pro Triple Rear Camera Module in Hand"),
    (5, "exterior/front/front_display_assembly_ios.png", "iPhone 16 Pro Front Display Assembly with Dynamic Island"),
    (6, "internal/camera/modular_triple_camera_lidar_array.png", "Modular Triple Camera & LiDAR Array with Flex Headers"),
    (7, "internal/battery/stainless_steel_battery_installation.png", "Stainless Steel Enclosed Battery Cell with Torque Screwdriver"),
    (8, "internal/motherboard/main_logic_board_deshielded.png", "iPhone 16 Pro Main Logic Board (De-shielded A18 Pro)"),
    (9, "internal/teardown_modular_internal_layout.png", "iPhone 16 Pro Modular Internal Layout (iFixit Overview)"),
    (10, "exterior/angled/desert_titanium_exterior_render.png", "iPhone 16 Pro Exterior (Desert Titanium Finish)"),
    (11, "internal/camera/tetraprism_periscope_ray_path_cutaway.png", "iPhone 16 Pro 5x Tetraprism Periscope Ray-Path Cutaway"),
    (12, "internal/battery/stainless_steel_battery_closeup.png", "Stainless Steel Encased Battery Cell (Top View)"),
    (13, "internal/teardown_internal_chassis_layout.png", "iPhone 16 Pro Internal Chassis & Midframe Layout"),
    (14, "exterior/white_titanium_front_rear_hero.png", "iPhone 16 Pro White Titanium Front and Rear Hero"),
    (15, "exterior/whats_in_the_box.png", "What's in the Box (iPhone 16 Pro & USB-C Cable)"),
    (16, "internal/magsafe/magsafe_accessories_magnetic_ring.png", "MagSafe Accessories and Magnetic Induction Alignment Ring"),
    (17, "documentation/apple_intelligence_hardware_features.png", "Apple Intelligence & 48MP Fusion Camera Architecture"),
    (18, "exterior/closeups/camera_control_in_hand_capture.png", "Camera Control Button in Hand (Gesture Engagement)"),
    (19, "exterior/front/dynamic_island_siri_glow.png", "Dynamic Island & Apple Intelligence Display Glow"),
    (20, "exterior/all_four_titanium_colors.png", "All Four Titanium Colors (Black, Natural, White, Desert)"),
    (21, "exterior/closeups/lower_corner_antenna_camera_control_profile.png", "Lower Corner Antenna Band & Camera Control Profile"),
    (22, "exterior/closeups/upper_corner_thin_bezel_chamfer.png", "Upper Corner Thin Bezel (1.44mm) & Titanium Chamfer"),
    (23, "exterior/closeups/three_quarter_profile_buttons_plateau.png", "Three-Quarter Profile Showing Action Button & Camera Plateau"),
    (24, "exterior/white_titanium_clean_hero.png", "iPhone 16 Pro White Titanium Clean Hero View")
]

def extract():
    print(f"Opening PDF: {pdf_path}")
    doc = fitz.open(pdf_path)
    print(f"Total pages: {len(doc)}")
    
    extracted = []
    
    # 2x zoom matrix for high resolution extraction
    zoom_matrix = fitz.Matrix(2.0, 2.0)
    
    for page_idx, rel_path, title in page_mappings:
        if page_idx >= len(doc):
            continue
            
        page = doc[page_idx]
        pix = page.get_pixmap(matrix=zoom_matrix)
        
        # Save to assets/reference/iphone-16-pro/
        dest_path = os.path.join(ref_base, rel_path)
        os.makedirs(os.path.dirname(dest_path), exist_ok=True)
        pix.save(dest_path)
        
        # Also copy key textures to frontend/public/devices/apple-iphone-16-pro/
        # so Three.js proceduralHardwareModel and buildIPhone16Pro can load authentic real textures!
        base_name = os.path.basename(rel_path)
        public_dest = os.path.join(public_base, base_name)
        pix.save(public_dest)
        
        extracted.append({
            "page": page_idx + 1,
            "title": title,
            "rel_path": rel_path,
            "file_size": os.path.getsize(dest_path),
            "width": pix.width,
            "height": pix.height
        })
        print(f"Page {page_idx+1}: Extracted '{title}' -> {rel_path} ({pix.width}x{pix.height})")
        
    print(f"Extraction complete! Successfully extracted {len(extracted)} high-res component images.")

if __name__ == "__main__":
    extract()
