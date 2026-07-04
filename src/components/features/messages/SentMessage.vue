<script setup lang="ts">
import Upload from '@/components/common/file/Upload.vue'
import EmojiPicker from '@/components/common/icon/EmojiPicker.vue'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { useMessageStore } from '@/stores/message.store'
import { useUploadStore } from '@/stores/upload.store'
import type { NewMessage } from '@/types/message.type'
import { Image, X } from 'lucide-vue-next'
import { storeToRefs } from 'pinia'
import { ref } from 'vue'
import { toast } from 'vue-sonner'
import { useUserStore } from '@/stores/user.store'

const props = defineProps({
  conversationId: {
    type: String,
    required: true,
  },
  senderId: {
    type: String,
    required: true,
  },
})

const emit = defineEmits(['message-sent'])
const useUser = useUserStore()
const { selectedParticipant  } = storeToRefs(useUser)
const useUpload = useUploadStore()
const { multipleFile } = storeToRefs(useUpload)

const content = ref('')

const onSelectEmoji = (emoji: { i: string }) => {
  content.value += emoji.i
}
const useMessage = useMessageStore()
const { sendMessage } = useMessage
const { message } = storeToRefs(useMessage)
// Xử lý upload file
const handleClickMessage = async () => {
  if (
    content.value.trim() === '' &&
    (!multipleFile.value || multipleFile.value.length === 0)
  )
    return

  const messageCreate: NewMessage = {
    convId: props.conversationId,
    content: content?.value,
    senderId: props.senderId,
    file: multipleFile?.value?.[0],
    replyId: message?.value?.id || '',
  }
  await sendMessage(messageCreate)
  emit('message-sent')
  toast.success('Gửi tin nhắn thành công')
  content.value = ''
  multipleFile.value = []
  message.value = null

}
</script>

<template>
  <div class="w-full bg-background border-t border-border p-3 flex-none">
    <div class="flex flex-col border border-zinc-200 dark:border-zinc-800 rounded-2xl bg-zinc-100/50 dark:bg-zinc-900/40 p-2 relative">
      <Button v-if="message" @click="message = null" class="absolute top-2 right-2 p-1.5 h-auto text-muted-foreground hover:text-red-500 hover:bg-transparent bg-transparent border-none cursor-pointer shadow-none">
        <component :is="X" class="size-4" />
      </Button>
      
      <div v-if="multipleFile && multipleFile.length > 0" class="w-16 h-16 ml-2 self-start relative mb-2">
        <img :src="multipleFile[0]?.url" class="w-full h-full object-cover rounded-xl border border-border" />
        <button @click="multipleFile = []"
          class="absolute -top-1.5 -right-1.5 bg-zinc-500 hover:bg-red-500 text-white rounded-full p-0.5 w-4 h-4 flex items-center justify-center text-[10px] cursor-pointer border-none shadow-xs">
          <component :is="X" class="size-3" />
        </button>
      </div>
      
      <div v-if="message" class="ml-2 self-start relative mb-2 gap-0.5 flex flex-col pr-8">
        <p class="m-0 text-[11px] text-muted-foreground">Đang trả lời : <span class="font-semibold text-foreground">{{ selectedParticipant?.fullname }}</span>
        </p>
        <span class="text-xs text-muted-foreground truncate max-w-md">
          {{ message?.content }}
        </span>
      </div>
      
      <div class="flex items-center gap-1.5 w-full">
        <EmojiPicker class="hover:scale-105 shrink-0" @selected="onSelectEmoji" />

        <Input v-model="content" @keydown.enter.prevent="handleClickMessage"
          class="border-none bg-transparent shadow-none dark:text-white flex-1 focus-visible:ring-0 focus-visible:ring-offset-0 text-sm h-9" placeholder="Nhập tin nhắn...." />

        <!-- Upload chỉ hiển thị khi input rỗng -->
        <Upload v-if="content.trim() === '' && (!multipleFile || multipleFile.length === 0)" class="border-0 shadow-none shrink-0" :icon="Image" />
        
        <Button @click="handleClickMessage" v-if="
          content.trim() !== '' || (multipleFile && multipleFile.length > 0)
        " class="text-blue-500 hover:text-blue-600 px-4 py-1.5 font-bold rounded-full bg-transparent hover:bg-blue-50/10 cursor-pointer text-sm shrink-0">
          Gửi
        </Button>
      </div>
    </div>
  </div>
</template>
