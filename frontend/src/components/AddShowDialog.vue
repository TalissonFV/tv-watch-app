<template>
  <v-dialog
    v-model="dialogVisible"
    max-width="600px"
    persistent
  >
    <v-card>
      <v-card-title class="text-h5">
        Add New Show
      </v-card-title>

      <v-card-text>
        <!-- Search Section -->
        <v-text-field
          v-model="searchQuery"
          label="Search for a TV show or movie"
          prepend-icon="mdi-magnify"
          clearable
          @keyup.enter="searchShows"
          @update:model-value="handleSearchInput"
        />

        <!-- Search Results -->
        <div v-if="searchResults.length > 0" class="mt-4">
          <h4 class="text-h6 mb-3">Search Results</h4>
          <v-list>
            <v-list-item
              v-for="result in searchResults"
              :key="result.id"
              @click="selectShow(result)"
            >
              <template v-slot:prepend>
                <v-img
                  :src="result.poster_path ? `https://image.tmdb.org/t/p/w92${result.poster_path}` : '/placeholder-show.jpg'"
                  width="50"
                  height="75"
                  cover
                  class="mr-3"
                >
                  <template v-slot:placeholder>
                    <div class="d-flex align-center justify-center fill-height">
                      <v-icon size="24" color="grey-lighten-1">mdi-television</v-icon>
                    </div>
                  </template>
                </v-img>
              </template>
              <v-list-item-title>{{ result.title || result.name }}</v-list-item-title>
              <v-list-item-subtitle>
                {{ result.first_air_date || result.release_date }} • {{ result.media_type === 'movie' ? 'Movie' : 'TV Show' }}
              </v-list-item-subtitle>
            </v-list-item>
          </v-list>
        </div>

        <!-- Manual Entry Section -->
        <v-expansion-panels v-model="activePanel" class="mt-4">
          <v-expansion-panel>
            <v-expansion-panel-title>
              <v-icon class="mr-2">mdi-pencil</v-icon>
              Add Manually
            </v-expansion-panel-title>
            <v-expansion-panel-text>
              <v-form ref="manualForm" v-model="manualFormValid">
                <v-text-field
                  v-model="manualShow.title"
                  label="Show Title"
                  :rules="[v => !!v || 'Title is required']"
                  required
                />
                <v-text-field
                  v-model="manualShow.totalEpisodes"
                  label="Total Episodes"
                  type="number"
                  min="1"
                />
                <v-select
                  v-model="manualShow.status"
                  :items="statusOptions"
                  label="Status"
                  required
                />
                <v-text-field
                  v-model="manualShow.image"
                  label="Image URL (optional)"
                  placeholder="https://example.com/image.jpg"
                />
                <v-slider
                  v-model="manualShow.rating"
                  label="Rating"
                  min="0"
                  max="10"
                  step="0.5"
                  thumb-label
                  show-ticks
                />
              </v-form>
            </v-expansion-panel-text>
          </v-expansion-panel>
        </v-expansion-panels>

        <!-- Loading State -->
        <div v-if="isLoading" class="text-center mt-4">
          <v-progress-circular indeterminate color="primary" />
          <p class="mt-2">Searching...</p>
        </div>

        <!-- Error State -->
        <div v-if="error" class="text-center mt-4">
          <v-alert type="error" variant="tonal">
            {{ error }}
          </v-alert>
        </div>
      </v-card-text>

      <v-card-actions>
        <v-spacer />
        <v-btn
          color="grey"
          variant="text"
          @click="closeDialog"
        >
          Cancel
        </v-btn>
        <v-btn
          v-if="activePanel === 0"
          color="primary"
          @click="addManualShow"
          :disabled="!manualFormValid"
        >
          Add Show
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { tmdbService, type TMDBShow } from '@/services/tmdbService'
import { apiService, type CreateShowRequest } from '@/services/apiService'

interface SearchResult extends TMDBShow {
  // Additional properties if needed
}

interface ManualShow {
  title: string
  totalEpisodes: number
  status: string
  image: string
  rating: number
}

interface Props {
  modelValue: boolean
}

