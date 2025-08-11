<template>
  <div>
    <v-row>
      <v-col cols="12">
        <h1 class="text-h4 mb-4">What Should I Watch?</h1>
      </v-col>
    </v-row>

    <!-- Meal Time Selection -->
    <v-row>
      <v-col cols="12">
        <v-card>
          <v-card-title class="text-h6">
            <v-icon class="mr-2">mdi-clock</v-icon>
            When are you eating?
          </v-card-title>
          <v-card-text>
            <v-row>
              <v-col
                v-for="meal in mealTimes"
                :key="meal.value"
                cols="6"
                sm="3"
              >
                <v-card
                  :class="{ 'selected-meal': selectedMeal === meal.value }"
                  @click="selectedMeal = meal.value"
                  class="meal-card cursor-pointer"
                >
                  <v-card-text class="text-center">
                    <v-icon size="32" :color="selectedMeal === meal.value ? 'primary' : 'grey'">
                      {{ meal.icon }}
                    </v-icon>
                    <div class="text-body-1 mt-2">{{ meal.label }}</div>
                  </v-card-text>
                </v-card>
              </v-col>
            </v-row>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>

    <!-- Preferences -->
    <v-row>
      <v-col cols="12">
        <v-card>
          <v-card-title class="text-h6">
            <v-icon class="mr-2">mdi-tune</v-icon>
            Preferences
          </v-card-title>
          <v-card-text>
            <v-row>
              <v-col cols="12" md="6">
                <v-select
                  v-model="selectedGenre"
                  :items="genres"
                  label="Genre Preference"
                  clearable
                  prepend-icon="mdi-movie"
                />
              </v-col>
              <v-col cols="12" md="6">
                <v-select
                  v-model="selectedDuration"
                  :items="durations"
                  label="Episode Length"
                  clearable
                  prepend-icon="mdi-timer"
                />
              </v-col>
            </v-row>
            <v-row>
              <v-col cols="12">
                <v-slider
                  v-model="mood"
                  label="Mood: Light & Fun ← → Dark & Serious"
                  min="1"
                  max="10"
                  thumb-label
                  show-ticks
                  prepend-icon="mdi-emoticon"
                />
              </v-col>
            </v-row>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>

    <!-- Get Suggestion Button -->
    <v-row>
      <v-col cols="12" class="text-center">
        <v-btn
          size="x-large"
          color="primary"
          prepend-icon="mdi-lightbulb"
          @click="getSuggestion"
          :loading="isLoading"
        >
          Get Suggestion
        </v-btn>
      </v-col>
    </v-row>

    <!-- Suggestion Result -->
    <v-row v-if="currentSuggestion">
      <v-col cols="12">
        <v-card class="suggestion-card">
          <v-card-title class="text-h5">
            <v-icon class="mr-2" color="primary">mdi-lightbulb</v-icon>
            Perfect for {{ getMealLabel(selectedMeal) }}!
          </v-card-title>
          <v-card-text>
            <v-row>
              <v-col cols="12" md="4">
                <v-img
                  :src="currentSuggestion.image"
                  height="300"
                  cover
                  class="rounded"
                >
                  <template v-slot:placeholder>
                    <div class="d-flex align-center justify-center fill-height">
                      <v-icon size="48" color="grey-lighten-1">mdi-television</v-icon>
                    </div>
                  </template>
                </v-img>
              </v-col>
              <v-col cols="12" md="8">
                <h2 class="text-h4 mb-2">{{ currentSuggestion.title }}</h2>
                <p class="text-body-1 mb-4">{{ currentSuggestion.description }}</p>
                
                <div class="d-flex align-center mb-3">
                  <v-icon size="small" color="amber" class="mr-1">mdi-star</v-icon>
                  <span class="text-body-2">{{ currentSuggestion.rating }}/10</span>
                  <v-divider vertical class="mx-3" />
                  <span class="text-body-2">{{ currentSuggestion.episodeLength }} min</span>
                  <v-divider vertical class="mx-3" />
                  <span class="text-body-2">{{ currentSuggestion.genre }}</span>
                </div>

                <div class="mb-4">
                  <v-chip
                    v-for="tag in currentSuggestion.tags"
                    :key="tag"
                    size="small"
                    class="mr-2 mb-2"
                    color="primary"
                    variant="outlined"
                  >
                    {{ tag }}
                  </v-chip>
                </div>

                <div class="d-flex gap-2">
                  <v-btn
                    color="primary"
                    prepend-icon="mdi-play"
                    @click="startWatching"
                  >
                    Start Watching
                  </v-btn>
                  <v-btn
                    variant="outlined"
                    @click="getSuggestion"
                  >
                    Another Suggestion
                  </v-btn>
                  <v-btn
                    variant="text"
                    @click="addToMyShows"
                  >
                    Add to My Shows
                  </v-btn>
                </div>
              </v-col>
            </v-row>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>

    <!-- Recent Suggestions -->
    <v-row v-if="recentSuggestions.length > 0">
      <v-col cols="12">
        <h3 class="text-h5 mb-3">Recent Suggestions</h3>
        <v-row>
          <v-col
            v-for="suggestion in recentSuggestions"
            :key="suggestion.id"
            cols="12"
            sm="6"
            md="4"
          >
            <v-card class="recent-suggestion">
              <v-img
                :src="suggestion.image"
                height="150"
                cover
              />
              <v-card-text>
                <h4 class="text-h6">{{ suggestion.title }}</h4>
                <p class="text-caption text-grey">{{ suggestion.genre }}</p>
              </v-card-text>
            </v-card>
          </v-col>
        </v-row>
      </v-col>
    </v-row>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

