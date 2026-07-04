<script setup lang="ts">
import { Button } from '@/components/ui/button'
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import type { RecommentUser, UserInfo } from '@/types/user.type';
import { MessageSquarePlus } from 'lucide-vue-next';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar'
import { ref, watch } from 'vue';
import type { CreateConversation } from '@/types/conversation.type';
import { useConversationStore } from '@/stores/conversation.store';
import { searchUsersApi } from '@/services/api/user.api';
import { toast } from 'vue-sonner';

const props = defineProps<{
    userRecommend: RecommentUser[],
    ownerId : string
}>()

const useConversation = useConversationStore();
const {createConversation} = useConversation

const selectedUser = ref<string[]>([props.ownerId])
const searchQuery = ref('');
const searchResults = ref<UserInfo[]>([]);
const isSearching = ref(false);
const displayedUsers = ref<(RecommentUser | UserInfo)[]>(props.userRecommend);

const handleSelected = (userId: string) => {
    if (selectedUser.value.includes(userId)) {
        selectedUser.value = selectedUser.value.filter((id) => id !== userId)
    } else {
        selectedUser.value.push(userId)
    }
}

// Debounced search watcher
let timeoutId: any = null;
watch(searchQuery, (newQuery) => {
  if (timeoutId) clearTimeout(timeoutId);
  const trimmed = newQuery.trim();
  if (!trimmed) {
    searchResults.value = [];
    displayedUsers.value = props.userRecommend;
    return;
  }
  isSearching.value = true;
  timeoutId = setTimeout(async () => {
    try {
      const resp = await searchUsersApi(trimmed);
      if (resp) {
        searchResults.value = resp;
        displayedUsers.value = searchResults.value;
      }
    } catch (err) {
      console.error('Failed to search users:', err);
    } finally {
      isSearching.value = false;
    }
  }, 300);
});

watch(() => props.userRecommend, (newVal) => {
  if (!searchQuery.value.trim()) {
    displayedUsers.value = newVal;
  }
}, { deep: true });

const hanldeCreateConversation = async () => {
    const dto: CreateConversation = {
        participants: selectedUser.value,
        isGroup: selectedUser.value.length > 2 ? true : false,
        name: selectedUser.value.length > 2 ? 'Nhóm trò chuyện !' : 'Trò chuyện cá nhân',
        owner: props.ownerId,
        latest: null
    }
    await createConversation(dto)
    toast.success('Tạo cuộc trò chuyện thành công !')
}
</script>

<template>
    <Dialog>
        <DialogTrigger as-child>
            <Button class="shadow-none bg-transparent hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:text-white text-black font-semibold h-9 px-3 border-none cursor-pointer">
                Tạo
                <component :is="MessageSquarePlus" class="size-4 ml-1" />
            </Button>
        </DialogTrigger>
        <DialogContent class="max-w-[450px] bg-white dark:bg-zinc-900 p-0 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-xl overflow-hidden">
            <DialogHeader class="pt-4 px-6">
                <DialogTitle class="text-center text-zinc-950 dark:text-zinc-50 font-bold text-base m-0">Tin nhắn mới</DialogTitle>
            </DialogHeader>
            <Separator class="bg-zinc-100 dark:bg-zinc-800 my-2" />

            <div class="flex items-center gap-3 py-1 px-6">
                <span class="font-bold text-sm text-zinc-950 dark:text-zinc-50 shrink-0">Tới :</span>
                <Input 
                    v-model="searchQuery"
                    class="flex-1 border-none bg-transparent text-sm text-zinc-800 dark:text-zinc-200 placeholder-zinc-400 shadow-none focus-visible:ring-0 h-9 p-0" 
                    type="text"
                    placeholder="Nhập tên người dùng hoặc username..." 
                />
            </div>
            <Separator class="bg-zinc-100 dark:bg-zinc-800 m-0" />
            
            <div class="flex flex-col px-6 py-4">
                <p class="font-bold text-xs text-zinc-400 uppercase tracking-wider mb-2 mt-0">
                    {{ searchQuery.trim() ? 'Kết quả tìm kiếm' : 'Gợi ý' }}
                </p>
                
                <ul class="list-none w-full p-0 m-0 max-h-[250px] overflow-y-auto space-y-1 no-scrollbar">
                    <li 
                        @click="handleSelected(user.id)"
                        class="flex justify-between items-center hover:bg-zinc-50 dark:hover:bg-zinc-800/50 px-3 py-2 rounded-xl cursor-pointer transition-colors border border-transparent"
                        v-for="user in displayedUsers" 
                        :key="user.id"
                    >
                        <div class="flex items-center gap-3">
                            <Avatar class="h-10 w-10 rounded-full border border-zinc-200 dark:border-zinc-800 shrink-0">
                                <AvatarImage class="object-cover" :src="user.avatar?.url ?? ''" :alt="user.username ?? ''" />
                                <AvatarFallback class="rounded-lg">CN</AvatarFallback>
                            </Avatar>
                            <div class="flex flex-col items-start min-w-0">
                                <span class="text-sm font-semibold text-zinc-950 dark:text-zinc-50 truncate max-w-[180px]">{{ user.fullname }}</span>
                                <span class="text-xs text-zinc-400 truncate max-w-[180px]">@{{ user.username }}</span>
                            </div>
                        </div>
                        <input 
                            :id="user.id" 
                            type="checkbox" 
                            :checked="selectedUser.includes(user.id)"
                            class="size-4.5 rounded border-zinc-300 dark:border-zinc-700 text-blue-500 focus:ring-blue-500 cursor-pointer accent-blue-500" 
                            @click.stop="handleSelected(user.id)"
                        />
                    </li>
                    <li v-if="displayedUsers.length === 0 && !isSearching" class="text-center py-6 text-sm text-zinc-400">
                        Không tìm thấy người dùng
                    </li>
                    <li v-if="isSearching" class="text-center py-6 text-sm text-zinc-400">
                        Đang tìm kiếm...
                    </li>
                </ul>
                <Button 
                    @click="hanldeCreateConversation" 
                    class="w-full bg-blue-500 hover:bg-blue-600 text-white font-semibold text-sm py-2.5 rounded-xl cursor-pointer mt-4 border-none shadow-sm transition-colors"
                >
                    Tạo cuộc trò chuyện
                </Button>
            </div>
        </DialogContent>
    </Dialog>
</template>
