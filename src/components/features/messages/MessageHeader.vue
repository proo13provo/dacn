<script setup lang="ts">
import { useUserStore } from '@/stores/user.store'
import { useConversationStore } from '@/stores/conversation.store'
import { storeToRefs } from 'pinia'
import { Phone, Cctv, EllipsisVertical, UserPlus, FileEdit, Trash } from 'lucide-vue-next'
import { computed, ref } from 'vue'
import { DEFAULT_AVATAR } from '@/constant/default.constant'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar'
import { toast } from 'vue-sonner'

const props = defineProps({
    isGroup: Boolean,
    groupAvatar: String,
    groupname: String,
    userId: String,
})

const useUser = useUserStore()
const { paticipants, userRecommend } = storeToRefs(useUser)

const conversationStore = useConversationStore()
const { conversation } = storeToRefs(conversationStore)
const { renameConversation, addUser, deleteConversation } = conversationStore

const otherUser = computed(() => {
    return paticipants.value.find((p) => p.id !== props.userId)
})

const avatar = computed(() => {
    if (props.isGroup) {
        if(props.groupAvatar){
            return props.groupAvatar
        }
        return '/src/assets/group-svgrepo-com.svg'
    }
    if (!otherUser.value?.avatar) {
        return DEFAULT_AVATAR
    }
   
    return otherUser.value?.avatar?.url
})

const handleAvatarError = (event: Event) => {
  const target = event.target as HTMLImageElement
  if (target) {
    target.src = DEFAULT_AVATAR
  }
}

// Dialog States
const isRenameOpen = ref(false)
const isAddMemberOpen = ref(false)

// Rename state
const newNameVal = ref("")
const openRename = () => {
    newNameVal.value = props.isGroup ? (props.groupname || "") : (conversation.value?.name || "")
    isRenameOpen.value = true
}
const handleRename = async () => {
    if (!newNameVal.value.trim()) {
        toast.error("Vui lòng nhập tên cuộc trò chuyện!")
        return
    }
    if (conversation.value) {
        await renameConversation(conversation.value.id, props.userId || "", newNameVal.value)
        toast.success("Đổi tên cuộc trò chuyện thành công!")
        isRenameOpen.value = false
    }
}

// Add member state
const addableUsers = computed(() => {
    if (!conversation.value) return []
    return userRecommend.value.filter(
        u => !conversation.value?.participants.includes(u.id) && u.id !== props.userId
    )
})
const handleAddParticipant = async (targetUserId: string) => {
    if (conversation.value) {
        await addUser(conversation.value.id, [targetUserId])
        toast.success("Thêm thành viên thành công!")
    }
}

// Delete state
const isDeleteOpen = ref(false)
const handleDelete = async () => {
    if (conversation.value) {
        try {
            await deleteConversation(conversation.value.id, props.userId || "")
            toast.success("Xóa cuộc trò chuyện thành công!")
            isDeleteOpen.value = false
        } catch (error) {
            toast.error("Không thể xóa cuộc trò chuyện!")
        }
    }
}
</script>

