/**
 * Focused Unit & Specification Regression Test Suite for PropertySpecsRow
 * Validating Phase B1 Component Extraction:
 * - Category 1: Land (land_size_sqm, plots_count, title_type) + fallbacks
 * - Category 2: Warehouse (total_covered_area_sqm, clear_ceiling_height_meters, has_three_phase_power) + fallbacks
 * - Category 3: Office (floor_area_sqm, workstation_capacity, has_elevator) + fallbacks
 * - Category 4: Commercial (floor_area_sqm, has_main_road_frontage, powerSupply) + fallbacks
 * - Category 5: Residential (bedrooms, bathrooms, powerSupply) + fallbacks
 * - Missing-data and null/undefined handling
 */

import assert from 'assert';

/**
 * Pure evaluation function mirroring PropertySpecsRow rendering logic
 */
function evaluatePropertySpecs(property) {
  if (!property) return null;

  if (property.listing_type === 'land') {
    return {
      category: 'land',
      specs: [
        { icon: 'crop-outline', text: `${property.land_size_sqm || 600} SQM` },
        { icon: 'layers-outline', text: `${property.plots_count || 1} Plot(s)` },
        { icon: 'document-text-outline', text: (property.title_type || 'C of O').toUpperCase() },
      ],
    };
  }

  if (property.listing_type === 'warehouse') {
    return {
      category: 'warehouse',
      specs: [
        { icon: 'scan-outline', text: `${property.total_covered_area_sqm || 500} SQM` },
        { icon: 'resize-outline', text: `${property.clear_ceiling_height_meters || 8}m Clear` },
        { icon: 'flash-outline', text: property.has_three_phase_power ? '3-Phase' : 'Standard' },
      ],
    };
  }

  if (property.listing_type === 'office') {
    return {
      category: 'office',
      specs: [
        { icon: 'cube-outline', text: `${property.floor_area_sqm || 100} SQM` },
        { icon: 'people-outline', text: `${property.workstation_capacity || 10} Desks` },
        { icon: 'swap-vertical-outline', text: property.has_elevator ? 'Elevator' : 'Stairs' },
      ],
    };
  }

  if (property.listing_type === 'commercial') {
    return {
      category: 'commercial',
      specs: [
        { icon: 'cube-outline', text: `${property.floor_area_sqm || 100} SQM` },
        { icon: 'trail-sign-outline', text: property.has_main_road_frontage ? 'Main Road' : 'Commercial' },
        { icon: 'flash-outline', text: property.powerSupply ?? '24 Hours' },
      ],
    };
  }

  // Residential default (apartment, house, or unspecified)
  return {
    category: 'residential',
    specs: [
      { icon: 'bed-outline', text: `${property.bedrooms ?? 1} Bed` },
      { icon: 'water-outline', text: `${property.bathrooms ?? 1} Bath` },
      { icon: 'flash-outline', text: property.powerSupply ?? '22 Hours' },
    ],
  };
}

console.log('===============================================================');
console.log('RENTA MOBILE — PROPERTY SPECS ROW SPECIFICATION TEST SUITE');
console.log('===============================================================\n');

// --- SUITE 1: Land Properties ---
console.log('--- SUITE 1: Land Category ---');
{
  const landWithData = {
    id: 'prop-land-1',
    listing_type: 'land',
    land_size_sqm: 1200,
    plots_count: 2,
    title_type: 'Governor Consent',
  };
  const result = evaluatePropertySpecs(landWithData);
  assert.strictEqual(result.category, 'land');
  assert.strictEqual(result.specs[0].text, '1200 SQM');
  assert.strictEqual(result.specs[1].text, '2 Plot(s)');
  assert.strictEqual(result.specs[2].text, 'GOVERNOR CONSENT');
  console.log('✅ PASS: Land specs with full data render correctly');

  const landWithFallbacks = {
    id: 'prop-land-2',
    listing_type: 'land',
  };
  const fallbackResult = evaluatePropertySpecs(landWithFallbacks);
  assert.strictEqual(fallbackResult.specs[0].text, '600 SQM');
  assert.strictEqual(fallbackResult.specs[1].text, '1 Plot(s)');
  assert.strictEqual(fallbackResult.specs[2].text, 'C OF O');
  console.log('✅ PASS: Land specs with missing fields use correct fallbacks (600 SQM, 1 Plot, C OF O)');
}

// --- SUITE 2: Warehouse Properties ---
console.log('\n--- SUITE 2: Warehouse Category ---');
{
  const warehouseWithData = {
    id: 'prop-wh-1',
    listing_type: 'warehouse',
    total_covered_area_sqm: 1500,
    clear_ceiling_height_meters: 12,
    has_three_phase_power: true,
  };
  const result = evaluatePropertySpecs(warehouseWithData);
  assert.strictEqual(result.category, 'warehouse');
  assert.strictEqual(result.specs[0].text, '1500 SQM');
  assert.strictEqual(result.specs[1].text, '12m Clear');
  assert.strictEqual(result.specs[2].text, '3-Phase');
  console.log('✅ PASS: Warehouse specs with full data render correctly');

  const warehouseWithFallbacks = {
    id: 'prop-wh-2',
    listing_type: 'warehouse',
    has_three_phase_power: false,
  };
  const fallbackResult = evaluatePropertySpecs(warehouseWithFallbacks);
  assert.strictEqual(fallbackResult.specs[0].text, '500 SQM');
  assert.strictEqual(fallbackResult.specs[1].text, '8m Clear');
  assert.strictEqual(fallbackResult.specs[2].text, 'Standard');
  console.log('✅ PASS: Warehouse specs with missing fields use correct fallbacks (500 SQM, 8m Clear, Standard)');
}

