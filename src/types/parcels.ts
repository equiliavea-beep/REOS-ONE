export type GeoJSONPolygon = { type: "Polygon"; coordinates: [number, number][][] };
export type GeoJSONMultiPolygon = { type: "MultiPolygon"; coordinates: [number, number][][][] };

export type GeoJSON =
  | { type: "Point"; coordinates: [number, number] }
  | { type: "LineString"; coordinates: [number, number][] }
  | GeoJSONPolygon
  | GeoJSONMultiPolygon
  | { type: "MultiPoint"; coordinates: [number, number][] }
  | { type: "MultiLineString"; coordinates: [number, number][][] }
  | { type: "GeometryCollection"; geometries: GeoJSON[] };

export type ParcelStatus =
  | "prospecting"
  | "under_negotiation"
  | "due_diligence"
  | "acquired"
  | "disposed"
  | "archived";

export type ParcelType =
  | "land"
  | "building"
  | "mixed"
  | "agricultural"
  | "commercial"
  | "industrial"
  | "residential";

export interface Parcel {
  id: string;
  organization_id: string;
  project_id: string;
  reference: string;
  cadastre_ref?: string;
  address: {
    formatted?: string;
    street?: string;
    city?: string;
    postal_code?: string;
    country?: string;
  };
  geometry: GeoJSONPolygon | GeoJSONMultiPolygon;
  centroid: { lat: number; lng: number };
  area_sqm: number;
  perimeter_m?: number;
  status: ParcelStatus;
  zoning?: Record<string, unknown>;
  ownership?: Record<string, unknown>;
  soil_study?: Record<string, unknown>;
  topography?: Record<string, unknown>;
  utilities?: Record<string, unknown>;
  environmental?: Record<string, unknown>;
  environmental_constraints?: Record<string, unknown>;
  legal_constraints?: Record<string, unknown>;
  acquisition_price?: number;
  acquisition_currency?: string;
  acquisition_date?: string;
  notary_fees?: number;
  agency_fees?: number;
  total_acquisition_cost?: number;
  current_value?: number;
  valuation_date?: string;
  valuation_method?: string;
  tags?: string[];
  notes?: string;
  documents?: string[];
  created_by: string;
  updated_by?: string;
  created_at: string;
  updated_at: string;
  deleted_at?: string;
  project?: {
    id: string;
    name: string;
  };
  created_by_user?: {
    id: string;
    full_name: string;
    email: string;
  };
  updated_by_user?: {
    id: string;
    full_name: string;
    email: string;
  };
}

export interface ParcelInsert {
  project_id: string;
  reference: string;
  cadastre_ref?: string;
  address: {
    formatted?: string;
    street?: string;
    city?: string;
    postal_code?: string;
    country?: string;
  };
  geometry: GeoJSONPolygon | GeoJSONMultiPolygon;
  status?: ParcelStatus;
  zoning?: Record<string, unknown>;
  ownership?: Record<string, unknown>;
  soil_study?: Record<string, unknown>;
  topography?: Record<string, unknown>;
  utilities?: Record<string, unknown>;
  environmental?: Record<string, unknown>;
  environmental_constraints?: Record<string, unknown>;
  legal_constraints?: Record<string, unknown>;
  acquisition_price?: number;
  acquisition_currency?: string;
  acquisition_date?: string;
  notary_fees?: number;
  agency_fees?: number;
  current_value?: number;
  valuation_date?: string;
  valuation_method?: string;
  tags?: string[];
  notes?: string;
  documents?: string[];
}

export interface ParcelUpdate {
  project_id?: string;
  reference?: string;
  cadastre_ref?: string;
  address?: {
    formatted?: string;
    street?: string;
    city?: string;
    postal_code?: string;
    country?: string;
  };
  geometry?: GeoJSONPolygon | GeoJSONMultiPolygon;
  status?: ParcelStatus;
  zoning?: Record<string, unknown>;
  ownership?: Record<string, unknown>;
  soil_study?: Record<string, unknown>;
  topography?: Record<string, unknown>;
  utilities?: Record<string, unknown>;
  environmental?: Record<string, unknown>;
  environmental_constraints?: Record<string, unknown>;
  legal_constraints?: Record<string, unknown>;
  acquisition_price?: number;
  acquisition_currency?: string;
  acquisition_date?: string;
  notary_fees?: number;
  agency_fees?: number;
  current_value?: number;
  valuation_date?: string;
  valuation_method?: string;
  tags?: string[];
  notes?: string;
  documents?: string[];
}

export interface ParcelHistory {
  id: string;
  parcel_id: string;
  field_name: string;
  old_value?: unknown;
  new_value?: unknown;
  changed_by: string;
  changed_at: string;
  changed_by_user?: {
    id: string;
    full_name: string;
    email: string;
  };
}

export interface ParcelFilters {
  project_id?: string;
  status?: ParcelStatus[];
  city?: string;
  country?: string;
  min_area?: number;
  max_area?: number;
  min_price?: number;
  max_price?: number;
  date_from?: string;
  date_to?: string;
  search?: string;
}

export interface ParcelStats {
  total: number;
  total_area_sqm: number;
  by_status: Record<ParcelStatus, number>;
  by_type: Record<ParcelType, number>;
  total_value: number;
  total_acquisition_cost: number;
}