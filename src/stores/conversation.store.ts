import { CreateConversationApi, GetConversationsApi, RenameConversationApi, ChangeAvatarApi, AddUserApi, DeleteConversationApi } from "@/services/api/conversation.api";
import type { Pagination } from "@/types/common/pagination";
import type { Conversation, CreateConversation } from "@/types/conversation.type";
import type { File } from "@/types/common/file";
import { defineStore } from "pinia";
import { ref } from "vue";

export const useConversationStore = defineStore('Conversation', () => {
    const conversations = ref<Conversation[]>()
    const pagination = ref<Pagination>()
    const conversation = ref<Conversation>()

    const getConversations = async (userId : string) => {
        const response = await GetConversationsApi(userId)
        conversations.value = response.conversations
        pagination.value = response.pagination
    }

    const selectConversation = (conversationSelected : Conversation) => {
        conversation.value = conversationSelected
    }

    const createConversation = async (dto: CreateConversation) => {
        const response = await CreateConversationApi(dto)
        if (response) {
            if (!conversations.value) {
                conversations.value = []
            }
            const exists = conversations.value.some(c => c.id === response.id)
            if (!exists) {
                conversations.value.unshift(response)
            }
            conversation.value = response
        }
        return response
    }

    const renameConversation = async (convId: string, userId: string, newName: string) => {
        const response = await RenameConversationApi({ convId, userId, newName })
        const list = conversations.value
        if (response && list) {
            const item = list.find(c => c.id === convId)
            if (item) {
                item.name = newName
            }
            const selected = conversation.value
            if (selected && selected.id === convId) {
                selected.name = newName
            }
        }
        return response
    }

    const changeAvatar = async (convId: string, userId: string, file: File) => {
        const response = await ChangeAvatarApi({ convId, userId, file })
        const list = conversations.value
        if (response && list) {
            const item = list.find(c => c.id === convId)
            if (item) {
                item.file = file
            }
            const selected = conversation.value
            if (selected && selected.id === convId) {
                selected.file = file
            }
        }
        return response
    }

    const addUser = async (convId: string, userIds: string[]) => {
        const response = await AddUserApi({ convId, userIds })
        const list = conversations.value
        if (response && list) {
            const item = list.find(c => c.id === convId)
            if (item) {
                item.participants = [...item.participants, ...userIds]
            }
            const selected = conversation.value
            if (selected && selected.id === convId) {
                selected.participants = [...selected.participants, ...userIds]
            }
        }
        return response
    }

    const deleteConversation = async (convId: string, userId: string) => {
        const response = await DeleteConversationApi(convId, userId)
        if (response) {
            if (conversations.value) {
                conversations.value = conversations.value.filter(c => c.id !== convId)
            }
            if (conversation.value && conversation.value.id === convId) {
                conversation.value = undefined
            }
        }
        return response
    }

    return {
        conversations,
        pagination,
        conversation,
        getConversations,
        selectConversation,
        createConversation,
        renameConversation,
        changeAvatar,
        addUser,
        deleteConversation
    }
})