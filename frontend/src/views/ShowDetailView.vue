<template>
  <div v-if="show">
    <!-- Header -->
    <v-row>
      <v-col cols="12">
        <div class="d-flex align-center mb-4">
          <v-btn
            icon="mdi-arrow-left"
            variant="text"
            @click="$router.back()"
            class="mr-4"
          />
          <h1 class="text-h4">{{ show.title }}</h1>
        </div>
      </v-col>
    </v-row>

    <!-- Show Info -->
    <v-row>
      <v-col cols="12" md="4">
        <v-card>
          <v-img
            :src="show.image"
            height="400"
            cover
            class="show-poster"
          >
            <template v-slot:placeholder>
              <div class="d-flex align-center justify-center fill-height">
                <v-icon size="64" color="grey-lighten-1">mdi-television</v-icon>
              </div>
            </template>
          </v-img>
        </v-card>
      </v-col>

      <v-col cols="12" md="8">
        <v-card>
          <v-card-text>
            <div class="d-flex justify-space-between align-start mb-4">
              <div>
                <h2 class="text-h4 mb-2">{{ show.title }}</h2>
                <div class="d-flex align-center mb-3">
                  <v-icon size="small" color="amber" class="mr-1">mdi-star</v-icon>
                  <span class="text-body-1">{{ show.rating }}/10</span>
                  <v-divider vertical class="mx-3" />
                  <span class="text-body-1">{{ show.genre }}</span>
                  <v-divider vertical class="mx-3" />
                  <span class="text-body-1">{{ show.episodeLength }} min</span>
                </div>
              </div>
              <v-menu>
                <template v-slot:activator="{ props }">
                  <v-btn
                    icon="mdi-dots-vertical"
                    variant="text"
                    v-bind="props"
                  />
                </template>
                <v-list>
                  <v-list-item @click="editShow">
                    <v-list-item-title>Edit Show</v-list-item-title>
                  </v-list-item>
                  <v-list-item @click="deleteShow">
                    <v-list-item-title class="text-error">Delete Show</v-list-item-title>
                  </v-list-item>
                </v-list>
              </v-menu>
            </div>

            <p class="text-body-1 mb-4">{{ show.description }}</p>

            <!-- Status and Progress -->
            <div class="mb-4">
              <div class="d-flex align-center mb-2">
                <v-chip
                  :color="getStatusColor(show.status)"
                  size="large"
                  class="mr-3"
                  @click="changeStatus"
                >
                  {{ getStatusLabel(show.status) }}
                </v-chip>
                <v-btn
                  size="small"
                  color="primary"
                  variant="outlined"
                  @click="markNextWatched"
                >
                  Mark Next Episode
                </v-btn>
              </div>

              <div v-if="show.totalEpisodes" class="mb-3">
                <div class="d-flex justify-space-between align-center mb-1">
                  <span class="text-body-2">Progress</span>
                  <span class="text-body-2">{{ show.progress }}%</span>
                </div>
                <v-progress-linear
                  :model-value="show.progress"
                  :color="getProgressColor(show.progress)"
                  height="8"
                  rounded
                />
                <div class="text-caption text-grey mt-1">
                  {{ Math.round((show.progress / 100) * show.totalEpisodes) }} / {{ show.totalEpisodes }} episodes
                </div>
              </div>
            </div>

            <!-- Quick Actions -->
            <div class="d-flex gap-2">
              <v-btn
                color="primary"
                prepend-icon="mdi-play"
                @click="playNextEpisode"
              >
                Play Next Episode
              </v-btn>
              <v-btn
                variant="outlined"
                prepend-icon="mdi-plus"
                @click="addToFavorites"
              >
                Add to Favorites
              </v-btn>
              <v-btn
                variant="text"
                prepend-icon="mdi-share"
                @click="shareShow"
              >
                Share
              </v-btn>
            </div>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>

    <!-- Episodes -->
    <v-row>
      <v-col cols="12">
        <v-card>
          <v-card-title class="text-h5">
            Episodes
            <v-spacer />
            <v-text-field
              v-model="episodeSearch"
              label="Search episodes"
              prepend-icon="mdi-magnify"
              density="compact"
              hide-details
              style="max-width: 300px"
            />
          </v-card-title>
          <v-card-text>
            <v-list>
              <v-list-item
                v-for="episode in filteredEpisodes"
                :key="episode.id"
                :class="{ 'watched-episode': episode.watched }"
              >
                <template v-slot:prepend>
                  <v-checkbox
                    :model-value="episode.watched"
                    @update:model-value="toggleEpisodeWatched(episode.id)"
                    color="primary"
                  />
                </template>
                <v-list-item-title>
                  {{ episode.number }}. {{ episode.title }}
                </v-list-item-title>
                <v-list-item-subtitle>
                  {{ episode.airDate }} • {{ episode.duration }} min
                </v-list-item-subtitle>
                <template v-slot:append>
                  <v-btn
                    size="small"
                    icon="mdi-play"
                    variant="text"
                    @click="playEpisode(episode.id)"
                  />
                </template>
              </v-list-item>
            </v-list>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>

    <!-- Similar Shows -->
    <v-row v-if="similarShows.length > 0">
      <v-col cols="12">
        <h3 class="text-h5 mb-3">Similar Shows</h3>
        <v-row>
          <v-col
            v-for="similar in similarShows"
            :key="similar.id"
            cols="12"
            sm="6"
            md="4"
            lg="3"
          >
            <v-card class="similar-show cursor-pointer" @click="viewShow(similar.id)">
              <v-img
                :src="similar.image"
                height="200"
                cover
              />
              <v-card-text>
                <h4 class="text-h6">{{ similar.title }}</h4>
                <p class="text-caption text-grey">{{ similar.genre }}</p>
              </v-card-text>
            </v-card>
          </v-col>
        </v-row>
      </v-col>
    </v-row>
  </div>

  <!-- Loading State -->
  <div v-else-if="isLoading" class="text-center">
    <v-progress-circular indeterminate color="primary" size="64" />
    <p class="mt-4">Loading show details...</p>
  </div>

  <!-- Error State -->
  <div v-else class="text-center">
    <v-icon size="64" color="grey-lighten-1" class="mb-4">
      mdi-television-off
    </v-icon>
    <h3 class="text-h5 mb-2">Show Not Found</h3>
    <p class="text-body-1 text-grey mb-4">
      The show you're looking for doesn't exist or has been removed.
    </p>
    <v-btn color="primary" @click="$router.push('/shows')">
      Back to My Shows
    </v-btn>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { tmdbService, type TMDBShowDetails } from '@/services/tmdbService'
