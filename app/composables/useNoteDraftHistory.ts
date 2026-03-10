import type { NoteDraft } from '~/types/note'
import { areDraftsEqual, cloneNoteDraft } from '~/utils/notes'

const DEFAULT_HISTORY_LIMIT = 50

function trimHistory(history: NoteDraft[], limit: number) {
  return history.length <= limit ? history : history.slice(history.length - limit)
}

export function useNoteDraftHistory(
  initialDraft: NoteDraft,
  historyLimit = DEFAULT_HISTORY_LIMIT,
) {
  const past = ref<NoteDraft[]>([])
  const presentState = ref(cloneNoteDraft(initialDraft))
  const future = ref<NoteDraft[]>([])

  const present = computed<NoteDraft>({
    get: () => presentState.value,
    set: (value) => {
      const nextDraft = cloneNoteDraft(value)

      if (areDraftsEqual(presentState.value, nextDraft)) {
        return
      }

      past.value = trimHistory(
        [...past.value, cloneNoteDraft(presentState.value)],
        historyLimit,
      )
      presentState.value = nextDraft
      future.value = []
    },
  })

  const canUndo = computed(() => past.value.length > 0)
  const canRedo = computed(() => future.value.length > 0)

  function undo() {
    const previousDraft = past.value.at(-1)

    if (!previousDraft) {
      return
    }

    past.value = past.value.slice(0, -1)
    future.value = [...future.value, cloneNoteDraft(presentState.value)]
    presentState.value = cloneNoteDraft(previousDraft)
  }

  function redo() {
    const nextDraft = future.value.at(-1)

    if (!nextDraft) {
      return
    }

    future.value = future.value.slice(0, -1)
    past.value = trimHistory(
      [...past.value, cloneNoteDraft(presentState.value)],
      historyLimit,
    )
    presentState.value = cloneNoteDraft(nextDraft)
  }

  function reset(nextDraft: NoteDraft) {
    past.value = []
    future.value = []
    presentState.value = cloneNoteDraft(nextDraft)
  }

  return {
    past,
    present,
    future,
    undo,
    redo,
    reset,
    canUndo,
    canRedo,
  }
}
