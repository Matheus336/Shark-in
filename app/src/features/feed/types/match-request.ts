export type MatchReason =
  | 'Quero oferecer meus serviços'
  | 'Quero colaborar com o projeto'
  | 'Quero ser mentor'
  | 'Quero conhecer melhor o negócio'
  | 'Tenho interesse em uma parceria'
  | 'Outro motivo';

export type MatchRequest = {
  id: string;
  requesterId: string;
  requesterName: string;
  reason: MatchReason;
  message?: string;
  status: 'pending' | 'accepted' | 'declined';
  createdAt: string;
};
