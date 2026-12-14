export type ListingType =
  | 'apartment'
  | 'house'
  | 'land'
  | 'commercial'
  | 'office'
  | 'warehouse'
  | 'others';

export type ListingStatus =
  | 'for_rent'
  | 'for_sale'
  | 'lease'
  | 'short_let'
  | 'others'
  | 'sold'
  | 'rented';

/**
 * Raw Property Address object from Backend API
 */
export interface PropertyAddress {
  street?: string;
  area?: string;
  lga?: string;
  city?: string;
  state?: string;
  country?: string;
  zip?: string;
}

/**
 * Property Agent Contact details from Backend API
 */
export interface PropertyAgentContact {
  name?: string;
  phone?: string;
  email?: string;
  company?: string;
  license_number?: string;
  whatsapp?: string;
}

/**
 * Property Images object from Backend API
 */
export interface PropertyImages {
  main?: string;
  gallery?: string[];
  cover?: string;
}

/**
 * Legal Disclosures from Backend API
 */
export interface LegalDisclosures {
  title_type?: string;
  title_status?: string;
  c_of_o_number?: string;
  zoning?: string;
  commercial_zoning_approval?: boolean;
  lasaa_approval?: boolean;
  environmental_clearance?: string;
  unexpired_leasehold_years?: number;
  survey_plan_number?: string;
}

/**
 * 1. Apartment Specifications
 */
export interface ApartmentSpecifications {
  property_id?: string;
  apartment_type?:
    | 'self_contain'
    | 'studio'
    | '1_bedroom'
    | '2_bedroom'
    | '3_bedroom'
    | 'penthouse'
    | 'maisonette'
    | string;
  bedrooms?: number;
  bathrooms?: number;
  toilets?: number;
  ensuite_bedrooms?: number;
  square_meters?: number;
  floor_number?: number;
  total_floors?: number;
  unit_number?: string;
  total_units?: number;
  available_units?: number;
  is_serviced?: boolean;
  service_charge?: number;
  caution_fee?: number;
  agency_fee_percent?: number;
  legal_fee_percent?: number;
  condition?: 'brand_new' | 'fairly_used' | 'renovated' | string;
  furnished?: 'unfurnished' | 'semi_furnished' | 'fully_furnished' | string;
  is_furnished?: boolean;
  parking_spaces?: number;
  has_parking?: boolean;
  is_fenced?: boolean;
  has_security?: boolean;
  has_balcony?: boolean;
  has_bq?: boolean;
  bq_rooms?: number;
  power_backup?: 'generator_24_7' | 'solar_inverter' | 'none' | string;
  water_source?: 'treated_borehole' | 'public_mains' | string;
  interior_features?: string[];
}

/**
 * 2. House Specifications
 */
export interface HouseSpecifications {
  property_id?: string;
  house_type?:
    | 'fully_detached_duplex'
    | 'semi_detached_duplex'
    | 'terraced_duplex'
    | 'bungalow'
    | 'penthouse_villa'
    | 'townhouse'
    | string;
  bedrooms?: number;
  bathrooms?: number;
  toilets?: number;
  ensuite_bedrooms?: number;
  plot_size_sqm?: number;
  stories?: number;
  is_serviced?: boolean;
  service_charge?: number;
  caution_fee?: number;
  agency_fee_percent?: number;
  legal_fee_percent?: number;
  condition?: 'brand_new' | 'fairly_used' | 'renovated' | string;
  furnished?: 'unfurnished' | 'semi_furnished' | 'fully_furnished' | string;
  is_furnished?: boolean;
  parking_spaces?: number;
  has_parking?: boolean;
  is_fenced?: boolean;
  has_security?: boolean;
  has_swimming_pool?: boolean;
  has_bq?: boolean;
  bq_rooms?: number;
  has_study_room?: boolean;
  compound_type?: 'stamped_concrete' | 'interlocked' | 'paved' | string;
  fencing?: 'electric_fence' | 'wall_fencing' | 'barbed_wire' | string;
  power_backup?: '24_7_solar' | 'generator_24_7' | 'none' | string;
  water_source?: 'water_treatment_plant' | 'treated_borehole' | 'public_mains' | string;
  interior_features?: string[];
  exterior_features?: string[];
}

