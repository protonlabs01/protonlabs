-- Insert categories
INSERT INTO categories (name, slug, parent_id) VALUES
  ('Laboratory Supplies', 'laboratory-supplies', NULL),
  ('Medical Consumables', 'medical-consumables', NULL),
  ('Chemicals & Reagents', 'chemicals-reagents', NULL),
  ('Culture Media', 'culture-media', NULL),
  ('Diagnostic Kits', 'diagnostic-kits', NULL)
ON CONFLICT (slug) DO NOTHING;

-- Insert products (using category names, will be replaced with IDs)
INSERT INTO products (sku, name, description, hsn_code, manufacturer, pack_size, unit_of_measure, base_price, gst_rate, category_id, stock_quantity, low_stock_threshold)
SELECT
  'LAB001',
  'Toilet Paper',
  'Laboratory grade toilet paper for general use',
  '48181000',
  'Generic',
  '12 rolls',
  'pack',
  33.05,
  9.0,
  c.id,
  100,
  20
FROM categories c WHERE c.name = 'Laboratory Supplies'
ON CONFLICT (sku) DO NOTHING;

INSERT INTO products (sku, name, description, hsn_code, manufacturer, pack_size, unit_of_measure, base_price, gst_rate, category_id, stock_quantity, low_stock_threshold)
SELECT 'CHEM001', 'Ammonium Ferrous Sulphate Hexahydrate', 'High purity chemical reagent', '28429090', 'Generic', '500g', 'bottle', 364.41, 9.0, c.id, 50, 10
FROM categories c WHERE c.name = 'Chemicals & Reagents'
ON CONFLICT (sku) DO NOTHING;

INSERT INTO products (sku, name, description, hsn_code, manufacturer, pack_size, unit_of_measure, base_price, gst_rate, category_id, stock_quantity, low_stock_threshold)
SELECT 'LAB002', 'Medical Recording and Tracing Paper', 'Premium quality recording paper for medical devices', '48119099', 'Generic', '1 packet', 'packet', 168.64, 9.0, c.id, 150, 30
FROM categories c WHERE c.name = 'Laboratory Supplies'
ON CONFLICT (sku) DO NOTHING;

INSERT INTO products (sku, name, description, hsn_code, manufacturer, pack_size, unit_of_measure, base_price, gst_rate, category_id, stock_quantity, low_stock_threshold)
SELECT 'MED001', 'Reusable/Washable Cloth Face Mask', 'Comfortable and reusable face masks', '63079090', 'Generic', '1 piece', 'piece', 32.38, 2.5, c.id, 500, 100
FROM categories c WHERE c.name = 'Medical Consumables'
ON CONFLICT (sku) DO NOTHING;

INSERT INTO products (sku, name, description, hsn_code, manufacturer, pack_size, unit_of_measure, base_price, gst_rate, category_id, stock_quantity, low_stock_threshold)
SELECT 'CHEM002', 'Hand Sanitizer (CO004)', 'Antibacterial hand sanitizer 500ml', '38089400', 'Himedia', '500ml', 'bottle', 675.32, 9.0, c.id, 80, 15
FROM categories c WHERE c.name = 'Chemicals & Reagents'
ON CONFLICT (sku) DO NOTHING;

INSERT INTO products (sku, name, description, hsn_code, manufacturer, pack_size, unit_of_measure, base_price, gst_rate, category_id, stock_quantity, low_stock_threshold)
SELECT 'DIAG001', 'Oxidase Disc (DD018)', 'Oxidase test discs for microbiology', '38221990', 'Himedia', '1 vial', 'vial', 238.10, 2.5, c.id, 40, 10
FROM categories c WHERE c.name = 'Diagnostic Kits'
ON CONFLICT (sku) DO NOTHING;

INSERT INTO products (sku, name, description, hsn_code, manufacturer, pack_size, unit_of_measure, base_price, gst_rate, category_id, stock_quantity, low_stock_threshold)
SELECT 'CHEM003', 'Sodium Nitroprusside Dihydrate', 'Analytical grade chemical', '28372020', 'Generic', '100g', 'bottle', 872.88, 9.0, c.id, 25, 5
FROM categories c WHERE c.name = 'Chemicals & Reagents'
ON CONFLICT (sku) DO NOTHING;

INSERT INTO products (sku, name, description, hsn_code, manufacturer, pack_size, unit_of_measure, base_price, gst_rate, category_id, stock_quantity, low_stock_threshold)
SELECT 'CHEM004', 'Potassium Dichromate', 'Laboratory reagent grade', '28415090', 'Generic', '500g', 'bottle', 765.08, 9.0, c.id, 60, 15
FROM categories c WHERE c.name = 'Chemicals & Reagents'
ON CONFLICT (sku) DO NOTHING;

INSERT INTO products (sku, name, description, hsn_code, manufacturer, pack_size, unit_of_measure, base_price, gst_rate, category_id, stock_quantity, low_stock_threshold)
SELECT 'DIAG002', 'Rapid Test Kit for HCV', 'Hepatitis C Virus rapid diagnostic test', '38229090', 'Generic', '1 test', 'kit', 857.14, 2.5, c.id, 100, 20
FROM categories c WHERE c.name = 'Diagnostic Kits'
ON CONFLICT (sku) DO NOTHING;