const selectedMeal = ref('breakfast')
const selectedGenre = ref('')
const selectedDuration = ref('')
const mood = ref(5)
const isLoading = ref(false)
const currentSuggestion = ref<any>(null)
const recentSuggestions = ref<any[]>([])

const mealTimes = [
  { label: 'Breakfast', value: 'breakfast', icon: 'mdi-sunrise' },
  { label: 'Lunch', value: 'lunch', icon: 'mdi-sun' },
  { label: 'Dinner', value: 'dinner', icon: 'mdi-weather-sunset' },
  { label: 'Snack', value: 'snack', icon: 'mdi-food' }
]

const genres = [
  'Comedy', 'Drama', 'Action', 'Thriller', 'Romance', 'Sci-Fi', 
  'Fantasy', 'Horror', 'Documentary', 'Reality TV', 'Animation'
]

const durations = [
  { title: 'Short (15-30 min)', value: 'short' },
  { title: 'Medium (30-45 min)', value: 'medium' },
  { title: 'Long (45+ min)', value: 'long' }
]

const getMealLabel = (mealValue: string) => {
  const meal = mealTimes.find(m => m.value === mealValue)
  return meal?.label || mealValue
}

const getSuggestion = async () => {
  isLoading.value = true
  
  try {
    // TODO: Replace with actual API call
    await new Promise(resolve => setTimeout(resolve, 1500))
    
    const suggestions = [
      {
        id: 1,
        title: 'The Office',
        description: 'A hilarious workplace comedy perfect for light entertainment during meals. The short episodes and feel-good humor make it ideal for casual viewing.',
        image: 'https://image.tmdb.org/t/p/w500/qWnJzyZhyy74gjpTvBm3HtNlJdG.jpg',
        rating: 8.9,
        episodeLength: 22,
        genre: 'Comedy',
        tags: ['Feel-good', 'Workplace', 'Short episodes', 'Easy to follow']
      },
      {
        id: 2,
        title: 'Breaking Bad',
        description: 'A gripping drama with intense storytelling. Best for focused viewing when you can pay full attention.',
        image: 'https://image.tmdb.org/t/p/w500/ggFHVNu6YYI5L9pCfOacMizMYvK.jpg',
        rating: 9.5,
        episodeLength: 47,
        genre: 'Drama',
        tags: ['Intense', 'Complex', 'High quality', 'Engaging']
      },
      {
        id: 3,
        title: 'Friends',
        description: 'Classic sitcom with familiar characters and easy-to-follow plots. Perfect for background entertainment.',
        image: 'https://image.tmdb.org/t/p/w500/f496cm9enuEsZkSPdfc5CQ0eR4F.jpg',
        rating: 8.9,
        episodeLength: 22,
        genre: 'Comedy',
        tags: ['Classic', 'Feel-good', 'Easy to follow', 'Relaxing']
      }
    ]
    
    // Select based on preferences
    let filtered = suggestions
    
    if (selectedGenre.value) {
      filtered = filtered.filter(s => s.genre === selectedGenre.value)
    }
    
    if (selectedDuration.value) {
      const durationMap = { short: 22, medium: 45, long: 60 }
      const targetLength = durationMap[selectedDuration.value as keyof typeof durationMap]
      filtered = filtered.filter(s => Math.abs(s.episodeLength - targetLength) < 15)
    }
    
    // Mood-based filtering
    if (mood.value < 5) {
      filtered = filtered.filter(s => s.tags.includes('Feel-good') || s.tags.includes('Easy to follow'))
    } else {
      filtered = filtered.filter(s => s.tags.includes('Intense') || s.tags.includes('Complex'))
    }
    
    // Meal time considerations
    if (selectedMeal.value === 'breakfast') {
      filtered = filtered.filter(s => s.tags.includes('Feel-good') || s.tags.includes('Easy to follow'))
    }
    
    currentSuggestion.value = filtered[0] || suggestions[0]
    
    // Add to recent suggestions
    if (currentSuggestion.value && !recentSuggestions.value.find(s => s.id === currentSuggestion.value.id)) {
      recentSuggestions.value.unshift(currentSuggestion.value)
      if (recentSuggestions.value.length > 6) {
        recentSuggestions.value.pop()
      }
    }
    
  } catch (error) {
    console.error('Failed to get suggestion:', error)
  } finally {
    isLoading.value = false
  }
}

const startWatching = () => {
  if (currentSuggestion.value) {
    // TODO: Navigate to show detail or start playing
    router.push(`/show/${currentSuggestion.value.id}`)
  }
}

const addToMyShows = () => {
  if (currentSuggestion.value) {
    // TODO: Add to user's shows
    console.log('Adding to my shows:', currentSuggestion.value)
  }
}
</script>

<style scoped>
.meal-card {
  transition: all 0.2s ease-in-out;
}

.meal-card:hover {
  transform: translateY(-2px);
}

.selected-meal {
  border: 2px solid rgb(var(--v-theme-primary));
  background-color: rgb(var(--v-theme-primary) / 0.1);
}

.suggestion-card {
  border-left: 4px solid rgb(var(--v-theme-primary));
}

.recent-suggestion {
  transition: transform 0.2s ease-in-out;
}

.recent-suggestion:hover {
  transform: translateY(-2px);
}

.cursor-pointer {
  cursor: pointer;
}
</style>