const props = defineProps<Props>()

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  'show-added': [show: any]
}>()

const dialogVisible = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value)
})

const searchQuery = ref('')
const searchResults = ref<SearchResult[]>([])
const isLoading = ref(false)
const error = ref('')
const activePanel = ref(-1)
const manualFormValid = ref(false)

const manualShow = ref<ManualShow>({
  title: '',
  totalEpisodes: 0,
  status: 'plan-to-watch',
  image: '',
  rating: 0
})

const statusOptions = [
  { title: 'Plan to Watch', value: 'plan-to-watch' },
  { title: 'Watching', value: 'watching' },
  { title: 'Completed', value: 'completed' },
  { title: 'Dropped', value: 'dropped' }
]

// Debounced search
let searchTimeout: number | null = null

const handleSearchInput = () => {
  if (searchTimeout) {
    clearTimeout(searchTimeout)
  }
  
  if (searchQuery.value.length >= 3) {
    searchTimeout = setTimeout(() => {
      searchShows()
    }, 500)
  } else {
    searchResults.value = []
  }
}

const searchShows = async () => {
  if (!searchQuery.value.trim()) return

  isLoading.value = true
  error.value = ''

  try {
    const response = await tmdbService.searchShows(searchQuery.value)
    searchResults.value = response.results.filter(show => 
      show.media_type === 'tv' || show.media_type === 'movie'
    )
  } catch (err) {
    error.value = 'Failed to search shows. Please try again.'
    console.error('Search error:', err)
  } finally {
    isLoading.value = false
  }
}

const selectShow = async (show: SearchResult) => {
  try {
    const showData: CreateShowRequest = {
      title: show.title || show.name || '',
      description: show.overview,
      posterPath: show.poster_path || undefined,
      tmdbId: show.id,
      type: show.media_type === 'tv' ? 'TV_SHOW' : 'MOVIE',
      status: 'PLAN_TO_WATCH'
    }
    
    const newShow = await apiService.createShow(showData)
    
    // Transform the backend response to match frontend expectations
    const transformedShow = {
      id: newShow.id,
      title: newShow.title,
      status: newShow.status?.toLowerCase().replace('_', '-') || 'plan-to-watch',
      progress: 0,
      totalEpisodes: 0,
      image: newShow.posterPath ? tmdbService.getImageUrl(newShow.posterPath) : '',
      rating: 0,
      lastWatched: null
    }
    
    emit('show-added', transformedShow)
    closeDialog()
  } catch (err) {
    console.error('Failed to add show:', err)
    error.value = 'Failed to add show. Please try again.'
  }
}

const addManualShow = async () => {
  try {
    const showData: CreateShowRequest = {
      title: manualShow.value.title,
      posterPath: manualShow.value.image || undefined,
      type: 'TV_SHOW',
      status: manualShow.value.status.toUpperCase().replace('-', '_') as any
    }
    
    const newShow = await apiService.createShow(showData)
    
    // Transform the backend response to match frontend expectations
    const transformedShow = {
      id: newShow.id,
      title: newShow.title,
      status: newShow.status?.toLowerCase().replace('_', '-') || 'plan-to-watch',
      progress: 0,
      totalEpisodes: manualShow.value.totalEpisodes || 0,
      image: newShow.posterPath ? tmdbService.getImageUrl(newShow.posterPath) : '',
      rating: manualShow.value.rating,
      lastWatched: null
    }
    
    emit('show-added', transformedShow)
    closeDialog()
  } catch (err) {
    console.error('Failed to add manual show:', err)
    error.value = 'Failed to add show. Please try again.'
  }
}

const closeDialog = () => {
  dialogVisible.value = false
  searchQuery.value = ''
  searchResults.value = []
  error.value = ''
  activePanel.value = -1
  manualShow.value = {
    title: '',
    totalEpisodes: 0,
    status: 'plan-to-watch',
    image: '',
    rating: 0
  }
}

// Reset form when dialog opens
watch(dialogVisible, (newValue) => {
  if (newValue) {
    searchQuery.value = ''
    searchResults.value = []
    error.value = ''
    activePanel.value = -1
  }
})
</script>
