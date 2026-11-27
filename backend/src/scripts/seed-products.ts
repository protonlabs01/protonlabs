import { config } from 'dotenv';
config();

import { db } from '../db/connection.js';

async function seedProducts() {
  try {
    console.log('Seeding categories and products...');

    // Create main categories
    const categories = [
      { name: 'Laboratory Supplies', parent_id: null },
      { name: 'Medical Consumables', parent_id: null },
      { name: 'Chemicals & Reagents', parent_id: null },
      { name: 'Culture Media', parent_id: null },
      { name: 'Diagnostic Kits', parent_id: null },
    ];

    const insertedCategories: any[] = [];
    for (const cat of categories) {
      const existing = await db
        .selectFrom('categories')
        .where('name', '=', cat.name)
        .selectAll()
        .executeTakeFirst();

      if (existing) {
        insertedCategories.push(existing);
      } else {
        // @ts-ignore - seed script
      const result = await db
          .insertInto('categories')
          .values(cat)
          .returningAll()
          .executeTakeFirst();
        insertedCategories.push(result);
      }
    }

    console.log(`✓ Created ${categories.length} categories`);

    // Find category IDs
    const labSuppliesId = insertedCategories.find((c) => c.name === 'Laboratory Supplies')!.id;
    const medicalConsumablesId = insertedCategories.find((c) => c.name === 'Medical Consumables')!.id;
    const chemicalsId = insertedCategories.find((c) => c.name === 'Chemicals & Reagents')!.id;
    const cultureMediaId = insertedCategories.find((c) => c.name === 'Culture Media')!.id;
    const diagnosticKitsId = insertedCategories.find((c) => c.name === 'Diagnostic Kits')!.id;

    // Create products based on user's inventory data
    const products = [
      {
        sku: 'LAB001',
        name: 'Toilet Paper',
        description: 'Laboratory grade toilet paper for general use',
        hsn_code: '48181000',
        manufacturer: 'Generic',
        pack_size: '12 rolls',
        unit_of_measure: 'pack',
        base_price: 33.05,
        gst_rate: 9.0,
        category_id: labSuppliesId,
        stock_quantity: 100,
        low_stock_threshold: 20,
      },
      {
        sku: 'CHEM001',
        name: 'Ammonium Ferrous Sulphate Hexahydrate',
        description: 'High purity chemical reagent',
        hsn_code: '28429090',
        manufacturer: 'Generic',
        pack_size: '500g',
        unit_of_measure: 'bottle',
        base_price: 364.41,
        gst_rate: 9.0,
        category_id: chemicalsId,
        stock_quantity: 50,
        low_stock_threshold: 10,
      },
      {
        sku: 'LAB002',
        name: 'Medical Recording and Tracing Paper',
        description: 'Premium quality recording paper for medical devices',
        hsn_code: '48119099',
        manufacturer: 'Generic',
        pack_size: '1 packet',
        unit_of_measure: 'packet',
        base_price: 168.64,
        gst_rate: 9.0,
        category_id: labSuppliesId,
        stock_quantity: 150,
        low_stock_threshold: 30,
      },
      {
        sku: 'MED001',
        name: 'Reusable/Washable Cloth Face Mask',
        description: 'Comfortable and reusable face masks',
        hsn_code: '63079090',
        manufacturer: 'Generic',
        pack_size: '1 piece',
        unit_of_measure: 'piece',
        base_price: 32.38,
        gst_rate: 2.5,
        category_id: medicalConsumablesId,
        stock_quantity: 500,
        low_stock_threshold: 100,
      },
      {
        sku: 'CHEM002',
        name: 'Hand Sanitizer (CO004)',
        description: 'Antibacterial hand sanitizer 500ml',
        hsn_code: '38089400',
        manufacturer: 'Himedia',
        pack_size: '500ml',
        unit_of_measure: 'bottle',
        base_price: 675.32,
        gst_rate: 9.0,
        category_id: chemicalsId,
        stock_quantity: 80,
        low_stock_threshold: 15,
      },
      {
        sku: 'DIAG001',
        name: 'Oxidase Disc (DD018)',
        description: 'Oxidase test discs for microbiology',
        hsn_code: '38221990',
        manufacturer: 'Himedia',
        pack_size: '1 vial',
        unit_of_measure: 'vial',
        base_price: 238.10,
        gst_rate: 2.5,
        category_id: diagnosticKitsId,
        stock_quantity: 40,
        low_stock_threshold: 10,
      },
      {
        sku: 'CHEM003',
        name: 'Sodium Nitroprusside Dihydrate',
        description: 'Analytical grade chemical',
        hsn_code: '28372020',
        manufacturer: 'Generic',
        pack_size: '100g',
        unit_of_measure: 'bottle',
        base_price: 872.88,
        gst_rate: 9.0,
        category_id: chemicalsId,
        stock_quantity: 25,
        low_stock_threshold: 5,
      },
      {
        sku: 'CHEM004',
        name: 'Potassium Dichromate',
        description: 'Laboratory reagent grade',
        hsn_code: '28415090',
        manufacturer: 'Generic',
        pack_size: '500g',
        unit_of_measure: 'bottle',
        base_price: 765.08,
        gst_rate: 9.0,
        category_id: chemicalsId,
        stock_quantity: 60,
        low_stock_threshold: 15,
      },
      {
        sku: 'DIAG002',
        name: 'Rapid Test Kit for HCV',
        description: 'Hepatitis C Virus rapid diagnostic test',
        hsn_code: '38229090',
        manufacturer: 'Generic',
        pack_size: '1 test',
        unit_of_measure: 'kit',
        base_price: 857.14,
        gst_rate: 2.5,
        category_id: diagnosticKitsId,
        stock_quantity: 100,
        low_stock_threshold: 20,
      },
      {
        sku: 'DIAG003',
        name: 'Hepatitis B Surface Antigen (HBsAg) Rapid Test Kit',
        description: 'Medsource HBsAg test kit, Pack of 50 tests',
        hsn_code: '38229090',
        manufacturer: 'Medsource',
        pack_size: '50 tests',
        unit_of_measure: 'kit',
        base_price: 476.19,
        gst_rate: 2.5,
        category_id: diagnosticKitsId,
        stock_quantity: 75,
        low_stock_threshold: 15,
      },
      {
        sku: 'CULT001',
        name: 'Mannitol Salt Agar (GM118)',
        description: 'Dehydrated solid media for microbiology',
        hsn_code: '38210000',
        manufacturer: 'Himedia',
        pack_size: '500g',
        unit_of_measure: 'bottle',
        base_price: 3896.53,
        gst_rate: 9.0,
        category_id: cultureMediaId,
        stock_quantity: 30,
        low_stock_threshold: 8,
      },
      {
        sku: 'CULT002',
        name: 'Yeast Extract (RM027)',
        description: 'Culture media ingredient',
        hsn_code: '21021090',
        manufacturer: 'Himedia',
        pack_size: '500g',
        unit_of_measure: 'bottle',
        base_price: 2390.48,
        gst_rate: 2.5,
        category_id: cultureMediaId,
        stock_quantity: 45,
        low_stock_threshold: 10,
      },
      {
        sku: 'CULT003',
        name: 'Simmons Citrate Agar (M099)',
        description: 'Differential culture media',
        hsn_code: '38210000',
        manufacturer: 'Himedia',
        pack_size: '500g',
        unit_of_measure: 'bottle',
        base_price: 6431.27,
        gst_rate: 9.0,
        category_id: cultureMediaId,
        stock_quantity: 20,
        low_stock_threshold: 5,
      },
      {
        sku: 'CULT004',
        name: 'Mueller Hinton Agar (M173)',
        description: 'Antibiotic susceptibility testing medium',
        hsn_code: '38210000',
        manufacturer: 'Himedia',
        pack_size: '100g',
        unit_of_measure: 'bottle',
        base_price: 929.55,
        gst_rate: 9.0,
        category_id: cultureMediaId,
        stock_quantity: 80,
        low_stock_threshold: 20,
      },
      {
        sku: 'CULT005',
        name: 'Sheep Blood Agar Plate (MP1301)',
        description: 'Ready-to-use agar plates',
        hsn_code: '38210000',
        manufacturer: 'Himedia',
        pack_size: '20 plates',
        unit_of_measure: 'pack',
        base_price: 1439.83,
        gst_rate: 9.0,
        category_id: cultureMediaId,
        stock_quantity: 40,
        low_stock_threshold: 10,
      },
      {
        sku: 'LAB003',
        name: 'Autoclave Disposable Bag 14x20',
        description: 'Biohazard disposal bags',
        hsn_code: '39232990',
        manufacturer: 'Himedia',
        pack_size: '1 bag',
        unit_of_measure: 'piece',
        base_price: 32.00,
        gst_rate: 9.0,
        category_id: labSuppliesId,
        stock_quantity: 1000,
        low_stock_threshold: 200,
      },
      {
        sku: 'DIAG004',
        name: 'C-Reactive Protein (CRP) Test Kit',
        description: 'Quantitative CRP test',
        hsn_code: '38220090',
        manufacturer: 'Generic',
        pack_size: '1 kit',
        unit_of_measure: 'kit',
        base_price: 952.38,
        gst_rate: 2.5,
        category_id: diagnosticKitsId,
        stock_quantity: 50,
        low_stock_threshold: 10,
      },
      {
        sku: 'DIAG005',
        name: 'Ceftizoxime CZX 30 mcg (SD110)',
        description: 'Antibiotic sensitivity disc',
        hsn_code: '38221990',
        manufacturer: 'Himedia',
        pack_size: '5 vials',
        unit_of_measure: 'pack',
        base_price: 895.00,
        gst_rate: 2.5,
        category_id: diagnosticKitsId,
        stock_quantity: 60,
        low_stock_threshold: 15,
      },
      {
        sku: 'DIAG006',
        name: 'Cefpirome/Sulbactam (EM151)',
        description: 'E-test strips 0.016-256 mcg/ml',
        hsn_code: '38221990',
        manufacturer: 'Himedia',
        pack_size: '10 strips',
        unit_of_measure: 'pack',
        base_price: 2005.00,
        gst_rate: 2.5,
        category_id: diagnosticKitsId,
        stock_quantity: 35,
        low_stock_threshold: 8,
      },
      {
        sku: 'CULT006',
        name: 'Sheep Blood Agar (M1301)',
        description: 'Dehydrated culture media powder',
        hsn_code: '38210000',
        manufacturer: 'Himedia',
        pack_size: '500g',
        unit_of_measure: 'bottle',
        base_price: 4211.02,
        gst_rate: 9.0,
        category_id: cultureMediaId,
        stock_quantity: 25,
        low_stock_threshold: 6,
      },
    ];

    let inserted = 0;
    for (const product of products) {
      const existing = await db
        .selectFrom('products')
        .where('sku', '=', product.sku)
        .selectAll()
        .executeTakeFirst();

      if (!existing) {
        await db.insertInto('products').values(product).execute();
        inserted++;
      }
    }

    console.log(`✓ Created ${inserted} products`);
    console.log('✓ Seeding complete!');
  } catch (error) {
    console.error('Error seeding products:', error);
  } finally {
    await db.destroy();
  }
}

seedProducts();
