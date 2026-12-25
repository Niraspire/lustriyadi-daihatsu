// Static pinned social video configuration (not stored in DB or Admin Dashboard).
// Add verified public Facebook or Instagram post permalinks provided by the client.
// Leave empty to hide the video section on the public landing page.

export interface SocialVideoItem {
  id: string;
  platform: "instagram" | "facebook";
  title: string;
  permalink: string;
}

export const SOCIAL_VIDEOS: SocialVideoItem[] = [];
