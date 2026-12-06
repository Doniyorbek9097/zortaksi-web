<template>
  <OrdersCallChoiceDialog
    :model-value="isOpen"
    :show-phone="showPhone"
    :show-telegram="showTelegram"
    @update:model-value="onDialogToggle"
    @phone="onPhone"
    @telegram="onTelegram"
  />
</template>

<script setup lang="ts">
import { useContactCall } from '~/composables/call/useContactCall'

const {
  choiceOpen,
  choiceHasPhone,
  choiceHasTelegram,
  onChoicePhone,
  onChoiceTelegram,
  closeChoice,
} = useContactCall()

const isOpen = computed(() => choiceOpen.value)
const showPhone = computed(() => choiceHasPhone.value)
const showTelegram = computed(() => choiceHasTelegram.value)

const onDialogToggle = (open: boolean) => {
  if (!open) closeChoice()
}

const onPhone = () => onChoicePhone()
const onTelegram = () => onChoiceTelegram()
</script>