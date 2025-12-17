<template>
  <!-- Your template code remains the same -->
  <q-page class="q-pa-md column items-center">
    <div class="col-auto text-center q-mb-xl">
      <div class="text-h4 q-mb-sm">Smart Restaurant Finder</div>
      <div class="text-subtitle1 text-grey-7">Personalized suggestions based on your health profile</div>
    </div>

    <div class="col-auto">
      <q-btn
        label="Find Restaurants Near Me"
        color="primary"
        icon="my_location"
        size="lg"
        @click="handleFindRestaurants"
        :loading="isLoading"
        :disable="isLoading"
      >
        <template v-slot:loading>
          <q-spinner-gears class="on-left" />
          Finding your location...
        </template>
      </q-btn>
    </div>

    <!-- Loading Indicator for API Call -->
    <div v-if="isLoading" class="q-mt-xl">
      <q-spinner-dots color="primary" size="3em" />
      <div class="q-mt-md text-grey-7">Asking our AI assistant...</div>
    </div>

    <!-- Error Display -->
    <q-banner v-if="error" inline-actions class="text-white bg-red q-mt-xl rounded-borders">
      <template v-slot:avatar>
        <q-icon name="error" color="white" />
      </template>
      {{ error }}
    </q-banner>

    <!-- Suggestions Display -->
    <div v-if="suggestions.length > 0" class="q-mt-xl" style="max-width: 800px; width: 100%;">
      <q-list separator>
        <q-item v-for="suggestion in suggestions" :key="suggestion.name" class="q-py-md">
          <q-item-section>
            <q-item-label class="text-h6">{{ suggestion.name }}</q-item-label>
            <q-item-label caption>
              <q-icon name="place" /> {{ suggestion.address }}
            </q-item-label>
            <q-item-label caption class="q-mt-xs">
              Cuisine: {{ suggestion.cuisine }}
            </q-item-label>
            <p class="q-mt-md">{{ suggestion.justification }}</p>
            <q-chip icon="restaurant_menu" color="positive" text-color="white" class="q-mt-sm">
              Suggested Dish: {{ suggestion.suggestedDish }}
            </q-chip>
          </q-item-section>
        </q-item>
      </q-list>
    </div>

  </q-page>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useQuasar } from 'quasar';
// FIX 1: Import the 'isAxiosError' type guard from axios
import { isAxiosError } from 'axios';
import { getSuggestions } from 'src/services/api';
import type { RestaurantSuggestion } from 'src/types';

const $q = useQuasar();

const isLoading = ref(false);
const error = ref<string | null>(null);
const suggestions = ref<RestaurantSuggestion[]>([]);

const handleFindRestaurants = async () => {
  isLoading.value = true;
  error.value = null;
  suggestions.value = [];

  try {
    const position = await new Promise<GeolocationPosition>((resolve, reject) => {
      navigator.geolocation.getCurrentPosition(resolve, reject);
    });

    const { latitude, longitude } = position.coords;
    const result = await getSuggestions({ latitude, longitude });
    suggestions.value = result;

  } catch (err: unknown) {
    console.error(err);
    let errorMessage = 'An unexpected error occurred.';

    if (isAxiosError(err) && err.response) {
      // Inside this block, TypeScript knows 'err' is an AxiosError.
      // No need for '(as any)' anymore!
      errorMessage = `Failed to get suggestions: ${err.response.data.message || 'Server error'}`;
    } else if (typeof err === 'object' && err !== null && 'code' in err && err.code === 1) {
      // This handles the Geolocation error
      errorMessage = 'Location access was denied. Please enable it in your browser settings.';
    }

    error.value = errorMessage;
    $q.notify({
      color: 'negative',
      message: errorMessage,
      icon: 'report_problem',
    });
  } finally {
    isLoading.value = false;
  }
};
</script>