import { apiService, type Show } from '@/services/apiService'

const route = useRoute()
const router = useRouter()

const show = ref<any>(null)
const isLoading = ref(true)
const episodeSearch = ref('')

const episodes = ref([
  {
    id: 1,
    number: 1,
    title: 'Pilot',
    airDate: '2008-01-20',
    duration: 47,
    watched: false
  }
])

const similarShows = ref<any[]>([])

const filteredEpisodes = computed(() => {
  if (!episodeSearch.value) return episodes.value
  
  return episodes.value.filter(episode =>
    episode.title.toLowerCase().includes(episodeSearch.value.toLowerCase())
  )
})

const getStatusColor = (status: string) => {
  switch (status) {
    case 'watching':
      return 'blue'
    case 'completed':
      return 'green'
    case 'plan_to_watch':
      return 'orange'
    case 'dropped':
      return 'red'
    default:
      return 'grey'
  }
}

const getStatusLabel = (status: string) => {
  switch (status) {
    case 'watching':
      return 'Watching'
    case 'completed':
      return 'Completed'
    case 'plan_to_watch':
      return 'Plan to Watch'
    case 'dropped':
      return 'Dropped'
    default:
      return status
  }
}

const getProgressColor = (progress: number) => {
  if (progress >= 80) return 'green'
  if (progress >= 50) return 'orange'
  return 'blue'
}

