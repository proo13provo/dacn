<script setup lang="ts">
import Sidebar from '@/components/common/sidebar/Sidebar.vue'
import PostDispay from '@/components/features/feed/PostDispay.vue'
import Recomment from '@/components/features/recommendations/Recomment.vue'
import Button from '@/components/ui/button/Button.vue'
import { SidebarProvider } from '@/components/ui/sidebar'
import { router } from '@/router'
import { useNotificatonStore } from '@/stores/notification.store'
import { usePostStore } from '@/stores/post.store'
import { useUserStore } from '@/stores/user.store'
import { CookieUtils } from '@/utils/cookie.util'
import { storeToRefs } from 'pinia'
import { computed, onMounted, watch } from 'vue'
import type { Info } from '@/types/auth.type'

const postStore = usePostStore()
const { getRandomPost } = postStore
const { ListPost } = storeToRefs(postStore)

const useUser = useUserStore()
const { getOwnInfo, recommend } = useUser
const { ownerInfo } = storeToRefs(useUser)

const useNotification = useNotificatonStore()
const { CreateConnection } = useNotification

const isAdmin = computed(() => {
  const account = CookieUtils.getObject<Info>('account')
  return account?.role === 'ADMIN'
})

onMounted(async () => {
  const userId = ownerInfo.value
    ? ownerInfo.value.id
    : (CookieUtils.get('userId') as string)
  if (!userId) {
    router.push('/login')
    return
  }

  // Load recommendations in the background
  recommend(userId, 5).catch((err) => {
    console.error('Failed to load recommendations:', err)
  })

  // Load own info in the background
  getOwnInfo(userId).catch((err) => {
    console.error('Failed to load own info:', err)
  })

  // Load feed posts
  try {
    await getRandomPost(userId)
  } catch (err) {
    console.error('Failed to load feed posts:', err)
  }

  // Connect to notification socket
  CreateConnection(userId).catch((err) => {
    console.error('Failed to initialize notifications connection:', err)
  })
})

watch(ListPost, () => { }, { deep: true })
</script>

<template>
  <SidebarProvider class="flex h-screen overflow-hidden" style="--sidebar-width: 15rem; --sidebar-width-mobile: 20rem">
    <Sidebar />
    <main class="flex-1 h-full overflow-hidden flex justify-center bg-background">
      <div class="flex w-full max-w-[850px] h-full px-4 md:px-6 gap-8 justify-between relative">
        <PostDispay :ListPost="ListPost" v-if="ListPost.length > 0" />
        <div v-else class="text-white flex-center h-full w-full text-2xl">
          Not post !
        </div>
        <Recomment :userId="ownerInfo?.id || ''" class="hidden lg:flex w-[320px] shrink-0" />

        <Button v-if="isAdmin" class="absolute bottom-20 right-10 dark:text-white" variant="outline"
          @click="router.push('/admin')">
          Chuyển đến admin</Button>
      </div>
    </main>
  </SidebarProvider>
</template>

<style></style>
