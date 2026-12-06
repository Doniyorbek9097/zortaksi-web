<template>
  <OrdersCallChoiceDialog
    :model-value="choiceOpen"
    :show-phone="choiceHasPhone"
    :show-telegram="choiceHasTelegram"
    @update:model-value="onDialogToggle"
    @phone="() => onChoicePhone()"
    @telegram="() => onChoiceTelegram()"
  />
</template>

<script setup lang="ts">
const {
  choiceOpen,
  choiceHasPhone,
  choiceHasTelegram,
  onChoicePhone,
  onChoiceTelegram,
  closeChoice,
} = useContactCall()

const onDialogToggle = (open: boolean) => {
  if (!open) closeChoice()
}
</script>