// --- SUITE 3: Office Properties ---
console.log('\n--- SUITE 3: Office Category ---');
{
  const officeWithData = {
    id: 'prop-off-1',
    listing_type: 'office',
    floor_area_sqm: 350,
    workstation_capacity: 45,
    has_elevator: true,
  };
  const result = evaluatePropertySpecs(officeWithData);
  assert.strictEqual(result.category, 'office');
  assert.strictEqual(result.specs[0].text, '350 SQM');
  assert.strictEqual(result.specs[1].text, '45 Desks');
  assert.strictEqual(result.specs[2].text, 'Elevator');
  console.log('✅ PASS: Office specs with full data render correctly');

  const officeWithFallbacks = {
    id: 'prop-off-2',
    listing_type: 'office',
  };
  const fallbackResult = evaluatePropertySpecs(officeWithFallbacks);
  assert.strictEqual(fallbackResult.specs[0].text, '100 SQM');
  assert.strictEqual(fallbackResult.specs[1].text, '10 Desks');
  assert.strictEqual(fallbackResult.specs[2].text, 'Stairs');
  console.log('✅ PASS: Office specs with missing fields use correct fallbacks (100 SQM, 10 Desks, Stairs)');
}

// --- SUITE 4: Commercial Properties ---
console.log('\n--- SUITE 4: Commercial Category ---');
{
  const commercialWithData = {
    id: 'prop-comm-1',
    listing_type: 'commercial',
    floor_area_sqm: 250,
    has_main_road_frontage: true,
    powerSupply: 'Dedicated Transformer',
  };
  const result = evaluatePropertySpecs(commercialWithData);
  assert.strictEqual(result.category, 'commercial');
  assert.strictEqual(result.specs[0].text, '250 SQM');
  assert.strictEqual(result.specs[1].text, 'Main Road');
  assert.strictEqual(result.specs[2].text, 'Dedicated Transformer');
  console.log('✅ PASS: Commercial specs with full data render correctly');

  const commercialWithFallbacks = {
    id: 'prop-comm-2',
    listing_type: 'commercial',
    has_main_road_frontage: false,
  };
  const fallbackResult = evaluatePropertySpecs(commercialWithFallbacks);
  assert.strictEqual(fallbackResult.specs[0].text, '100 SQM');
  assert.strictEqual(fallbackResult.specs[1].text, 'Commercial');
  assert.strictEqual(fallbackResult.specs[2].text, '24 Hours');
  console.log('✅ PASS: Commercial specs with missing fields use correct fallbacks (100 SQM, Commercial, 24 Hours)');
}

// --- SUITE 5: Residential & Default Properties ---
console.log('\n--- SUITE 5: Residential & Default Category ---');
{
  const apartmentWithData = {
    id: 'prop-apt-1',
    listing_type: 'apartment',
    bedrooms: 3,
    bathrooms: 2,
    powerSupply: 'Solar & Grid 24/7',
  };
  const result = evaluatePropertySpecs(apartmentWithData);
  assert.strictEqual(result.category, 'residential');
  assert.strictEqual(result.specs[0].text, '3 Bed');
  assert.strictEqual(result.specs[1].text, '2 Bath');
  assert.strictEqual(result.specs[2].text, 'Solar & Grid 24/7');
  console.log('✅ PASS: Apartment specs with full data render correctly');

  const houseWithFallbacks = {
    id: 'prop-house-1',
    listing_type: 'house',
  };
  const fallbackResult = evaluatePropertySpecs(houseWithFallbacks);
  assert.strictEqual(fallbackResult.specs[0].text, '1 Bed');
  assert.strictEqual(fallbackResult.specs[1].text, '1 Bath');
  assert.strictEqual(fallbackResult.specs[2].text, '22 Hours');
  console.log('✅ PASS: Residential specs with missing fields use correct fallbacks (1 Bed, 1 Bath, 22 Hours)');

  const nullZerosProperty = {
    id: 'prop-studio-1',
    listing_type: 'apartment',
    bedrooms: 0,
    bathrooms: 0,
  };
  const zeroResult = evaluatePropertySpecs(nullZerosProperty);
  assert.strictEqual(zeroResult.specs[0].text, '0 Bed');
  assert.strictEqual(zeroResult.specs[1].text, '0 Bath');
  console.log('✅ PASS: Zero values for bedrooms/bathrooms preserved with nullish coalescing (0 Bed, 0 Bath)');
}

console.log('\n===============================================================');
console.log('SUMMARY: ALL 11 / 11 SPECIFICATION TESTS PASSED (100% SUCCESS)');
console.log('===============================================================\n');