/**
 * 3. Land Specifications
 */
export interface LandSpecifications {
  property_id?: string;
  land_size_sqm?: number;
  plots_count?: number;
  acres_count?: number;
  topography?: 'dry_land' | 'table_land' | 'mixed' | 'swampy' | string;
  land_condition?: 'cleared_and_ready_to_build' | 'dry_and_ready_to_build' | 'bush' | 'fenced' | string;
  zoning?: 'residential' | 'commercial' | 'mixed_use' | 'industrial' | 'agricultural' | string;
  is_in_estate?: boolean;
  estate_name?: string;
  development_fee?: number;
  survey_fee?: number;
  documentation_fee?: number;
  road_access?: 'tarred_road' | 'interlocked_tarred_road' | 'graded_laterite' | 'unpaved' | string;
  electricity_availability?: 'available_nearby' | 'transformer_installed' | 'none' | string;
  drainage_system?: 'open_drainage' | 'covered_drainage' | 'none' | string;
  is_fenced?: boolean;
  is_corner_piece?: boolean;
  title_type?: 'c_of_o' | 'governors_consent' | 'gazette' | 'excision' | 'deed_of_assignment' | string;
  survey_plan_number?: string;
  potential_uses?: string[];
}

/**
 * 4. Commercial Specifications
 */
export interface CommercialSpecifications {
  property_id?: string;
  commercial_type?:
    | 'retail_shop'
    | 'plaza_complex'
    | 'shopping_mall_unit'
    | 'showroom'
    | 'event_center'
    | 'restaurant_bar'
    | 'hotel_hospitality'
    | 'clinic_facility'
    | 'filling_station'
    | 'mixed_use'
    | string;
  floor_area_sqm?: number;
  floor_number?: number;
  total_floors?: number;
  layout_type?: 'open_plan' | 'partitioned' | 'semi_partitioned' | 'shell_and_core' | string;
  number_of_rooms?: number;
  toilets?: number;
  toilet_type?: 'private_ensuite' | 'shared_communal' | string;
  ceiling_height_meters?: number;
  power_source?: 'dedicated_transformer' | 'public_disco' | 'central_generator' | 'solar_hybrid' | string;
  disco_band?: 'band_a' | 'band_b' | 'band_c' | 'band_d' | string;
  power_backup?: 'central_generator_24_7' | 'business_hours_generator' | 'solar_inverter' | 'none' | string;
  generator_provision?: 'central_only' | 'dedicated_generator_space_provided' | 'tenant_inverter_only' | 'not_permitted' | string;
  meter_type?: 'dedicated_prepaid' | 'sub_metered' | 'shared_estimated' | string;
  has_main_road_frontage?: boolean;
  foot_traffic_level?: 'high_density' | 'medium' | 'low' | string;
  parking_spaces?: number;
  customer_parking_type?: 'plaza_compound' | 'dedicated_lot' | 'underground_parking' | 'street_parking' | string;
  has_loading_bay?: boolean;
  has_elevator?: boolean;
  water_source?: string;
  drainage_system?: string;
  pricing_model?: 'per_annum' | 'per_sqm_per_annum' | 'monthly' | string;
  price_per_sqm?: number;
  service_charge?: number;
  caution_fee?: number;
  agency_fee_percent?: number;
  legal_fee_percent?: number;
  min_lease_period_years?: number;
  rent_escalation_rate?: number;
  condition?: 'shell_and_core' | 'semi_fitted' | 'fully_fitted' | 'renovated' | string;
  cooling_system?: 'central_hvac' | 'split_units_installed' | 'piping_ready' | 'none' | string;
  signage_branding_allowed?: boolean;
  permitted_uses?: string[];
  restricted_uses?: string[];
  security_features?: string[];
  fire_safety_equipment?: string[];
}

/**
 * 5. Office Specifications
 */