INSERT INTO products (sku, name, description, hsn_code, manufacturer, pack_size, unit_of_measure, base_price, gst_rate, category_id, stock_quantity, low_stock_threshold)
SELECT 'DIAG003', 'Hepatitis B Surface Antigen (HBsAg) Rapid Test Kit', 'Medsource HBsAg test kit, Pack of 50 tests', '38229090', 'Medsource', '50 tests', 'kit', 476.19, 2.5, c.id, 75, 15
FROM categories c WHERE c.name = 'Diagnostic Kits'
ON CONFLICT (sku) DO NOTHING;

INSERT INTO products (sku, name, description, hsn_code, manufacturer, pack_size, unit_of_measure, base_price, gst_rate, category_id, stock_quantity, low_stock_threshold)
SELECT 'CULT001', 'Mannitol Salt Agar (GM118)', 'Dehydrated solid media for microbiology', '38210000', 'Himedia', '500g', 'bottle', 3896.53, 9.0, c.id, 30, 8
FROM categories c WHERE c.name = 'Culture Media'
ON CONFLICT (sku) DO NOTHING;

INSERT INTO products (sku, name, description, hsn_code, manufacturer, pack_size, unit_of_measure, base_price, gst_rate, category_id, stock_quantity, low_stock_threshold)
SELECT 'CULT002', 'Yeast Extract (RM027)', 'Culture media ingredient', '21021090', 'Himedia', '500g', 'bottle', 2390.48, 2.5, c.id, 45, 10
FROM categories c WHERE c.name = 'Culture Media'
ON CONFLICT (sku) DO NOTHING;

INSERT INTO products (sku, name, description, hsn_code, manufacturer, pack_size, unit_of_measure, base_price, gst_rate, category_id, stock_quantity, low_stock_threshold)
SELECT 'CULT003', 'Simmons Citrate Agar (M099)', 'Differential culture media', '38210000', 'Himedia', '500g', 'bottle', 6431.27, 9.0, c.id, 20, 5
FROM categories c WHERE c.name = 'Culture Media'
ON CONFLICT (sku) DO NOTHING;

INSERT INTO products (sku, name, description, hsn_code, manufacturer, pack_size, unit_of_measure, base_price, gst_rate, category_id, stock_quantity, low_stock_threshold)
SELECT 'CULT004', 'Mueller Hinton Agar (M173)', 'Antibiotic susceptibility testing medium', '38210000', 'Himedia', '100g', 'bottle', 929.55, 9.0, c.id, 80, 20
FROM categories c WHERE c.name = 'Culture Media'
ON CONFLICT (sku) DO NOTHING;

INSERT INTO products (sku, name, description, hsn_code, manufacturer, pack_size, unit_of_measure, base_price, gst_rate, category_id, stock_quantity, low_stock_threshold)
SELECT 'CULT005', 'Sheep Blood Agar Plate (MP1301)', 'Ready-to-use agar plates', '38210000', 'Himedia', '20 plates', 'pack', 1439.83, 9.0, c.id, 40, 10
FROM categories c WHERE c.name = 'Culture Media'
ON CONFLICT (sku) DO NOTHING;

INSERT INTO products (sku, name, description, hsn_code, manufacturer, pack_size, unit_of_measure, base_price, gst_rate, category_id, stock_quantity, low_stock_threshold)
SELECT 'LAB003', 'Autoclave Disposable Bag 14x20', 'Biohazard disposal bags', '39232990', 'Himedia', '1 bag', 'piece', 32.00, 9.0, c.id, 1000, 200
FROM categories c WHERE c.name = 'Laboratory Supplies'
ON CONFLICT (sku) DO NOTHING;

INSERT INTO products (sku, name, description, hsn_code, manufacturer, pack_size, unit_of_measure, base_price, gst_rate, category_id, stock_quantity, low_stock_threshold)
SELECT 'DIAG004', 'C-Reactive Protein (CRP) Test Kit', 'Quantitative CRP test', '38220090', 'Generic', '1 kit', 'kit', 952.38, 2.5, c.id, 50, 10
FROM categories c WHERE c.name = 'Diagnostic Kits'
ON CONFLICT (sku) DO NOTHING;

INSERT INTO products (sku, name, description, hsn_code, manufacturer, pack_size, unit_of_measure, base_price, gst_rate, category_id, stock_quantity, low_stock_threshold)
SELECT 'DIAG005', 'Ceftizoxime CZX 30 mcg (SD110)', 'Antibiotic sensitivity disc', '38221990', 'Himedia', '5 vials', 'pack', 895.00, 2.5, c.id, 60, 15
FROM categories c WHERE c.name = 'Diagnostic Kits'
ON CONFLICT (sku) DO NOTHING;

INSERT INTO products (sku, name, description, hsn_code, manufacturer, pack_size, unit_of_measure, base_price, gst_rate, category_id, stock_quantity, low_stock_threshold)
SELECT 'DIAG006', 'Cefpirome/Sulbactam (EM151)', 'E-test strips 0.016-256 mcg/ml', '38221990', 'Himedia', '10 strips', 'pack', 2005.00, 2.5, c.id, 35, 8
FROM categories c WHERE c.name = 'Diagnostic Kits'
ON CONFLICT (sku) DO NOTHING;

INSERT INTO products (sku, name, description, hsn_code, manufacturer, pack_size, unit_of_measure, base_price, gst_rate, category_id, stock_quantity, low_stock_threshold)
SELECT 'CULT006', 'Sheep Blood Agar (M1301)', 'Dehydrated culture media powder', '38210000', 'Himedia', '500g', 'bottle', 4211.02, 9.0, c.id, 25, 6
FROM categories c WHERE c.name = 'Culture Media'
ON CONFLICT (sku) DO NOTHING;
