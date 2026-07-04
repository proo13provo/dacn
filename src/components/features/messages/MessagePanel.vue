<script setup lang="ts">
import { Button } from '@/components/ui/button'
import { MessageCircleHeart } from 'lucide-vue-next'

import type { Conversation } from '@/types/conversation.type'
import MessageHeader from './MessageHeader.vue'
import MessageDisplay from './MessageDisplay.vue'
import SentMessage from './SentMessage.vue'
import { ref } from 'vue'

defineProps<{
  conversation?: Conversation
  userId: string
}>()

const messageDisplayRef = ref<InstanceType<typeof MessageDisplay> | null>(null)

const handleMessageSent = () => {
  if (messageDisplayRef.value) {
    messageDisplayRef.value.scrollToBottom()
  }
}

</script>
<template>
  <div class="flex-1 w-full h-full flex flex-col bg-background relative min-h-0">
    <div class="flex flex-col items-center justify-center flex-1 h-full p-6 text-center" v-if="!conversation">
      <component :is="MessageCircleHeart" class="size-20 text-muted-foreground stroke-[1.2] mb-3" />
      <h3 class="text-lg font-semibold my-0">Tin nhắn của bạn</h3>
      <p class="text-sm text-muted-foreground max-w-sm mt-1 mb-4">Gửi ảnh và tin nhắn riêng tư cho bạn bè hoặc nhóm.</p>
      <Button variant="default" class="bg-blue-500 hover:bg-blue-600 text-white font-semibold px-6 py-2 rounded-xl transition-colors cursor-pointer">Gửi tin nhắn</Button>
    </div>
    <div v-else class="flex-1 flex flex-col min-h-0">
      <MessageHeader :isGroup="conversation.isGroup" :groupAvatar="conversation.file?.url || ``"
        :groupname="conversation.name" :userId="userId" />
      <div class="flex-1 relative min-h-0 overflow-y-auto">
        <MessageDisplay ref="messageDisplayRef" :conversation-id="conversation.id" :user-id="userId" />
      </div>
      <SentMessage @message-sent="handleMessageSent" :conversation-id="conversation.id" :sender-id="userId" />
    </div>
  </div>
</template>
