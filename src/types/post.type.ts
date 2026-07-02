import type { File } from "./common/file";

import type { Pagination } from "./common/pagination";

export interface Post {
    _id: string;
    author: string;
    caption: string;
    mode: string;
    type?: string;
    shares: number;
    sharePost: string;
    files: File[];
    totalLike: number;
    totalComment: number;
    isLikedByCurrentUser?: boolean;
    ai_index_job_id?: string | null;
    ai_summary_job_id?: string | null;
    ai_status?: string | null;
    chat_ready?: boolean;
    summary_ready?: boolean;
}
export interface PostPagination {
    post: Post[];
    pagination: Pagination;
}

export interface CreatePost {
    author: string;
    files: File[];
    caption: string;
    mode: string;
    type?: string;
}

export interface SharePost {
    author: string;
    caption: string;
    mode: string;
    isShare: boolean;
    SharePost: string;
}

export interface EditPost {
    postId: string;
    caption: string;
    mode: string;
}
export interface PostDetail {
    id: string;
    author: string;
    files: File[];
    caption: string;
    mode: string;
    type?: string;
    shares: number;
    isShare: boolean;
    sharePost: string;
    createdAt: string;
    updatedAt: string;
}