export interface OfficeSpecifications {
  property_id?: string;
  office_type?:
    | 'open_plan_floor'
    | 'private_office_suite'
    | 'serviced_office'
    | 'shared_coworking_space'
    | 'entire_commercial_building'
    | 'residential_conversion'
    | string;
  floor_area_sqm?: number;
  workstation_capacity?: number;
  floor_number?: number;
  total_floors?: number;
  layout_type?: 'open_plan' | 'partitioned' | 'semi_partitioned' | 'shell_and_core' | string;
  number_of_rooms?: number;
  meeting_rooms?: number;
  toilets?: number;
  toilet_type?: 'private_ensuite' | 'shared_communal' | string;
  ceiling_height_meters?: number;
  has_reception_area?: boolean;
  has_kitchenette?: boolean;
  has_server_room?: boolean;
  has_balcony?: boolean;
  power_source?: string;
  disco_band?: string;
  power_backup?: string;
  generator_provision?: string;
  meter_type?: string;
  internet_infrastructure?: 'fiber_optic_ready' | 'pre_wired_cat6' | 'satellite_friendly' | 'none' | string;
  cooling_system?: 'central_chiller_hvac' | 'split_units_installed' | 'piping_ready' | 'none' | string;
  has_elevator?: boolean;
  elevators_count?: number;
  parking_spaces?: number;
  parking_ratio?: string;
  has_visitor_parking?: boolean;
  access_control?: 'biometric_turnstiles' | 'rfid_card_access' | 'manned_reception_desk' | string;
  pricing_model?: 'per_annum' | 'per_sqm_per_annum' | 'monthly' | 'quarterly' | string;
  price_per_sqm?: number;
  service_charge?: number;
  caution_fee?: number;
  agency_fee_percent?: number;
  legal_fee_percent?: number;
  min_lease_period_years?: number;
  rent_escalation_rate?: number;
  fit_out_condition?: 'fully_furnished' | 'semi_fitted' | 'shell_and_core' | 'renovated' | string;
  cleaning_service_included?: boolean;
  signage_branding_allowed?: boolean;
  security_features?: string[];
  fire_safety_equipment?: string[];
}

/**
 * 6. Warehouse Specifications
 */
export interface WarehouseSpecifications {
  property_id?: string;
  warehouse_type?:
    | 'storage_distribution'
    | 'industrial_manufacturing'
    | 'cold_storage'
    | 'bonded_terminal_container_depot'
    | 'logistics_transit_hub'
    | 'open_storage_yard'
    | string;
  total_covered_area_sqm?: number;
  plot_size_sqm?: number;
  clear_ceiling_height_meters?: number;
  floor_load_capacity_tons?: number;
  office_space_sqm?: number;
  number_of_bays?: number;
  toilets?: number;
  loading_docks_count?: number;
  drive_in_doors_count?: number;
  truck_turning_radius_meters?: number;
  trailer_parking_spaces?: number;
  road_access_type?: 'paved_tarred_industrial_road' | 'concrete_heavy_duty' | 'interlocked_paving' | 'graded_laterite' | string;
  access_road_width_meters?: number;
  power_source?: 'dedicated_transformer' | 'public_mains_industrial_line' | 'gas_power_plant' | string;
  disco_band?: string;
  has_three_phase_power?: boolean;
  dedicated_transformer_capacity_kva?: number;
  power_backup?: 'dual_diesel_generators' | 'standby_generator' | 'inverter_backup' | 'none' | string;
  generator_fuel_storage_liters?: number;
  meter_type?: string;
  water_source?: string;
  drainage_system?: string;
  pricing_model?: 'per_annum' | 'per_sqm_per_annum' | string;
  price_per_sqm?: number;
  service_charge?: number;
  caution_fee?: number;
  agency_fee_percent?: number;
  legal_fee_percent?: number;
  min_lease_period_years?: number;
  rent_escalation_rate?: number;
  has_perimeter_fencing?: boolean;
  has_security_gatehouse?: boolean;
  has_cctv_coverage?: boolean;
  fire_suppression_system?: {
    system_type?: string;
    has_ceiling_sprinklers?: boolean;
    has_fire_hydrant_ring?: boolean;
    dedicated_fire_water_storage_liters?: number;
    fire_extinguisher_types?: string[];
    has_smoke_beam_detectors?: boolean;
    federal_fire_service_certified?: boolean;
  };
  environmental_compliance_approved?: boolean;
  industrial_zoning_approved?: boolean;
  security_features?: string[];
  safety_features?: string[];
}

