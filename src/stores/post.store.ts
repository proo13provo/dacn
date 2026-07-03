import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import { randomPost, getPostByIdApi, createPostApi, getPostAuthor, getRecommendedPostsApi, deletePost as deletePostApi } from "@/services/api/post.api"
import { LikeStatusApi } from '@/services/api/like.api'
import type { PostPagination, CreatePost, Post } from '@/types/post.type'

export const usePostStore = defineStore('Post', () => {
  const ListPost = ref<Post[]>([])
  const currentPost = ref<Post | undefined>(undefined)
  const totalPosts = computed(() => ListPost.value.length)
  const authorPosts = ref<PostPagination>()
  const isLoadingMore = ref(false)
  const hasMore = ref(true)
  const isRecommendationMode = ref(false)
  const userIdForRecommend = ref<string | undefined>(undefined)

  async function hydratePostCounts(posts: Post[], userId?: string): Promise<Post[]> {
    const hydratedPosts = await Promise.all(
      posts.map(async (post) => {
        try {
          const [postWithCounts, isLikedByCurrentUser] = await Promise.all([
            getPostByIdApi(post._id),
            userId
              ? LikeStatusApi(userId, post._id, 'post').catch(() => false)
              : Promise.resolve(false),
          ])

          return {
            ...post,
            totalLike: postWithCounts.totalLike ?? post.totalLike ?? 0,
            totalComment: postWithCounts.totalComment ?? post.totalComment ?? 0,
            isLikedByCurrentUser,
          }
        } catch (error) {
          console.error(`Failed to hydrate post counts for ${post._id}:`, error)
          return {
            ...post,
            totalLike: post.totalLike ?? 0,
            totalComment: post.totalComment ?? 0,
            isLikedByCurrentUser: post.isLikedByCurrentUser ?? false,
          }
        }
      })
    )

    return hydratedPosts
  }

  async function getRandomPost(userId?: string) {
    try {
      if (userId) {
        isRecommendationMode.value = true
        userIdForRecommend.value = userId
        try {
          const posts = await getRecommendedPostsApi(userId, 10)
          if (posts && posts.length > 0) {
            ListPost.value = await hydratePostCounts(posts, userId)
            hasMore.value = true
            return
          }
        } catch (err) {
          console.error('Failed to get recommended posts, falling back to random:', err)
        }
      }

      isRecommendationMode.value = false
      userIdForRecommend.value = undefined
      const posts = await randomPost()
      ListPost.value = await hydratePostCounts(posts, userId)
      hasMore.value = posts.length > 0
    } catch (error) {
      console.error('Lỗi khi lấy random post:', error)
      throw error
    }
  }

  async function loadMorePosts() {
    if (isLoadingMore.value || !hasMore.value) return
    isLoadingMore.value = true
    try {
      let posts: Post[] = []
      if (isRecommendationMode.value && userIdForRecommend.value) {
        try {
          const currentLength = ListPost.value.length
          const recommended = await getRecommendedPostsApi(userIdForRecommend.value, currentLength + 10)
          const existingIds = new Set(ListPost.value.map(p => String(p._id)))
          posts = await hydratePostCounts(
            recommended.filter(p => !existingIds.has(String(p._id))),
            userIdForRecommend.value
          )
        } catch (err) {
          console.error('Failed to load more recommended posts, falling back to random:', err)
        }
      }

      if (posts.length === 0) {
        posts = await randomPost()
        posts = await hydratePostCounts(posts, userIdForRecommend.value)
      }

      if (posts.length === 0) {
        hasMore.value = false
      } else {
        const existingIds = new Set(ListPost.value.map(p => String(p._id)))
        const uniquePosts = posts.filter(p => !existingIds.has(String(p._id)))
        if (uniquePosts.length === 0) {
          hasMore.value = false
        } else {
          ListPost.value.push(...uniquePosts)
        }
      }
    } catch (error) {
      console.error('Error loading more posts:', error)
      throw error
    } finally {
      isLoadingMore.value = false
    }
  }

  async function getPostById(id: string) {
    try {
      const postGet = await getPostByIdApi(id);
      currentPost.value = postGet;
    } catch (error) {
      console.log(error)
      throw error
    }
  }

  async function createPost(dto: CreatePost) {
    try {
      const newPostResult = await createPostApi(dto);

      if (newPostResult) {
        currentPost.value = newPostResult;
        ListPost.value.unshift(newPostResult);
      }

    } catch (error) {
      console.log(error);
      throw error;
    }
  }

  async function getPostByAuthour(authorId: string) {
    try {
      const resp = await getPostAuthor(authorId, 1, 6);
      if (resp) {
        authorPosts.value = resp;
      }
    } catch (error) {
      console.log(error);
      throw error;
    }
  }

  async function deletePost(postId: string) {
    try {
      const resp = await deletePostApi(postId)
      if (resp) {
        ListPost.value = ListPost.value.filter((p) => String(p._id) !== postId)
        if (authorPosts.value && authorPosts.value.post) {
          authorPosts.value.post = authorPosts.value.post.filter((p) => String(p._id) !== postId)
          if (authorPosts.value.pagination) {
            authorPosts.value.pagination.total -= 1
          }
        }
      }
      return resp
    } catch (error) {
      console.error('Error deleting post:', error)
      throw error
    }
  }

  return {
    ListPost,
    currentPost,
    totalPosts,
    authorPosts,
    getPostByAuthour,
    createPost,
    getPostById,
    getRandomPost,
    loadMorePosts,
    isLoadingMore,
    hasMore,
    deletePost
  }
})
