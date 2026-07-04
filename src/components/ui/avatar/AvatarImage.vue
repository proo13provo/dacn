<script setup lang="ts">
import type { AvatarImageProps } from "reka-ui"
import { AvatarImage } from "reka-ui"
import { ref, watch } from 'vue'

import { DEFAULT_AVATAR } from "@/constant/default.constant"

const props = defineProps<AvatarImageProps>()

const fallbackAvatar = DEFAULT_AVATAR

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