/**
 * Union of all property specification types
 */
export type PropertyDetailsSpec =
  | (ApartmentSpecifications & { [key: string]: any })
  | (HouseSpecifications & { [key: string]: any })
  | (LandSpecifications & { [key: string]: any })
  | (CommercialSpecifications & { [key: string]: any })
  | (OfficeSpecifications & { [key: string]: any })
  | (WarehouseSpecifications & { [key: string]: any });

/**
 * Raw Backend Property API Item (as returned by GET /properties)
 */
export interface BackendPropertyApiItem {
  id: string;
  owner_id?: string;
  listing_id?: string;
  listing_type?: ListingType | string;
  category?: string;
  status?: ListingStatus | string;
  price?: number | string;
  inspection_fee?: number;
  currency?: string;
  address?: PropertyAddress;
  location?: Record<string, any> | string;
  agent_contact?: PropertyAgentContact;
  property_description?: string;
  images?: PropertyImages | string[];
  amenities?: Record<string, any> | string[];
  nearby_places?: Record<string, any>;
  legal_disclosures?: LegalDisclosures | Record<string, any>;
  details?: PropertyDetailsSpec;
  listing_date?: string;
  created_at?: string;
  updated_at?: string;
  is_sponsored?: boolean;
}

/**
 * Base creation fields shared across all listing types
 */
export interface BasePropertyCreationData {
  status?: ListingStatus;
  price: number;
  inspection_fee?: number;
  currency?: string;
  property_description: string;
  available_from?: string;
  showing_instructions?: string;
  address?: PropertyAddress;
  location?: {
    latitude?: number;
    longitude?: number;
    neighborhood?: string;
    estate_name?: string;
    landmark?: string;
  };
  agent_contact?: PropertyAgentContact;
  images?: {
    main?: string;
    gallery?: string[];
    cover?: string;
  };
  legal_disclosures?: LegalDisclosures;
}

/**
 * Wrapped Creation Payloads (Style A)
 */
export interface CreateApartmentListingPayload {
  apartment_listing: BasePropertyCreationData & {
    apartment_specifications: ApartmentSpecifications;
  };
}

export interface CreateHouseListingPayload {
  house_listing: BasePropertyCreationData & {
    house_specifications: HouseSpecifications;
  };
}

export interface CreateLandListingPayload {
  land_listing: BasePropertyCreationData & {
    land_specifications: LandSpecifications;
  };
}

export interface CreateCommercialListingPayload {
  commercial_listing: BasePropertyCreationData & {
    commercial_specifications: CommercialSpecifications;
  };
}

export interface CreateOfficeListingPayload {
  office_listing: BasePropertyCreationData & {
    office_specifications: OfficeSpecifications;
  };
}

export interface CreateWarehouseListingPayload {
  warehouse_listing: BasePropertyCreationData & {
    warehouse_specifications: WarehouseSpecifications;
  };
}

export interface OtherSpecifications {
  custom_category?: string;
  specifications?: Record<string, unknown>;
}

export interface CreateOthersListingPayload {
  listing_type: 'others';
  status?: ListingStatus;
  price: number;
  currency?: string;
  property_description: string;
  address?: PropertyAddress;
  location?: Record<string, unknown>;
  images?: PropertyImages;
  amenities?: Record<string, unknown>;
  inspection_fee?: number;
  caution_fee?: number;
  service_charge?: number;
  legal_fee?: number;
  agency_fee?: number;
  other_specifications?: OtherSpecifications;
}

export type CreatePropertyPayload =
  | CreateApartmentListingPayload
  | CreateHouseListingPayload
  | CreateLandListingPayload
  | CreateCommercialListingPayload
  | CreateOfficeListingPayload
  | CreateWarehouseListingPayload
  | CreateOthersListingPayload;

/**
 * Normalized Property UI Model consumed across React Native components & screens
 */