<template>
  <div class="w-full h-16 bg-background flex items-center justify-between border-b border-border z-10 flex-none">

    <div class="flex items-center gap-3">
      <Avatar class="h-10 w-10 rounded-full border border-border shrink-0">
        <AvatarImage class="object-cover" :src="avatar || ''" @error="handleAvatarError" />
        <AvatarFallback>CN</AvatarFallback>
      </Avatar>

      <div class="flex flex-col items-start">
        <h5 class="font-bold text-sm text-foreground m-0 leading-tight">
          {{ isGroup ? groupname : (otherUser?.username || otherUser?.fullname) }}
        </h5>
        <p class="text-[11px] text-muted-foreground m-0" v-if="!isGroup && otherUser?.fullname">
          {{ otherUser.fullname }}
        </p>
      </div>
    </div>

    <div class="flex gap-4 items-center">
      <Phone class="size-5 cursor-pointer hover:text-primary transition-colors text-muted-foreground" />
      <Cctv class="size-5 cursor-pointer hover:text-primary transition-colors text-muted-foreground" />
      
      <DropdownMenu>
        <DropdownMenuTrigger as-child>
          <EllipsisVertical class="size-5 cursor-pointer hover:text-primary transition-colors text-muted-foreground" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" class="w-52 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl shadow-lg p-1.5">
          <DropdownMenuItem @click="openRename" class="flex items-center gap-2.5 px-3 py-2 rounded-lg cursor-pointer hover:bg-zinc-150 dark:hover:bg-zinc-800 transition-colors text-sm text-zinc-950 dark:text-zinc-50 border-none bg-transparent">
            <FileEdit class="size-4" />
            <span>Đổi tên cuộc trò chuyện</span>
          </DropdownMenuItem>
          <DropdownMenuItem v-if="isGroup" @click="isAddMemberOpen = true" class="flex items-center gap-2.5 px-3 py-2 rounded-lg cursor-pointer hover:bg-zinc-150 dark:hover:bg-zinc-800 transition-colors text-sm text-zinc-950 dark:text-zinc-50 border-none bg-transparent">
            <UserPlus class="size-4" />
            <span>Thêm thành viên</span>
          </DropdownMenuItem>
          <DropdownMenuItem @click="isDeleteOpen = true" class="flex items-center gap-2.5 px-3 py-2 rounded-lg cursor-pointer hover:bg-zinc-150 dark:hover:bg-zinc-800 transition-colors text-sm text-red-600 dark:text-red-400 border-none bg-transparent">
            <Trash class="size-4" />
            <span>Xóa cuộc trò chuyện</span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  </div>

    <!-- Rename Dialog -->
    <Dialog :open="isRenameOpen" @update:open="isRenameOpen = $event">
        <DialogContent class="max-w-[400px] bg-white dark:bg-zinc-900 p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-xl">
            <DialogHeader class="mb-4">
                <DialogTitle class="text-lg font-bold text-zinc-900 dark:text-zinc-100 m-0">Đổi tên cuộc trò chuyện</DialogTitle>
            </DialogHeader>
            <div class="flex flex-col gap-4">
                <Input v-model="newNameVal" placeholder="Nhập tên mới..." class="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl px-3 py-2 text-sm shadow-none" />
                <div class="flex justify-end gap-2.5">
                    <Button @click="isRenameOpen = false" variant="ghost" class="rounded-xl px-4 py-2 text-sm cursor-pointer">Hủy</Button>
                    <Button @click="handleRename" class="bg-blue-500 hover:bg-blue-600 dark:bg-blue-600 dark:hover:bg-blue-700 text-white rounded-xl px-4 py-2 text-sm cursor-pointer transition-colors shadow-sm">Lưu</Button>
                </div>
            </div>
        </DialogContent>
    </Dialog>

    <!-- Add Member Dialog -->
    <Dialog :open="isAddMemberOpen" @update:open="isAddMemberOpen = $event">
        <DialogContent class="max-w-[450px] bg-white dark:bg-zinc-900 p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-xl">
            <DialogHeader class="mb-4">
                <DialogTitle class="text-lg font-bold text-zinc-900 dark:text-zinc-100 m-0">Thêm thành viên</DialogTitle>
            </DialogHeader>
            <div class="flex flex-col gap-4">
                <p class="text-sm font-semibold text-zinc-500 my-0">Gợi ý thành viên :</p>
                <ul class="list-none w-full p-0 my-0 max-h-[300px] overflow-y-auto space-y-2">
                    <li v-for="user in addableUsers" :key="user.id" class="flex justify-between items-center bg-zinc-50 dark:bg-zinc-950 px-4 py-2.5 rounded-xl border border-zinc-100 dark:border-zinc-900">
                        <div class="flex items-center gap-3">
                            <Avatar class="h-10 w-10 rounded-full border border-zinc-200 dark:border-zinc-800">
                                <AvatarImage class="object-cover" :src="user.avatar?.url ?? ''" :alt="user.username ?? ''" />
                                <AvatarFallback class="rounded-lg">CN</AvatarFallback>
                            </Avatar>
                            <div class="flex flex-col">
                                <span class="font-bold text-sm text-zinc-950 dark:text-zinc-50">{{ user.fullname }}</span>
                                <span class="text-xs text-zinc-400">@{{ user.username }}</span>
                            </div>
                        </div>
                        <Button @click="handleAddParticipant(user.id)" class="bg-blue-500 hover:bg-blue-600 text-white font-semibold text-xs px-3.5 py-1.5 rounded-lg cursor-pointer transition-colors shadow-xs">Thêm</Button>
                    </li>
                    <li v-if="addableUsers.length === 0" class="text-center py-6 text-sm text-zinc-400">
                        Không có thành viên mới nào để thêm.
                    </li>
                </ul>
                <div class="flex justify-end pt-2">
                    <Button @click="isAddMemberOpen = false" variant="ghost" class="rounded-xl px-4 py-2 text-sm cursor-pointer">Đóng</Button>
                </div>
            </div>
        </DialogContent>
    </Dialog>

    <!-- Confirm Delete Dialog -->
    <Dialog :open="isDeleteOpen" @update:open="isDeleteOpen = $event">
        <DialogContent class="max-w-[400px] bg-white dark:bg-zinc-900 p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-xl">
            <DialogHeader class="mb-4">
                <DialogTitle class="text-lg font-bold text-red-600 dark:text-red-400 m-0">Xóa cuộc trò chuyện</DialogTitle>
            </DialogHeader>
            <div class="flex flex-col gap-4">
                <p class="text-sm text-zinc-600 dark:text-zinc-400 my-0">
                    Bạn có chắc chắn muốn xóa cuộc trò chuyện này? Hành động này sẽ xóa toàn bộ tin nhắn và không thể hoàn tác.
                </p>
                <div class="flex justify-end gap-2.5">
                    <Button @click="isDeleteOpen = false" variant="ghost" class="rounded-xl px-4 py-2 text-sm cursor-pointer">Hủy</Button>
                    <Button @click="handleDelete" class="bg-red-500 hover:bg-red-600 dark:bg-red-600 dark:hover:bg-red-700 text-white rounded-xl px-4 py-2 text-sm cursor-pointer transition-colors shadow-sm">Xóa</Button>
                </div>
            </div>
        </DialogContent>
    </Dialog>
</template>
