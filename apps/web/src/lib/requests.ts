export interface PaperRequest {
  title: string;
  url: string;
  votes: number;
}

const snapshots = import.meta.glob<PaperRequest[]>('../data/requests.json', { eager: true, import: 'default' });
export const topRequests = snapshots['../data/requests.json'] ?? [];
