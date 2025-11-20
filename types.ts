// Data structures for the report

export interface KeyPoint {
  topic: string;
  details: string;
  impact: string;
}

export interface MindMapNode {
  name: string;
  children?: MindMapNode[];
}

export interface ReportData {
  title: string;
  transcriptionSummary: string;
  executiveSummary: string; // Markdown
  keyPoints: KeyPoint[];
  mindMap: MindMapNode;
}

export type AnalysisStatus = 'idle' | 'uploading' | 'processing' | 'complete' | 'error';

export interface AnalysisState {
  status: AnalysisStatus;
  data: ReportData | null;
  error: string | null;
}