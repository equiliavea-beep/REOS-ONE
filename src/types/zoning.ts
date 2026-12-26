export interface ZoningConstraint {
  id: string;
  parcel_id: string;
  zone_type: string;
  code: string;
  description: string;
  restrictions: string[];
  created_at: string;
  updated_at: string;
}

export interface ZoningModuleData {
  constraints: ZoningConstraint[];
  total_zones: number;
}
