export interface Comment {
  id: string;
  ticket_id: string;
  author_id: string | null;
  body: string;
  created_at: string;
  updated_at: string | null;
}

export interface CommentCreate {
  body: string;
}