const loadShow = async () => {
  const showId = route.params.id as string
  
  try {
    // First, get the show from our backend
    const backendShow = await apiService.getShowById(showId)
    
    if (!backendShow) {
      throw new Error('Show not found in database')
    }
    
    // Then, get detailed information from TMDB
    let tmdbShow: TMDBShowDetails | null = null
    if (backendShow.tmdbId) {
      try {
        tmdbShow = await tmdbService.getShowDetails(backendShow.tmdbId, backendShow.type?.toLowerCase() as 'tv' | 'movie')
      } catch (tmdbError) {
        console.warn('Failed to load TMDB data:', tmdbError)
      }
    }
    
    // Combine backend and TMDB data
    show.value = {
      id: backendShow.id,
      title: backendShow.title,
      description: tmdbShow?.overview || backendShow.description || 'No description available',
      image: backendShow.posterPath ? tmdbService.getImageUrl(backendShow.posterPath) : '',
      rating: tmdbShow?.vote_average || 0,
      genre: tmdbShow?.genres?.[0]?.name || 'Unknown',
      episodeLength: tmdbShow?.episode_run_time?.[0] || 0,
      status: backendShow.status?.toLowerCase().replace('_', '-') || 'watching',
      progress: 0, // TODO: Calculate from episodes
      totalEpisodes: tmdbShow?.number_of_episodes || 0,
      lastWatched: backendShow.updatedAt || null,
      tmdbId: backendShow.tmdbId,
      mediaType: backendShow.type?.toLowerCase().replace('_', '-') || 'tv-show'
    }
    
    // Load episodes if it's a TV show
    if (backendShow.type === 'TV_SHOW' && backendShow.tmdbId) {
      try {
        const episodeData = await tmdbService.getShowEpisodes(backendShow.tmdbId, 1)
        episodes.value = episodeData.episodes?.map((ep: any, index: number) => ({
          id: ep.id || index + 1,
          number: ep.episode_number || index + 1,
          title: ep.name || `Episode ${index + 1}`,
          airDate: ep.air_date || null,
          duration: ep.runtime || 0,
          watched: false // TODO: Get from backend progress
        })) || []
      } catch (episodeError) {
        console.warn('Failed to load episodes:', episodeError)
      }
    }
    
    // Load similar shows
    if (backendShow.tmdbId) {
      try {
        const similarResponse = await tmdbService.getTrendingShows()
        similarShows.value = similarResponse.results.slice(0, 4).map(show => ({
          id: show.id,
          title: show.title || show.name || 'Unknown',
          genre: show.media_type === 'tv' ? 'TV Show' : 'Movie',
          image: tmdbService.getImageUrl(show.poster_path)
        }))
      } catch (similarError) {
        console.warn('Failed to load similar shows:', similarError)
      }
    }
    
  } catch (error) {
    console.error('Failed to load show:', error)
  } finally {
    isLoading.value = false
  }
}

const changeStatus = async () => {
  const statuses = ['watching', 'completed', 'plan_to_watch', 'dropped']
  const currentIndex = statuses.indexOf(show.value.status)
  const nextStatus = statuses[(currentIndex + 1) % statuses.length]
  
  try {
    const backendStatus = nextStatus.toUpperCase().replace('-', '_')
    await apiService.updateShowStatus(show.value.id, backendStatus as any)
    show.value.status = nextStatus
  } catch (error) {
    console.error('Failed to update status:', error)
  }
}

const markNextWatched = () => {
  const nextUnwatched = episodes.value.find(ep => !ep.watched)
  if (nextUnwatched) {
    nextUnwatched.watched = true
    updateProgress()
  }
}

const toggleEpisodeWatched = (episodeId: number) => {
  const episode = episodes.value.find(ep => ep.id === episodeId)
  if (episode) {
    episode.watched = !episode.watched
    updateProgress()
  }
}

const updateProgress = () => {
  const watchedCount = episodes.value.filter(ep => ep.watched).length
  const totalCount = episodes.value.length
  show.value.progress = Math.round((watchedCount / totalCount) * 100)
}

const playNextEpisode = () => {
  const nextUnwatched = episodes.value.find(ep => !ep.watched)
  if (nextUnwatched) {
    playEpisode(nextUnwatched.id)
  }
}

const playEpisode = (episodeId: number) => {
  // TODO: Implement episode playback
  console.log('Playing episode:', episodeId)
}

const editShow = () => {
  // TODO: Implement edit functionality
  console.log('Edit show:', show.value.id)
}

const deleteShow = async () => {
  try {
    await apiService.deleteShow(show.value.id)
    router.push('/shows')
  } catch (error) {
    console.error('Failed to delete show:', error)
  }
}

const addToFavorites = () => {
  // TODO: Implement add to favorites
  console.log('Add to favorites:', show.value.id)
}

const shareShow = () => {
  // TODO: Implement share functionality
  console.log('Share show:', show.value.id)
}

const viewShow = (showId: number) => {
  router.push(`/show/${showId}`)
}

onMounted(() => {
  loadShow()
})
</script>

<style scoped>
.show-poster {
  border-radius: 8px;
}

.watched-episode {
  opacity: 0.6;
}

.similar-show {
  transition: transform 0.2s ease-in-out;
}

.similar-show:hover {
  transform: translateY(-2px);
}

.cursor-pointer {
  cursor: pointer;
}
</style>
