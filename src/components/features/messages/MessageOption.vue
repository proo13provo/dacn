<script setup lang="ts">
import { Button } from '@/components/ui/button';
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from '@/components/ui/popover'
import { CircleAlert, Copy, EllipsisVertical, Trash2 } from 'lucide-vue-next';
import { Separator } from '@/components/ui/separator';
import { ref } from 'vue';
defineProps<{ 
    isOwner: boolean
}>()
const isOpen = ref(false)

const handleRecall = () => {
    isOpen.value = false
}
const handleCopy = () => {
    isOpen.value = false
} 
</script>

<template>
    <Popover v-model:open="isOpen">
        <PopoverTrigger as-child>
            <Button class="w-7 h-7 text-zinc-500 dark:text-zinc-400 flex items-center justify-center rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer border-none bg-transparent hover:scale-105 active:scale-95 duration-150 shadow-none" size="icon" variant="ghost">
                <component :is="EllipsisVertical" class="size-4" />
            </Button>
        </PopoverTrigger>
        <PopoverContent
            class="w-36 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl shadow-md p-1 flex flex-col gap-0.5">
            <button v-if="isOwner" @click="handleRecall" class="flex items-center justify-between w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-medium text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors border-none bg-transparent cursor-pointer">
                <span>Thu hồi</span>
                <component :is="Trash2" class="size-3.5" />
            </button>
            <button v-else @click="handleRecall" class="flex items-center justify-between w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-medium text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors border-none bg-transparent cursor-pointer">
                <span>Báo cáo</span>
                <component :is="CircleAlert" class="size-3.5" />
            </button>
            <Separator class="bg-zinc-100 dark:bg-zinc-800 my-0.5" />
            <button @click="handleCopy" class="flex items-center justify-between w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800/80 transition-colors border-none bg-transparent cursor-pointer">
                <span>Sao chép</span>
                <component :is="Copy" class="size-3.5" />
            </button>
        </PopoverContent>
    </Popover>
</template>