export interface Property {
  id: string;
  owner_id?: string;
  listing_id?: string;
  listing_type?: ListingType | string;
  category?: string;
  status?: ListingStatus | string;
  title: string;
  price: string;
  raw_price?: number;
  inspection_fee?: number;
  currency?: string;
  description: string;
  location: string;
  landmark?: string;
  estate_name?: string;
  nearby_places?: Record<string, any>;
  address?: PropertyAddress;
  agentName: string;
  agentAvatar?: string;
  agentPhone?: string;
  agentRole?: string;
  timePosted: string;
  created_at?: string;
  imageCount: number;
  imageUrl: string;
  images?: string[];
  isFavorite?: boolean;
  // Residential fields
  bedrooms?: number;
  bathrooms?: number;
  toilets?: number;
  total_units?: number;
  available_units?: number;
  powerSupply?: string;
  amenities?: string[];
  // Financial fields
  caution_fee?: number | string;
  caution_deposit?: number | string;
  service_charge?: number | string;
  agency_fee_percent?: number;
  legal_fee_percent?: number;
  agency_fee?: number | string;
  legal_fee?: number | string;
  utility_cost?: number | string;
  utility_levy_cost?: number | string;
  total_package_price?: number;
  price_breakdown?: Record<string, any>;
  pricing_model?: string;
  price_per_sqm?: number;
  // Specific listing type dimensions & specs
  subtype?: string;
  square_meters?: number;
  land_size_sqm?: number;
  plots_count?: number;
  acres_count?: number;
  floor_area_sqm?: number;
  total_covered_area_sqm?: number;
  clear_ceiling_height_meters?: number;
  workstation_capacity?: number;
  loading_docks_count?: number;
  parking_spaces?: number;
  has_three_phase_power?: boolean;
  has_swimming_pool?: boolean;
  has_elevator?: boolean;
  has_main_road_frontage?: boolean;
  title_type?: string;
  zoning?: string;
  condition?: string;
  furnished?: string;
  // Raw details spec
  details?: PropertyDetailsSpec;
  other_specifications?: OtherSpecifications;
  is_sponsored?: boolean;
  is_boosted?: boolean;
  boost_expires_at?: string;
  // Revalidation fields
  revalidation_status?: 'validated' | 'due' | 'expired' | 'pending' | string;
  last_validated_at?: string;
  revalidation_due_at?: string;
  is_active?: boolean;
}

/**
 * Revalidate Property API Response Data (POST /properties/:property_id/revalidate)
 */
export interface RevalidatePropertyResponseData {
  property_id: string;
  listing_id: string;
  listing_type: ListingType | string;
  status: ListingStatus | string;
  revalidation_status: string;
  last_validated_at: string;
  revalidation_due_at: string;
  is_active: boolean;
}

/**
 * Favorites API Response Interface
 */
export interface FavoritesResponseData {
  properties: Property[];
  pagination?: {
    current_page: number;
    per_page: number;
    total_records: number;
    total_pages: number;
    has_next: boolean;
    has_prev: boolean;
  };
}

/**
 * Favorite Status API Response Interface
 */
export interface FavoriteStatusResponseData {
  property_id: string;
  is_favorited: boolean;
}

/**
 * Query Parameters for GET /properties (Public Property Search)
 * Matches Postman collection specification (lines 9348–9589)
 */
export interface GetPropertiesParams {
  search?: string;
  listing_type?: 'rent' | 'sale' | 'land' | 'apartment' | 'house' | 'others' | string;
  state?: string;
  city?: string;
  lga?: string;
  area?: string;
  min_price?: number;
  max_price?: number;
  bedrooms?: number;
  bathrooms?: number;
  is_serviced?: boolean;
  has_bq?: boolean;
  has_swimming_pool?: boolean;
  title_type?: string;
  min_land_size_sqm?: number;
  max_land_size_sqm?: number;
  zoning?: string;
  sort_by?: string;
  sort_order?: 'asc' | 'desc';
  seed?: string;
  page?: number;
  limit?: number;
  owner_id?: string;
  commercial_type?: string;
  has_main_road_frontage?: boolean;
  min_floor_area_sqm?: number;
  max_floor_area_sqm?: number;
}

export interface PropertyPaginationMeta {
  current_page: number;
  per_page: number;
  total_records: number;
  total_pages: number;
  has_next: boolean;
  has_prev: boolean;
}

export interface PaginatedPropertiesResult {
  properties: Property[];
  pagination: PropertyPaginationMeta;
}

