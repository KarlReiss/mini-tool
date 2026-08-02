import type { AdvancedSubMode, AppMode, FitnessSubMode } from '@/app/providers/modeManager'
import {
  getAdvancedSubMode,
  getCurrentMode,
  getFitnessSubMode,
  setAdvancedSubMode,
  setCurrentMode,
  setFitnessSubMode,
} from '@/app/providers/modeManager'

const currentMode = ref<AppMode>(getCurrentMode())
const fitnessSubMode = ref<FitnessSubMode>(getFitnessSubMode())
const advancedSubMode = ref<AdvancedSubMode>(getAdvancedSubMode())

export function useMode() {
  function switchMode(mode: AppMode) {
    currentMode.value = mode
    setCurrentMode(mode)
  }

  function switchFitnessSub(sub: FitnessSubMode) {
    fitnessSubMode.value = sub
    setFitnessSubMode(sub)
  }

  function switchAdvancedSub(sub: AdvancedSubMode) {
    advancedSubMode.value = sub
    setAdvancedSubMode(sub)
  }

  return {
    currentMode,
    fitnessSubMode,
    advancedSubMode,
    switchMode,
    switchFitnessSub,
    switchAdvancedSub,
  }
}
