<script setup lang="ts">
import type { AvatarImageProps } from "reka-ui"
import { AvatarImage } from "reka-ui"
import { ref, watch } from 'vue'

const props = defineProps<AvatarImageProps>()

const fallbackAvatar = "https://ysachocrphmykusczuke.supabase.co/storage/v1/object/public/files/a94b0855-0bc4-4f4a-a87d-5aaf99e84da1.jpg"

const currentSrc = ref(props.src || fallbackAvatar)

watch(() => props.src, (newSrc) => {
  currentSrc.value = newSrc || fallbackAvatar
})

const handleError = () => {
  if (currentSrc.value !== fallbackAvatar) {
    currentSrc.value = fallbackAvatar
  }
}
</script>

<template>
  <AvatarImage
    data-slot="avatar-image"
    v-bind="props"
    :src="currentSrc"
    @error="handleError"
    class="aspect-square size-full"
  >
    <slot />
  </AvatarImage>
</template>
