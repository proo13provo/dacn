<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch, nextTick } from 'vue'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import {
  getAiStatusApi,
  triggerAiSummaryApi,
  getDocumentSummaryApi,
  chatWithDocumentApi,
} from '@/services/api/post.api'
import type { Post } from '@/types/post.type'
import {
  Brain,
  MessageSquareCode,
  FileText,
  Sparkles,
  Loader2,
  Send,
  BookOpen,
  AlertCircle,
  HelpCircle,
  CornerDownRight,
} from 'lucide-vue-next'
import { toast } from 'vue-sonner'

const props = defineProps<{
  post: Post
}>()

// AI Job State
const aiState = ref({
  ai_index_job_id: props.post.ai_index_job_id || null,
  ai_summary_job_id: props.post.ai_summary_job_id || null,
  ai_status: props.post.ai_status || 'IDLE',
  chat_ready: props.post.chat_ready || false,
  summary_ready: props.post.summary_ready || false,
})

// Dialog open states
const isChatOpen = ref(false)
const isSummaryOpen = ref(false)

// Polling interval reference
const pollingInterval = ref<any>(null)

// Chat logic states
const chatMessages = ref<Array<{ sender: 'user' | 'ai'; text: string; citations?: any[] }>>([])
const inputQuestion = ref('')
const isChatLoading = ref(false)
const chatLoadingStepText = ref('')
let stepTimer: any = null

// Summary text state
const summaryData = ref<{ summary_text?: string; key_points?: string[] } | null>(null)
const isSummaryLoading = ref(false)

// Scroll container reference for Chat Dialog
const chatScrollContainer = ref<HTMLElement | null>(null)

// Check status from BE
const checkAiStatus = async () => {
  try {
    const data = await getAiStatusApi(props.post._id)
    if (data) {
      aiState.value = {
        ai_index_job_id: data.ai_index_job_id,
        ai_summary_job_id: data.ai_summary_job_id,
        ai_status: data.ai_status,
        chat_ready: data.chat_ready,
        summary_ready: data.summary_ready,
      }
    }

    // Stop polling if complete or failed
    if (
      aiState.value.ai_status === 'READY' ||
      aiState.value.ai_status === 'FAILED' ||
      aiState.value.ai_status === 'IDLE'
    ) {
      stopPolling()
    }
  } catch (error) {
    console.error('Error fetching AI status:', error)
  }
}

const startPolling = () => {
  if (pollingInterval.value) return
  checkAiStatus()
  pollingInterval.value = setInterval(checkAiStatus, 3000)
}

const stopPolling = () => {
  if (pollingInterval.value) {
    clearInterval(pollingInterval.value)
    pollingInterval.value = null
  }
}

// Summary Action
const loadSummary = async () => {
  if (summaryData.value) return // already loaded
  isSummaryLoading.value = true
  try {
    const res = await getDocumentSummaryApi(props.post._id, props.post.author)
    if (res) {
      summaryData.value = {
        summary_text: res.summary_text,
        key_points: res.key_points || [],
      }
    }
  } catch (error: any) {
    console.error('Failed to get summary:', error)
    toast.error('Không thể lấy tóm tắt: ' + (error.message || 'Lỗi hệ thống'))
  } finally {
    isSummaryLoading.value = false
  }
}

// Chat Action
const scrollChatToBottom = () => {
  nextTick(() => {
    if (chatScrollContainer.value) {
      chatScrollContainer.value.scrollTop = chatScrollContainer.value.scrollHeight
    }
  })
}

const handleSendChatMessage = async () => {
  const question = inputQuestion.value.trim()
  if (!question || isChatLoading.value) return

  chatMessages.value.push({ sender: 'user', text: question })
  inputQuestion.value = ''
  scrollChatToBottom()

  isChatLoading.value = true
  chatLoadingStepText.value = 'AI đang tìm nội dung liên quan trong tài liệu...'

  // Transition loading text after 2.5s
  stepTimer = setTimeout(() => {
    chatLoadingStepText.value = 'AI đang phân tích câu trả lời...'
  }, 2500)

  try {
    const res = await chatWithDocumentApi(props.post._id, question, 5, props.post.author)
    if (res) {
      chatMessages.value.push({
        sender: 'ai',
        text: res.answer,
        citations: res.citations || [],
      })
    }
  } catch (error: any) {
    console.error('Chat failed:', error)
    chatMessages.value.push({
      sender: 'ai',
      text: 'Xin lỗi, đã xảy ra lỗi trong quá trình xử lý câu hỏi của bạn: ' + (error.message || 'Lỗi kết nối'),
    })
  } finally {
    clearTimeout(stepTimer)
    isChatLoading.value = false
    scrollChatToBottom()
  }
}

