export interface SettingRow {
  key: string;
  value: string;
  updated_at: Date;
}

export interface EntryRow {
  id: number;
  type: string;
  title: string;
  summary: string;
  page: string;
  submenu: string | null;
  cycle: number | null;
  product_id: number | null;
  status: string;
  access: string;
  sort_order: number;
  data: Record<string, unknown>;
  created_at: Date;
  updated_at: Date;
}

export interface MediaRow {
  id: number;
  name: string;
  original_name: string;
  mime: string;
  size: number;
  access: string;
  content: Buffer;
  created_at: Date;
}

export interface AdminUserRow {
  id: number;
  username: string;
  password_hash: string;
  must_change_password: boolean;
  created_at: Date;
  updated_at: Date;
}

export interface AdminSessionRow {
  id: string;
  user_id: number;
  expires_at: Date;
  created_at: Date;
}
