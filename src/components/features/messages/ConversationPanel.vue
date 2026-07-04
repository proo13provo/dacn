<script setup lang="ts">
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { useConversationStore } from '@/stores/conversation.store'
import { storeToRefs } from 'pinia'
import { useUserStore } from '@/stores/user.store'
import type { Conversation } from '@/types/conversation.type'
import ConversationDisplay from './ConversationDisplay.vue'
import { useMessageStore } from '@/stores/message.store'
import { CookieUtils } from '@/utils/cookie.util'
import ConversationOption from './ConversationOption.vue'

const props = defineProps({
  userInfo: {
    type: Object,
    required: true,
  },
})

const conversationStore = useConversationStore()
const { selectConversation } = conversationStore

const { conversations, conversation: selectedConversation } =
  storeToRefs(conversationStore)

const useMessage = useMessageStore()
const { getMessages } = useMessage
const { messages } = storeToRefs(useMessage)

const useUser = useUserStore()

const { ownerInfo, userRecommend } = storeToRefs(useUser)
const { getParticipants } = useUser

const handleClick = async (conv: Conversation) => {
  messages.value = []
  selectConversation(conv)
  await getParticipants(conv.participants)
  
  const currentUserId = ownerInfo?.value?.id || (CookieUtils.get('userId') as string) || ''
  await getMessages(
    conv.id,
    currentUserId
  )
}
</script>
<template>
  <div class="h-full flex flex-col bg-card">
    <div class="flex items-center justify-between py-4 px-4 h-16 border-b border-border">
      <h2 class="text-lg font-bold text-foreground truncate max-w-[200px] my-0 leading-none">
        {{ props.userInfo?.username }}
      </h2>
      <ConversationOption :owner-id="ownerInfo?.id || ''" :userRecommend="userRecommend" />
    </div>
    <div class="flex-1 overflow-y-auto px-2 py-3 space-y-1 no-scrollbar">
      <div 
        @click="handleClick(conversation)"
        class="flex items-center p-3 rounded-xl cursor-pointer transition-all duration-200 border-none select-none"
        :class="selectedConversation?.id === conversation.id 
          ? 'bg-zinc-150 dark:bg-zinc-800/80 shadow-xs' 
          : 'bg-transparent hover:bg-zinc-50 dark:hover:bg-zinc-900/60'"
        v-for="conversation in conversations" 
        :key="conversation.id"
      >
        <ConversationDisplay :conversation="conversation" :userId="ownerInfo?.id" />
      </div>
      <div v-if="!conversations || conversations.length === 0" class="text-center py-8 text-xs text-muted-foreground">
        Không có cuộc trò chuyện nào.
      </div>
    </div>
  </div>
</template>
