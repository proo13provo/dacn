<script setup lang="ts">
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar'
import { computed, onMounted, ref, type PropType } from 'vue'
import type { Conversation } from '@/types/conversation.type'
import { useUserStore } from '@/stores/user.store'
import type { UserInfo } from '@/types/user.type'

const props = defineProps({
  conversation: {
    type: Object as PropType<Conversation>,
    required: true,
  },
  userId: String,
})

const userStore = useUserStore()
const { fetchUsersCached } = userStore
const participants = ref<UserInfo[]>([])

const userSent = computed(() => {
  return props.conversation.lastest?.senderId === props.userId
})

const otherUser = computed(() => {
  return participants.value.find((p) => p.id !== props.userId)
})

const avatar = computed(() => {
  if (props.conversation.isGroup) {
    if(props.conversation.file){
      return props.conversation.file?.url
    }
    return '/src/assets/group-svgrepo-com.svg'
  }
  return otherUser.value?.avatar?.url
})

function formatTime(dateStr?: string) {
  if (!dateStr) return ''
  try {
    const date = new Date(dateStr)
    if (isNaN(date.getTime())) return ''
    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24))

    if (diffDays === 0) {
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    } else if (diffDays === 1) {
      return 'Yesterday'
    } else if (diffDays < 7) {
      return date.toLocaleDateString([], { weekday: 'short' })
    } else {
      return date.toLocaleDateString([], { month: 'short', day: 'numeric' })
    }
  } catch (e) {
    return ''
  }
}

onMounted(async () => {
  if (props.conversation.participants && props.conversation.participants.length > 0) {
    const resp = await fetchUsersCached(props.conversation.participants)
    if (resp) {
      participants.value = resp
    }
  }
})
</script>

<template>
  <div class="flex items-center gap-3 w-full text-left">
    <Avatar class="size-11 shrink-0 rounded-full border border-border">
      <AvatarImage class="object-cover" :src="avatar || ''" />
      <AvatarFallback class="rounded-lg">CN</AvatarFallback>
    </Avatar>

    <div class="flex flex-col items-start gap-0.5 flex-1 min-w-0">
      <div class="flex items-center justify-between w-full">
        <span class="text-sm font-semibold truncate text-foreground dark:text-zinc-200">
          {{ props.conversation.isGroup ? props.conversation.name : (otherUser?.username || otherUser?.fullname) }}
        </span>
        <span class="text-[10px] text-muted-foreground whitespace-nowrap ml-2">
          {{ formatTime(props.conversation.updatedAt) }}
        </span>
      </div>
      <p class="text-xs text-muted-foreground truncate w-full pr-2 my-0">
        {{ userSent ? 'You: ' : '' }}{{ props.conversation.lastest?.content || 'No messages yet' }}
      </p>
    </div>
  </div>
</template>
