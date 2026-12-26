export type AcquisitionStatus = "identification" | "due_diligence" | "compromise" | "offre_emise" | "act_signed" | "abandoned";

export interface AcquisitionProject {
  id: string;
  organization_id: string;
  parcel_id?: string;
  title: string;
  reference: string;
  status: AcquisitionStatus;
  target_price: number;
  offered_price?: number;
  agreed_price?: number;
  seller_name: string;
  seller_contact: string;
  notary_name?: string;
  target_date?: string;
  notes?: string;
  created_at: string;
  updated_at: string;
}
