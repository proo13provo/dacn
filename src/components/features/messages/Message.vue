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
  <div class="flex w-full" :class="checkSender() ? 'justify-end' : 'justify-start'">
    <div class="relative flex flex-col gap-2 group" :class="checkSender() ? 'items-end' : 'items-start'">
      <!-- ACTION BUTTONS -->
      <div
        class="absolute top-1/2 -translate-y-1/2 flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-all duration-300 transform scale-95 group-hover:scale-100 z-20 bg-zinc-50/90 dark:bg-zinc-900/90 backdrop-blur-md border border-zinc-200/60 dark:border-zinc-800/60 rounded-full py-1 px-2.5 shadow-md"
        :class="checkSender() ? 'right-full mr-3' : 'left-full ml-3'">

        <ReactPanel :messageId="message.id" :conversationId="message.convId" :userId="userId" />

        <button @click="handleSelect(message)"
          class="w-7 h-7 dark:text-zinc-300 text-zinc-600 flex items-center justify-center rounded-full hover:bg-zinc-200/60 dark:hover:bg-zinc-800/60 transition-colors cursor-pointer border-0"
          title="Chuyển tiếp">
          <Forward class="size-4" />
        </button>

        <MessageOption :isOwner="checkSender()" />
      </div>

      <!-- IMAGE MESSAGE -->
      <img v-if="message?.file" :src="message.file.url" :alt="message.file.fileName"
        class="object-contain max-w-[400px] max-h-[400px] rounded-lg" @error="handleImageError" />

      <!-- TEXT MESSAGE -->
      <div class="flex relative gap-2">
        <div v-if="getParticipant && !checkSender()" class="flex items-center gap-2">
          <img :src="getParticipant.avatar?.url || ''" alt="" class="w-8 h-8 rounded-full" @error="handleAvatarError" />
        </div>
        <div class="flex gap-2 relative flex-col" :class="checkSender() ? 'items-end' : 'items-start'">
          <div v-if="message.reply" class="flex items-center gap-2 flex-col mt-2">
            <p class="m-0 text-gray-600">
              {{ getParticipant?.fullname }} đã trả lời :
            </p>
            <div class="flex items-center gap-2 w-full" :class="checkSender() ? 'justify-end' : 'justify-start'">
              <Separator v-if="!checkSender()" class="bg-gray-700 rounded-full border-2 border-gray-700 h-full"
                orientation="vertical" />
              <p class="py-2 px-4 rounded-2xl text-white w-fit bg-gray-700 m-0">
                {{ message.reply.content }}
              </p>
              <Separator v-if="checkSender()" class="bg-gray-700 rounded-full border-2 border-gray-700 h-full"
                orientation="vertical" />
            </div>
          </div>

          <p v-if="message.content" class="py-2 px-4 rounded-2xl w-fit"
            :class="checkSender() ? 'bg-blue-500  text-white' : 'dark:bg-gray-600 bg-gray-300 text-black dark:text-white'">
            {{ message.content }}
          </p>
          <div :class="checkSender() ? '' : 'right-1/2'"
            class="absolute bottom-0 -translate-x-1/2 flex items-center gap-2 transition-opacity duration-150">
            <span v-for="(react, index) in message.reacts" :key="index">
              {{ react.reactIcon }}
            </span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
