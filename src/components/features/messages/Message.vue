<script setup lang="ts">
import { computed, type PropType } from 'vue'
import { storeToRefs } from 'pinia'
import { useUserStore } from '@/stores/user.store'
import type { Message } from '@/types/message.type'
import ReactPanel from './ReactPanel.vue'
import MessageOption from './MessageOption.vue'
import { Separator } from '@/components/ui/separator'
import { Forward } from 'lucide-vue-next'
import { useMessageStore } from '@/stores/message.store'
import { DEFAULT_BANNER, DEFAULT_AVATAR } from '@/constant/default.constant'

const props = defineProps({
  message: {
    type: Object as PropType<Message>,
    required: true,
  },
  userId: {
    type: String,
    required: true,
  },
})

const handleImageError = (event: Event) => {
  const target = event.target as HTMLImageElement
  if (target) {
    target.src = DEFAULT_BANNER
  }
}

const handleAvatarError = (event: Event) => {
  const target = event.target as HTMLImageElement
  if (target) {
    target.src = DEFAULT_AVATAR
  }
}

const { selectMessage } = useMessageStore()
const useUser = useUserStore()
const { paticipants } = storeToRefs(useUser)
const { setSelectedParticipant } = useUser
const getParticipant = computed(() => {
  return paticipants.value.find(
    (participant) => participant.id === props.message.senderId
  )
})
const handleSelect = (message: Message) => {
  selectMessage(message)
  setSelectedParticipant(getParticipant?.value)
}

const checkSender = () => {
  return props.message.senderId === props.userId
}
</script>
<template>
  <div class="flex w-full m-3" :class="checkSender() ? 'justify-end' : 'justify-start'">
    <div class="relative flex flex-col gap-2 group max-w-full" :class="checkSender() ? 'items-end' : 'items-start'">
      <!-- ACTION BUTTONS -->
      <div
        class="absolute top-1/2 -translate-y-1/2 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-all duration-200 transform scale-90 group-hover:scale-100 z-20 bg-white/95 dark:bg-zinc-900/95 backdrop-blur-md border border-zinc-200/60 dark:border-zinc-800/80 rounded-full p-1 shadow-md"
        :class="checkSender() ? 'right-full mr-3.5' : 'left-full ml-3.5'">

        <ReactPanel :messageId="message.id" :conversationId="message.convId" :userId="userId" />

        <button @click="handleSelect(message)"
          class="w-7 h-7 text-zinc-500 dark:text-zinc-400 flex items-center justify-center rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer border-none bg-transparent hover:scale-105 active:scale-95 duration-150"
          title="Chuyển tiếp">
          <Forward class="size-4" />
        </button>

        <MessageOption :isOwner="checkSender()" />
      </div>

      <!-- IMAGE MESSAGE -->
      <img v-if="message?.file" :src="message.file.url" :alt="message.file.fileName"
        class="object-contain max-w-[70%] max-h-[300px] md:max-h-[400px] rounded-2xl shadow-xs border border-zinc-100 dark:border-zinc-900 hover:scale-[1.01] transition-transform duration-200 cursor-pointer" @error="handleImageError" />

      <!-- TEXT MESSAGE AND SENDER INFO -->
      <div class="flex gap-2.5 max-w-full items-end">
        <!-- Recipient Avatar -->
        <div v-if="getParticipant && !checkSender()" class="flex items-center self-end mb-1 shrink-0">
          <img :src="getParticipant.avatar?.url || DEFAULT_AVATAR" alt="" class="w-8 h-8 rounded-full object-cover border border-zinc-200 dark:border-zinc-800 shadow-2xs hover:scale-105 transition-transform cursor-pointer" @error="handleAvatarError" />
        </div>

        <div class="flex flex-col relative max-w-[150px]" :class="checkSender() ? 'items-end' : 'items-start'">
          <!-- Reply Quote Bubble -->
          <div v-if="message.reply" class="flex flex-col gap-1 w-full mb-1" :class="checkSender() ? 'items-end' : 'items-start'">
            <div class="flex items-center gap-1 text-[10px] text-zinc-400 font-semibold tracking-wider uppercase select-none">
              <span>Đang trả lời {{ getParticipant?.fullname || 'user' }}</span>
            </div>
            <div class="py-1.5 px-3 rounded-xl text-xs bg-zinc-50/80 dark:bg-zinc-900/60 border border-l-2 border-zinc-200 dark:border-zinc-800 border-l-indigo-500 dark:border-l-indigo-400 text-zinc-500 dark:text-zinc-400 w-fit max-w-[280px] truncate opacity-90"
              :class="checkSender() ? 'rounded-br-sm' : 'rounded-bl-sm'">
              {{ message.reply.content }}
            </div>
          </div>

          <!-- Main Text Bubble -->
          <p v-if="message.content" class="py-2.5 px-4 rounded-2xl w-fit text-sm m-0 shadow-2xs break-words min-w-[150px] select-text leading-relaxed tracking-normal transition-all relative"
            :class="checkSender() 
              ? 'bg-gradient-to-br from-indigo-600 via-indigo-500 to-blue-600 text-white rounded-tr-sm border border-indigo-500/20 hover:shadow-xs' 
              : 'bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 rounded-tl-sm border border-zinc-200/60 dark:border-zinc-800/80 hover:shadow-2xs'">
            {{ message.content }}
          </p>

          <!-- Reactions tag -->
          <div v-if="message.reacts && message.reacts.length > 0" 
            class="absolute bottom-[-10px] flex items-center gap-1 bg-white/95 dark:bg-zinc-900/95 backdrop-blur-xs border border-zinc-200/60 dark:border-zinc-800/80 px-2 py-0.5 rounded-full shadow-xs scale-90 hover:scale-95 transition-transform duration-150 cursor-pointer z-10 select-none"
            :class="checkSender() ? 'right-2' : 'left-2'">
            <span v-for="(react, index) in message.reacts" :key="index" class="text-xs">
              {{ react.reactIcon }}
            </span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