// Toggle Citation Visibility
const activeCitationIndex = ref<number | null>(null)
const toggleCitation = (index: number) => {
  if (activeCitationIndex.value === index) {
    activeCitationIndex.value = null
  } else {
    activeCitationIndex.value = index
  }
}

onMounted(() => {
  // Always fetch latest status on mount to self-heal and trigger auto-indexing on BE if not indexed yet.
  checkAiStatus()
  
  // If status is already indexing or summarizing, start polling
  if (aiState.value.ai_status === 'INDEXING' || aiState.value.ai_status === 'SUMMARIZING') {
    startPolling()
  }
})

onUnmounted(() => {
  stopPolling()
  clearTimeout(stepTimer)
})

// Watch state changes to start/stop polling reactively
watch(
  () => aiState.value.ai_status,
  (newStatus) => {
    if (newStatus === 'INDEXING' || newStatus === 'SUMMARIZING') {
      startPolling()
    } else {
      stopPolling()
    }
  }
)
</script>

<template>
  <div class="my-3 px-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-linear-to-b from-zinc-50/50 to-zinc-100/30 dark:from-zinc-950/40 dark:to-zinc-900/10 backdrop-blur-md shadow-xs">
    
    <!-- HEADER BAR -->
    <div class="flex items-center justify-between mb-3.5">
      <div class="flex items-center gap-2 text-zinc-800 dark:text-zinc-200 font-semibold text-[13px] tracking-wide uppercase">
        <Brain class="h-4.5 w-4.5 text-indigo-500 animate-pulse" />
        <span>Trợ lý tài liệu AI</span>
      </div>
      
      <!-- STATUS TEXTS -->
      <div class="flex items-center gap-1.5">
        <span v-if="aiState.ai_status === 'INDEXING'" class="flex items-center gap-1 text-[11px] font-medium text-amber-600 dark:text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded-full border border-amber-500/20">
          <Loader2 class="h-3 w-3 animate-spin" />
          AI đang phân tích tài liệu...
        </span>
        <span v-else-if="aiState.ai_status === 'SUMMARIZING'" class="flex items-center gap-1 text-[11px] font-medium text-sky-600 dark:text-sky-400 bg-sky-500/10 px-2 py-0.5 rounded-full border border-sky-500/20">
          <Loader2 class="h-3 w-3 animate-spin" />
          AI đang tóm tắt tài liệu...
        </span>
        <span v-else-if="aiState.chat_ready && !aiState.summary_ready && aiState.ai_status !== 'SUMMARIZING'" class="flex items-center gap-1 text-[11px] font-medium text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
          <Sparkles class="h-3 w-3" />
          Sẵn sàng Chat
        </span>
        <span v-else-if="aiState.ai_status === 'READY'" class="flex items-center gap-1 text-[11px] font-medium text-violet-600 dark:text-violet-400 bg-violet-500/10 px-2 py-0.5 rounded-full border border-violet-500/20">
          <Sparkles class="h-3 w-3 animate-bounce" />
          Đã phân tích xong
        </span>
        <span v-else-if="aiState.ai_status === 'FAILED'" class="flex items-center gap-1 text-[11px] font-medium text-rose-600 dark:text-rose-400 bg-rose-500/10 px-2 py-0.5 rounded-full border border-rose-500/20">
          <AlertCircle class="h-3 w-3" />
          AI phân tích thất bại
        </span>
      </div>
    </div>

    <!-- BUTTONS SECTION -->
    <div class="grid grid-cols-2 gap-3.5">
      
      <!-- CHAT WITH DOCS BUTTON -->
      <Dialog v-model:open="isChatOpen">
        <DialogTrigger as-child>
          <Button
            variant="outline"
            class="flex items-center justify-center gap-2 h-10 rounded-lg text-xs font-semibold uppercase tracking-wider transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
            :class="aiState.chat_ready 
              ? 'border-indigo-500/30 dark:border-indigo-400/20 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/20' 
              : 'border-zinc-200 dark:border-zinc-800 text-zinc-400 dark:text-zinc-600 cursor-not-allowed'"
            :disabled="!aiState.chat_ready"
          >
            <MessageSquareCode class="h-4.5 w-4.5 flex-shrink-0" />
            <span>Chat với tài liệu</span>
          </Button>
        </DialogTrigger>

        <!-- CHAT DIALOG CONTENT -->
        <DialogContent class="sm:max-w-[480px] h-[550px] flex flex-col p-0 overflow-hidden bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 shadow-2xl rounded-2xl">
          <DialogHeader class="px-5 py-4 border-b border-zinc-100 dark:border-zinc-900 bg-zinc-50/50 dark:bg-zinc-950/50 flex-shrink-0">
            <DialogTitle class="flex items-center gap-2 text-zinc-900 dark:text-zinc-100 text-base font-bold">
              <Brain class="h-5 w-5 text-indigo-500" />
              Hỏi đáp với tài liệu
            </DialogTitle>
          </DialogHeader>

          <!-- MESSAGES CONTAINER -->
          <div ref="chatScrollContainer" class="flex-1 overflow-y-auto px-5 py-4 space-y-4 scroll-smooth min-h-0">
            <div v-if="chatMessages.length === 0" class="flex flex-col items-center justify-center h-full text-center p-6 space-y-3">
              <div class="h-12 w-12 rounded-2xl bg-indigo-500/10 flex items-center justify-center text-indigo-500">
                <HelpCircle class="h-6 w-6" />
              </div>
              <div>
                <h4 class="text-zinc-800 dark:text-zinc-200 text-sm font-semibold mb-1">Tôi có thể giúp gì cho bạn?</h4>
                <p class="text-zinc-400 dark:text-zinc-500 text-xs max-w-[280px]">Hãy hỏi tôi về nội dung, dữ liệu hoặc các bài tập trong tài liệu đính kèm.</p>
              </div>
            </div>

            <div
              v-for="(msg, idx) in chatMessages"
              :key="idx"
              class="flex flex-col max-w-[85%]"
              :class="msg.sender === 'user' ? 'ml-auto items-end' : 'mr-auto items-start'"
            >
              <!-- Bubble -->
              <div
                class="px-4 py-2.5 rounded-2xl text-sm leading-relaxed"
                :class="msg.sender === 'user'
                  ? 'bg-indigo-600 text-white rounded-tr-none'
                  : 'bg-zinc-100 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-200 rounded-tl-none border border-zinc-200/50 dark:border-zinc-800/40'"
              >
                {{ msg.text }}
              </div>

              <!-- AI Citations / Sources -->
              <div v-if="msg.sender === 'ai' && msg.citations && msg.citations.length > 0" class="mt-1.5 w-full flex flex-col gap-1">
                <span class="text-[10px] font-bold text-zinc-400 dark:text-zinc-500 tracking-wider uppercase ml-1">Nguồn tham khảo:</span>
                <div class="flex flex-wrap gap-1">
                  <button
                    v-for="(cite, cIdx) in msg.citations"
                    :key="cIdx"
                    @click="toggleCitation(idx * 100 + cIdx)"
                    class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-zinc-200/60 dark:bg-zinc-800/70 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-300/60 dark:hover:bg-zinc-700/70 border border-zinc-300/20 transition-all cursor-pointer"
                  >
                    <BookOpen class="h-3 w-3" />
                    Trang {{ cite.page_number }}
                  </button>
                </div>
                
                <!-- Expanded Citation Preview -->
                <div v-for="(cite, cIdx) in msg.citations" :key="'preview-'+cIdx">
                  <div
                    v-if="activeCitationIndex === (idx * 100 + cIdx)"
                    class="mt-1.5 p-2 rounded-lg bg-zinc-50 dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 text-[11px] leading-normal text-zinc-600 dark:text-zinc-400 animate-slide-down flex items-start gap-1"
                  >
                    <CornerDownRight class="h-3.5 w-3.5 text-zinc-400 flex-shrink-0 mt-0.5" />
                    <span>{{ cite.content_preview }}</span>
                  </div>
                </div>
              </div>
            </div>

            <!-- LOADING BUBBLE -->
            <div v-if="isChatLoading" class="flex flex-col max-w-[85%] mr-auto items-start">
              <div class="px-4 py-2.5 rounded-2xl bg-zinc-100 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-200 rounded-tl-none border border-zinc-200/50 dark:border-zinc-800/40 flex items-center gap-2">
                <Loader2 class="h-4 w-4 animate-spin text-indigo-500" />
                <span class="text-xs text-zinc-500 dark:text-zinc-400 font-medium italic animate-pulse">
                  {{ chatLoadingStepText }}
                </span>
              </div>
            </div>
          </div>

          <!-- INPUT FORM -->
          <form @submit.prevent="handleSendChatMessage" class="p-3 border-t border-zinc-100 dark:border-zinc-900 bg-zinc-50/50 dark:bg-zinc-950/20 flex gap-2 items-center flex-shrink-0">
            <input
              type="text"
              v-model="inputQuestion"
              placeholder="Hỏi AI về tài liệu..."
              class="flex-1 h-10 px-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-sm text-zinc-850 dark:text-zinc-100 placeholder-zinc-400 dark:placeholder-zinc-600 focus:outline-none focus:ring-1 focus:ring-indigo-500 dark:focus:ring-indigo-400"
              :disabled="isChatLoading"
            />
            <Button
              type="submit"
              size="icon"
              class="h-10 w-10 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl flex items-center justify-center flex-shrink-0 transition-transform active:scale-95 cursor-pointer"
              :disabled="isChatLoading || !inputQuestion.trim()"
            >
              <Send class="h-4.5 w-4.5" />
            </Button>
          </form>
        </DialogContent>
      </Dialog>

      <!-- SUMMARIZE DOCUMENT BUTTON -->
      <Dialog v-model:open="isSummaryOpen" @update:open="(val) => val && loadSummary()">
        <DialogTrigger as-child>
          <Button
            variant="outline"
            class="flex items-center justify-center gap-2 h-10 rounded-lg text-xs font-semibold uppercase tracking-wider transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
            :class="[
              aiState.chat_ready 
                ? 'border-violet-500/30 dark:border-violet-400/20 text-violet-600 dark:text-violet-400' 
                : 'border-zinc-200 dark:border-zinc-800 text-zinc-400 dark:text-zinc-600 cursor-not-allowed',
              aiState.chat_ready && !aiState.summary_ready ? 'animate-pulse hover:bg-violet-50 dark:hover:bg-violet-950/20' : '',
              aiState.summary_ready ? 'hover:bg-violet-50 dark:hover:bg-violet-950/20' : ''
            ]"
            :disabled="!aiState.chat_ready || (aiState.chat_ready && !aiState.summary_ready)"
          >
            <Loader2 v-if="aiState.chat_ready && !aiState.summary_ready" class="h-4.5 w-4.5 animate-spin" />
            <FileText v-else class="h-4.5 w-4.5 flex-shrink-0" />
            <span>Tóm tắt bài viết</span>
          </Button>
        </DialogTrigger>

        <!-- SUMMARY DIALOG CONTENT -->
        <DialogContent class="sm:max-w-[500px] h-[480px] flex flex-col p-0 overflow-hidden bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 shadow-2xl rounded-2xl">
          <DialogHeader class="px-5 py-4 border-b border-zinc-100 dark:border-zinc-900 bg-zinc-50/50 dark:bg-zinc-950/50 flex-shrink-0">
            <DialogTitle class="flex items-center gap-2 text-zinc-900 dark:text-zinc-100 text-base font-bold">
              <FileText class="h-5 w-5 text-violet-500" />
              Tóm tắt tài liệu bởi AI
            </DialogTitle>
          </DialogHeader>

          <!-- CONTENT VIEW -->
          <div class="flex-1 overflow-y-auto px-6 py-5 space-y-5 min-h-0">
            <!-- Loading -->
            <div v-if="isSummaryLoading" class="flex flex-col items-center justify-center h-full space-y-3.5">
              <Loader2 class="h-8 w-8 animate-spin text-violet-500" />
              <span class="text-xs text-zinc-400 dark:text-zinc-500 font-medium animate-pulse">Đang tải bản tóm tắt từ hệ thống...</span>
            </div>

            <!-- Render Summary -->
            <div v-else-if="summaryData" class="space-y-4">
              <!-- Paragraph text -->
              <div class="prose prose-zinc dark:prose-invert max-w-none text-zinc-700 dark:text-zinc-300 text-sm leading-relaxed whitespace-pre-line">
                {{ summaryData.summary_text }}
              </div>

              <!-- Key points bullet lists -->
              <div v-if="summaryData.key_points && summaryData.key_points.length > 0" class="pt-2">
                <h5 class="text-xs font-bold text-violet-600 dark:text-violet-400 uppercase tracking-wider mb-2">Ý chính cốt lõi:</h5>
                <ul class="space-y-1.5">
                  <li
                    v-for="(point, idx) in summaryData.key_points"
                    :key="idx"
                    class="flex items-start gap-2 text-zinc-600 dark:text-zinc-400 text-sm"
                  >
                    <span class="h-1.5 w-1.5 rounded-full bg-violet-500 mt-2 flex-shrink-0"></span>
                    <span>{{ point }}</span>
                  </li>
                </ul>
              </div>
            </div>

            <!-- Error fallback -->
            <div v-else class="flex flex-col items-center justify-center h-full text-center space-y-2 p-6">
              <AlertCircle class="h-10 w-10 text-rose-500" />
              <h4 class="text-zinc-800 dark:text-zinc-200 text-sm font-semibold">Tải tóm tắt không thành công</h4>
              <p class="text-zinc-400 dark:text-zinc-500 text-xs">Vui lòng thử lại sau hoặc liên hệ quản trị viên.</p>
            </div>
          </div>
        </DialogContent>
      </Dialog>

    </div>
  </div>
</template>

<style scoped>
@keyframes slide-down {
  from {
    opacity: 0;
    transform: translateY(-4px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
.animate-slide-down {
  animation: slide-down 0.2s ease-out forwards;
}
</style>
