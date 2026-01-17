
export interface GateAction {
  id: string;
  timestamp: number;
  status: 'success' | 'failed' | 'pending';
  gateName: string;
}

export interface CustomHeader {
  id: string;
  key: string;
  value: string;
}

export interface GateConfig {
  id: string;
  name: string;
  endpoint: string;
  icon: string;
  headers: CustomHeader[];
  signPattern?: string; // New field for signature generation pattern
}

export interface AppState {
  configs: GateConfig[];
  history: GateAction[];
}
